import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-transfers',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <h3>Inter-Warehouse Transfers</h3>
    <div *ngIf="errorMsg" class="alert alert-danger">{{errorMsg}}</div>
    <form [formGroup]="form" (ngSubmit)="save()" class="card p-3 mb-4">
      <div class="row g-2">
        <div class="col-md-2"><input class="form-control" formControlName="transferNumber" placeholder="TRF-101"></div>
        <div class="col-md-2">
          <select class="form-select" formControlName="itemId"><option value="">Select Item</option><option *ngFor="let i of items" [value]="i.itemId">{{i.itemName}}</option></select>
        </div>
        <div class="col-md-2">
          <select class="form-select" formControlName="fromWarehouseId"><option value="">From Warehouse</option><option *ngFor="let w of warehouses" [value]="w.warehouseId">{{w.warehouseName}}</option></select>
        </div>
        <div class="col-md-2">
          <select class="form-select" formControlName="toWarehouseId"><option value="">To Warehouse</option><option *ngFor="let w of warehouses" [value]="w.warehouseId">{{w.warehouseName}}</option></select>
        </div>
        <div class="col-md-1"><input type="number" class="form-control" formControlName="quantity" placeholder="Qty"></div>
        <div class="col-md-2">
          <select class="form-select" formControlName="status">
            <option value="PENDING">PENDING</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>
        <div class="col-md-1"><button class="btn btn-primary w-100" [disabled]="form.invalid">{{editId ? 'Update' : 'Save'}}</button></div>
      </div>
      <div class="row g-2 mt-1">
        <div class="col-md-2"><input type="date" class="form-control" formControlName="transferDate"></div>
      </div>
    </form>

    <table class="table table-bordered bg-white">
      <thead><tr><th>Transfer #</th><th>Date</th><th>Item</th><th>From</th><th>To</th><th>Qty</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>
        <tr *ngFor="let t of transfers">
          <td>{{t.transferNumber}}</td><td>{{t.transferDate}}</td><td>{{t.item?.itemName}}</td>
          <td>{{t.fromWarehouse?.warehouseName}}</td><td>{{t.toWarehouse?.warehouseName}}</td><td>{{t.quantity}}</td>
          <td><span class="badge" [ngClass]="t.status==='COMPLETED' ? 'bg-success':'bg-secondary'">{{t.status}}</span></td>
          <td>
            <button class="btn btn-sm btn-outline-warning me-1" (click)="edit(t)">Edit</button>
            <button class="btn btn-sm btn-outline-danger" (click)="remove(t.transferId)">Delete</button>
          </td>
        </tr>
      </tbody>
    </table>
  `
})
export class TransfersComponent implements OnInit {
  transfers: any[] = []; items: any[] = []; warehouses: any[] = []; editId: number | null = null; errorMsg = '';
  form = this.fb.group({
    transferNumber: ['', Validators.required],
    itemId: ['', Validators.required],
    fromWarehouseId: ['', Validators.required],
    toWarehouseId: ['', Validators.required],
    transferDate: ['', Validators.required],
    quantity: [1, [Validators.required, Validators.min(0.01)]],
    status: ['COMPLETED', Validators.required]
  });

  constructor(private fb: FormBuilder, private api: ApiService) {}
  ngOnInit() {
    this.api.get<any[]>('items').subscribe(d => this.items = d);
    this.api.get<any[]>('warehouses').subscribe(d => this.warehouses = d);
    this.load();
  }
  load() { this.api.get<any[]>('stock-transfers').subscribe(d => this.transfers = d); }
  save() {
    this.errorMsg = '';
    const v = this.form.value;
    const payload = {
      ...v,
      item: { itemId: Number(v.itemId) },
      fromWarehouse: { warehouseId: Number(v.fromWarehouseId) },
      toWarehouse: { warehouseId: Number(v.toWarehouseId) }
    };
    const req = this.editId ? this.api.put('stock-transfers', this.editId, payload) : this.api.post('stock-transfers', payload);
    req.subscribe({
      next: () => { this.form.reset({ quantity: 1, status: 'COMPLETED' }); this.editId = null; this.load(); },
      error: err => this.errorMsg = err.error?.message || 'Error saving transfer'
    });
  }
  edit(t: any) {
    this.editId = t.transferId;
    this.form.patchValue({
      ...t,
      itemId: t.item?.itemId,
      fromWarehouseId: t.fromWarehouse?.warehouseId,
      toWarehouseId: t.toWarehouse?.warehouseId
    });
  }
  remove(id: number) {
    if (!confirm('Delete transfer?')) return;
    this.api.delete('stock-transfers', id).subscribe({
      next: () => this.load(),
      error: err => this.errorMsg = err.error?.message || 'Cannot delete transfer'
    });
  }
}
