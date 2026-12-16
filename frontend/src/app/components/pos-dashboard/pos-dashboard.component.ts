import { AsyncPipe, CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { PosStateService } from '../../services/pos-state.service';

@Component({
  selector: 'app-pos-dashboard',
  imports: [AsyncPipe, CurrencyPipe, DatePipe],
  templateUrl: './pos-dashboard.component.html'
})
export class PosDashboardComponent implements OnInit {
  protected readonly pos: PosStateService = inject(PosStateService);

  ngOnInit(): void {
    this.pos.loadPastries();
  }
}