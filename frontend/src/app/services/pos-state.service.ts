import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, combineLatest, finalize, map } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  CartItem,
  CartSummary,
  CreateOrderPayload,
  OrderReceipt,
  PastryItem
} from '../models/pos.models';

@Injectable({
  providedIn: 'root'
})
export class PosStateService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiBaseUrl;
  private readonly sstRate = 0.06; // 6% SST

  private readonly pastriesSubject = new BehaviorSubject<PastryItem[]>([]);
  private readonly selectedCategorySubject = new BehaviorSubject<string>('All');
  private readonly cartItemsSubject = new BehaviorSubject<CartItem[]>([]);
  private readonly loadingSubject = new BehaviorSubject<boolean>(false);
  private readonly submittingSubject = new BehaviorSubject<boolean>(false);
  private readonly errorMessageSubject = new BehaviorSubject<string | null>(null);
  private readonly lastReceiptSubject = new BehaviorSubject<OrderReceipt | null>(null);

  readonly pastries$ = this.pastriesSubject.asObservable();
  readonly selectedCategory$ = this.selectedCategorySubject.asObservable();
  readonly cartItems$ = this.cartItemsSubject.asObservable();
  readonly loading$ = this.loadingSubject.asObservable();
  readonly submitting$ = this.submittingSubject.asObservable();
  readonly errorMessage$ = this.errorMessageSubject.asObservable();
  readonly lastReceipt$ = this.lastReceiptSubject.asObservable();

  readonly categories$: Observable<string[]> = this.pastries$.pipe(
    map((items) => {
      const uniqueCategories = Array.from(new Set(items.map((i) => i.category))).sort();
      return ['All', ...uniqueCategories];
    })
  );

  readonly filteredPastries$: Observable<PastryItem[]> = combineLatest([
    this.pastries$,
    this.selectedCategory$
  ]).pipe(
    map(([items, category]) =>
      category === 'All' ? items : items.filter((item) => item.category === category)
    )
  );

  readonly cartSummary$: Observable<CartSummary> = this.cartItems$.pipe(
    map((items) => {
      const subTotal = this.roundCurrency(
        items.reduce((sum, item) => sum + item.lineTotal, 0)
      );
      const taxAmount = this.roundCurrency(subTotal * this.sstRate);
      const grandTotal = this.roundCurrency(subTotal + taxAmount);
      const totalItemCount = items.reduce((sum, item) => sum + item.quantity, 0);

      return {
        items,
        subTotal,
        taxAmount,
        grandTotal,
        totalItemCount
      };
    })
  );

 loadPastries(category?: string): void {
    this.loadingSubject.next(true);
    this.errorMessageSubject.next(null);

    let params = new HttpParams();
    const shouldFilterOnServer = Boolean(category && category !== 'All');
    if (shouldFilterOnServer && category) {
      params = params.set('category', category);
    }

    this.http
      .get<PastryItem[]>(`${this.apiUrl}/pastries`, { params })
      .pipe(finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (items) => {
          if (shouldFilterOnServer && category) {
            const updatedMap = new Map(items.map((item) => [item.id, item]));
            const merged = this.pastriesSubject.value.map(
              (existing) => updatedMap.get(existing.id) ?? existing
            );
            this.pastriesSubject.next(merged);
          } else {
            this.pastriesSubject.next(items);
          }

          this.syncCartWithStock(this.pastriesSubject.value);
        },
        error: () => {
          this.errorMessageSubject.next('Unable to load pastry catalog from the server.');
        }
      });
  }

  selectCategory(category: string): void {
    this.selectedCategorySubject.next(category);
  }

  addToCart(pastry: PastryItem): void {
    this.errorMessageSubject.next(null);
    this.lastReceiptSubject.next(null);

    if (pastry.stockQuantity <= 0) {
      this.errorMessageSubject.next(`"${pastry.name}" is out of stock.`);
      return;
    }

    const currentCart = [...this.cartItemsSubject.value];
    const existingIndex = currentCart.findIndex((c) => c.pastry.id === pastry.id);

    if (existingIndex > -1) {
      const existing = currentCart[existingIndex];
      const nextQty = existing.quantity + 1;

      if (nextQty > pastry.stockQuantity) {
        this.errorMessageSubject.next(
          `Only ${pastry.stockQuantity} left in stock for "${pastry.name}".`
        );
        return;
      }

      currentCart[existingIndex] = {
        ...existing,
        pastry,
        quantity: nextQty,
        lineTotal: this.roundCurrency(pastry.price * nextQty)
      };
    } else {
      currentCart.push({
        pastry,
        quantity: 1,
        lineTotal: this.roundCurrency(pastry.price)
      });
    }

    this.cartItemsSubject.next(currentCart);
  }

  updateQuantity(pastryId: number, delta: number): void {
    this.errorMessageSubject.next(null);
    const currentCart = [...this.cartItemsSubject.value];
    const index = currentCart.findIndex((c) => c.pastry.id === pastryId);

    if (index === -1) {
      return;
    }

    const target = currentCart[index];
    const nextQty = target.quantity + delta;

    if (nextQty <= 0) {
      currentCart.splice(index, 1);
      this.cartItemsSubject.next(currentCart);
      return;
    }

    if (nextQty > target.pastry.stockQuantity) {
      this.errorMessageSubject.next(
        `Maximum available stock for "${target.pastry.name}" is ${target.pastry.stockQuantity}.`
      );
      return;
    }

    currentCart[index] = {
      ...target,
      quantity: nextQty,
      lineTotal: this.roundCurrency(target.pastry.price * nextQty)
    };

    this.cartItemsSubject.next(currentCart);
  }

  removeFromCart(pastryId: number): void {
    const updated = this.cartItemsSubject.value.filter((c) => c.pastry.id !== pastryId);
    this.cartItemsSubject.next(updated);
  }

  clearCart(): void {
    this.cartItemsSubject.next([]);
    this.errorMessageSubject.next(null);
  }

  checkout(): void {
    const items = this.cartItemsSubject.value;
    if (items.length === 0 || this.submittingSubject.value) {
      return;
    }

    this.submittingSubject.next(true);
    this.errorMessageSubject.next(null);

    const payload: CreateOrderPayload = {
      items: items.map((c) => ({
        pastryItemId: c.pastry.id,
        quantity: c.quantity
      }))
    };

    this.http
      .post<OrderReceipt>(`${this.apiUrl}/orders`, payload)
      .pipe(finalize(() => this.submittingSubject.next(false)))
      .subscribe({
        next: (receipt) => {
          this.lastReceiptSubject.next(receipt);
          this.cartItemsSubject.next([]);
          this.loadPastries(); // Refresh stock quantities after sale
        },
        error: (err) => {
          const serverMessage = err?.error?.message;
          this.errorMessageSubject.next(
            serverMessage ?? 'Failed to complete order. Please check stock and try again.'
          );
        }
      });
  }

  private syncCartWithStock(latestPastries: PastryItem[]): void {
    const stockMap = new Map(latestPastries.map((p) => [p.id, p]));
    const adjustedCart: CartItem[] = [];

    for (const cartItem of this.cartItemsSubject.value) {
      const latest = stockMap.get(cartItem.pastry.id);
      if (!latest || latest.stockQuantity <= 0) {
        continue;
      }

      const clampedQty = Math.min(cartItem.quantity, latest.stockQuantity);
      adjustedCart.push({
        pastry: latest,
        quantity: clampedQty,
        lineTotal: this.roundCurrency(latest.price * clampedQty)
      });
    }

    this.cartItemsSubject.next(adjustedCart);
  }

  private roundCurrency(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }
}