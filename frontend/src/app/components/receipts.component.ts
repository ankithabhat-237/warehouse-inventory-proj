import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-receipts',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <h3>Goods Receipts</h3>
    <div *ngIf="errorMsg" class="alert alert-danger">{{errorMsg}}</div>
    <form [formGroup]="form" (ngSubmit)="save()" class="card p-3 mb-4">
      <div class="row g-2">
        <div class="col-md-2"><input class="form-control" formControlName="receiptNumber" placeholder="REC-101"></div>
        <div class="col-md-2">
          <select class="form-select" formControlName="itemId"><option value="">Select Item</option><option *ngFor="let i of items" [value]="i.itemId">{{i.itemName}}</option></select>
        </div>
        <div class="col-md-2">
          <select class="form-select" formControlName="warehouseId"><option value="">Select Warehouse</option><option *ngFor="let w of warehouses" [value]="w.warehouseId">{{w.warehouseName}}</option></select>
        </div>
        <div class="col-md-2"><input type="date" class="form-control" formControlName="receiptDate"></div>
        <div class="col-md-1"><input type="number" class="form-control" formControlName="quantity" placeholder="Qty"></div>
        <div class="col-md-2"><input class="form-control" formControlName="referenceNumber" placeholder="PO / Ref #"></div>
        <div class="col-md-1"><button class="btn btn-success w-100" [disabled]="form.invalid">{{editId ? 'Update' : 'Save'}}</button></div>
      </div>
    </form>

    <table class="table table-bordered bg-white">
      <thead><tr><th>Receipt #</th><th>Date</th><th>Item</th><th>Warehouse</th><th>Qty</th><th>Ref #</th><th>Actions</th></tr></thead>
      <tbody>
        <tr *ngFor="let r of receipts">
          <td>{{r.receiptNumber}}</td><td>{{r.receiptDate}}</td><td>{{r.item?.itemName}}</td><td>{{r.warehouse?.warehouseName}}</td><td>{{r.quantity}}</td><td>{{r.referenceNumber}}</td>
          <td>
            <button class="btn btn-sm btn-outline-warning me-1" (click)="edit(r)">Edit</button>
            <button class="btn btn-sm btn-outline-danger" (click)="remove(r.receiptId)">Delete</button>
          </td>
        </tr>
      </tbody>
    </table>
  `
})
export class ReceiptsComponent implements OnInit {
  receipts: any[] = []; items: any[] = []; warehouses: any[] = []; editId: number | null = null; errorMsg = '';
  form = this.fb.group({
    receiptNumber: ['', Validators.required],
    itemId: ['', Validators.required],
    warehouseId: ['', Validators.required],
    receiptDate: ['', Validators.required],
    quantity: [1, [Validators.required, Validators.min(0.01)]],
    referenceNumber: [''],
    remarks: ['']
  });

  constructor(private fb: FormBuilder, private api: ApiService) {}
  ngOnInit() {
    this.api.get<any[]>('items').subscribe(d => this.items = d);
    this.api.get<any[]>('warehouses').subscribe(d => this.warehouses = d);
    this.load();
  }
  load() { this.api.get<any[]>('stock-receipts').subscribe(d => this.receipts = d); }
  save() {
    this.errorMsg = '';
    const v = this.form.value;
    const payload = { ...v, item: { itemId: Number(v.itemId) }, warehouse: { warehouseId: Number(v.warehouseId) } };
    const req = this.editId ? this.api.put('stock-receipts', this.editId, payload) : this.api.post('stock-receipts', payload);
    req.subscribe({
      next: () => { this.form.reset({ quantity: 1 }); this.editId = null; this.load(); },
      error: err => this.errorMsg = err.error?.message || 'Error saving receipt'
    });
  }
  edit(r: any) {
    this.editId = r.receiptId;
    this.form.patchValue({ ...r, itemId: r.item?.itemId, warehouseId: r.warehouse?.warehouseId });
  }
  remove(id: number) {
    if (!confirm('Delete receipt?')) return;
    this.api.delete('stock-receipts', id).subscribe({
      next: () => this.load(),
      error: err => this.errorMsg = err.error?.message || 'Cannot delete receipt'
    });
  }
}
