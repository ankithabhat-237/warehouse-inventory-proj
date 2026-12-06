import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-issues',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <h3>Stock Issues</h3>
    <div *ngIf="errorMsg" class="alert alert-danger">{{errorMsg}}</div>
    <form [formGroup]="form" (ngSubmit)="save()" class="card p-3 mb-4">
      <div class="row g-2">
        <div class="col-md-2"><input class="form-control" formControlName="issueNumber" placeholder="ISS-101"></div>
        <div class="col-md-2">
          <select class="form-select" formControlName="itemId"><option value="">Select Item</option><option *ngFor="let i of items" [value]="i.itemId">{{i.itemName}}</option></select>
        </div>
        <div class="col-md-2">
          <select class="form-select" formControlName="warehouseId"><option value="">Select Warehouse</option><option *ngFor="let w of warehouses" [value]="w.warehouseId">{{w.warehouseName}}</option></select>
        </div>
        <div class="col-md-2"><input type="date" class="form-control" formControlName="issueDate"></div>
        <div class="col-md-1"><input type="number" class="form-control" formControlName="quantity" placeholder="Qty"></div>
        <div class="col-md-2"><input class="form-control" formControlName="issuedTo" placeholder="Issued To (Dept)"></div>
        <div class="col-md-1"><button class="btn btn-warning w-100" [disabled]="form.invalid">{{editId ? 'Update' : 'Issue'}}</button></div>
      </div>
    </form>

    <table class="table table-bordered bg-white">
      <thead><tr><th>Issue #</th><th>Date</th><th>Item</th><th>Warehouse</th><th>Qty</th><th>Issued To</th><th>Actions</th></tr></thead>
      <tbody>
        <tr *ngFor="let i of issues">
          <td>{{i.issueNumber}}</td><td>{{i.issueDate}}</td><td>{{i.item?.itemName}}</td><td>{{i.warehouse?.warehouseName}}</td><td>{{i.quantity}}</td><td>{{i.issuedTo}}</td>
          <td>
            <button class="btn btn-sm btn-outline-warning me-1" (click)="edit(i)">Edit</button>
            <button class="btn btn-sm btn-outline-danger" (click)="remove(i.issueId)">Delete</button>
          </td>
        </tr>
      </tbody>
    </table>
  `
})
export class IssuesComponent implements OnInit {
  issues: any[] = []; items: any[] = []; warehouses: any[] = []; editId: number | null = null; errorMsg = '';
  form = this.fb.group({
    issueNumber: ['', Validators.required],
    itemId: ['', Validators.required],
    warehouseId: ['', Validators.required],
    issueDate: ['', Validators.required],
    quantity: [1, [Validators.required, Validators.min(0.01)]],
    issuedTo: ['', Validators.required],
    purpose: ['']
  });

  constructor(private fb: FormBuilder, private api: ApiService) {}
  ngOnInit() {
    this.api.get<any[]>('items').subscribe(d => this.items = d);
    this.api.get<any[]>('warehouses').subscribe(d => this.warehouses = d);
    this.load();
  }
  load() { this.api.get<any[]>('stock-issues').subscribe(d => this.issues = d); }
  save() {
    this.errorMsg = '';
    const v = this.form.value;
    const payload = { ...v, item: { itemId: Number(v.itemId) }, warehouse: { warehouseId: Number(v.warehouseId) } };
    const req = this.editId ? this.api.put('stock-issues', this.editId, payload) : this.api.post('stock-issues', payload);
    req.subscribe({
      next: () => { this.form.reset({ quantity: 1 }); this.editId = null; this.load(); },
      error: err => this.errorMsg = err.error?.message || 'Error saving issue'
    });
  }
  edit(i: any) {
    this.editId = i.issueId;
    this.form.patchValue({ ...i, itemId: i.item?.itemId, warehouseId: i.warehouse?.warehouseId });
  }
  remove(id: number) {
    if (!confirm('Delete issue?')) return;
    this.api.delete('stock-issues', id).subscribe(() => this.load());
  }
}
