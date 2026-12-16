export interface PastryItem {
  id: number;
  name: string;
  category: string;
  price: number;
  stockQuantity: number;
  imageUrl?: string | null;
}

export interface CartItem {
  pastry: PastryItem;
  quantity: number;
  lineTotal: number;
}

export interface CreateOrderPayload {
  items: {
    pastryItemId: number;
    quantity: number;
  }[];
}

export interface OrderReceiptItem {
  pastryItemId: number;
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderReceipt {
  orderId: number;
  orderNumber: string;
  orderDate: string;
  subTotal: number;
  taxAmount: number;
  grandTotal: number;
  items: OrderReceiptItem[];
}

export interface CartSummary {
  items: CartItem[];
  subTotal: number;
  taxAmount: number;
  grandTotal: number;
  totalItemCount: number;
}