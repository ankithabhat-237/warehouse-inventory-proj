import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h3 class="mb-3">Inventory & Low-Stock Dashboard</h3>
    <div class="row g-3 mb-4">
      <div class="col-md-3"><div class="card p-3 border-primary"><small>Total Items</small><h4>{{itemsCount}}</h4></div></div>
      <div class="col-md-3"><div class="card p-3 border-danger"><small>Low Stock Alerts</small><h4 class="text-danger">{{lowStockCount}}</h4></div></div>
      <div class="col-md-3"><div class="card p-3 border-success"><small>Total Receipts</small><h4>{{receiptsCount}}</h4></div></div>
      <div class="col-md-3"><div class="card p-3 border-warning"><small>Total Issues / Transfers</small><h4>{{issuesCount}} / {{transfersCount}}</h4></div></div>
    </div>

    <div class="d-flex justify-content-between align-items-center mb-2">
      <h5>Stock Balance by Warehouse</h5>
      <select class="form-select w-auto" [(ngModel)]="selectedWarehouse" (change)="loadBalances()">
        <option value="">All Warehouses</option>
        <option *ngFor="let w of warehouses" [value]="w.warehouseId">{{w.warehouseName}}</option>
      </select>
    </div>

    <table class="table table-bordered bg-white">
      <thead class="table-light">
        <tr><th>Warehouse</th><th>Item Code</th><th>Item Name</th><th>Available Qty</th><th>Reorder Level</th><th>Status</th></tr>
      </thead>
      <tbody>
        <tr *ngFor="let b of balances">
          <td>{{b.warehouseName}}</td>
          <td>{{b.itemCode}}</td>
          <td>{{b.itemName}}</td>
          <td class="fw-bold">{{b.availableQuantity}} {{b.unit}}</td>
          <td>{{b.reorderLevel}}</td>
          <td>
            <span class="badge" [ngClass]="b.lowStock ? 'bg-danger' : 'bg-success'">
              {{b.lowStock ? 'LOW STOCK' : 'OK'}}
            </span>
          </td>
        </tr>
      </tbody>
    </table>
  `
})
export class DashboardComponent implements OnInit {
  balances: any[] = [];
  warehouses: any[] = [];
  selectedWarehouse = '';
  itemsCount = 0; lowStockCount = 0; receiptsCount = 0; issuesCount = 0; transfersCount = 0;

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.get<any[]>('warehouses').subscribe(d => this.warehouses = d);
    this.api.get<any[]>('items').subscribe(d => this.itemsCount = d.length);
    this.api.get<any[]>('stock-receipts').subscribe(d => this.receiptsCount = d.length);
    this.api.get<any[]>('stock-issues').subscribe(d => this.issuesCount = d.length);
    this.api.get<any[]>('stock-transfers').subscribe(d => this.transfersCount = d.length);
    this.loadBalances();
  }

  loadBalances() {
    const q = this.selectedWarehouse ? `inventory/balances?warehouseId=${this.selectedWarehouse}` : 'inventory/balances';
    this.api.get<any[]>(q).subscribe(d => {
      this.balances = d;
      this.lowStockCount = d.filter(x => x.lowStock).length;
    });
  }
}
