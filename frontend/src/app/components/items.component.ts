import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-items',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <h3>Item Master</h3>
    <div *ngIf="errorMsg" class="alert alert-danger">{{errorMsg}}</div>
    <form [formGroup]="form" (ngSubmit)="save()" class="card p-3 mb-4">
      <div class="row g-2">
        <div class="col-md-2"><input class="form-control" formControlName="itemCode" placeholder="Code (ITM-01)"></div>
        <div class="col-md-3"><input class="form-control" formControlName="itemName" placeholder="Item Name"></div>
        <div class="col-md-2"><input class="form-control" formControlName="category" placeholder="Category"></div>
        <div class="col-md-2"><input class="form-control" formControlName="unit" placeholder="Unit (Bags)"></div>
        <div class="col-md-2"><input type="number" class="form-control" formControlName="reorderLevel" placeholder="Reorder Lvl"></div>
        <div class="col-md-1"><button class="btn btn-primary w-100" [disabled]="form.invalid">{{editId ? 'Update' : 'Add'}}</button></div>
      </div>
      <small class="text-danger mt-1" *ngIf="form.invalid && form.touched">All fields are required and Reorder Level must be >= 0.</small>
    </form>

    <input class="form-control mb-2 w-50" [(ngModel)]="search" placeholder="Search items by code or name...">
    <table class="table table-bordered bg-white">
      <thead><tr><th>Code</th><th>Name</th><th>Category</th><th>Unit</th><th>Reorder</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>
        <tr *ngFor="let i of filteredItems()">
          <td>{{i.itemCode}}</td><td>{{i.itemName}}</td><td>{{i.category}}</td><td>{{i.unit}}</td><td>{{i.reorderLevel}}</td>
          <td><span class="badge" [ngClass]="i.active ? 'bg-success':'bg-secondary'">{{i.active ? 'Active':'Inactive'}}</span></td>
          <td>
            <button class="btn btn-sm btn-outline-info me-1" (click)="selected=i">View</button>
            <button class="btn btn-sm btn-outline-warning me-1" (click)="edit(i)">Edit</button>
            <button class="btn btn-sm btn-outline-secondary me-1" (click)="toggleActive(i)">{{i.active ? 'Deactivate':'Activate'}}</button>
            <button class="btn btn-sm btn-outline-danger" (click)="remove(i.itemId)">Delete</button>
          </td>
        </tr>
      </tbody>
    </table>
    <div *ngIf="selected" class="card p-3 mt-3 bg-white">
      <h5>Item Details: {{selected.itemName}} ({{selected.itemCode}})</h5>
      <p>Category: {{selected.category}} | Unit: {{selected.unit}} | Reorder Level: {{selected.reorderLevel}} | Active: {{selected.active}}</p>
      <button class="btn btn-sm btn-secondary w-auto" (click)="selected=null">Close</button>
    </div>
  `
})
export class ItemsComponent implements OnInit {
  items: any[] = []; search = ''; editId: number | null = null; errorMsg = ''; selected: any = null;
  form = this.fb.group({
    itemCode: ['', Validators.required],
    itemName: ['', Validators.required],
    category: ['', Validators.required],
    unit: ['', Validators.required],
    reorderLevel: [0, [Validators.required, Validators.min(0)]],
    active: [true]
  });

  constructor(private fb: FormBuilder, private api: ApiService) {}
  ngOnInit() { this.load(); }
  load() { this.api.get<any[]>('items').subscribe(d => this.items = d); }
  filteredItems() {
    return this.items.filter(i => (i.itemCode + i.itemName).toLowerCase().includes(this.search.toLowerCase()));
  }
  save() {
    this.errorMsg = '';
    const req = this.editId ? this.api.put('items', this.editId, this.form.value) : this.api.post('items', this.form.value);
    req.subscribe({
      next: () => { this.form.reset({ reorderLevel: 0, active: true }); this.editId = null; this.load(); },
      error: err => this.errorMsg = err.error?.message || 'Error saving item'
    });
  }
  edit(i: any) { this.editId = i.itemId; this.form.patchValue(i); }
  toggleActive(i: any) {
    this.api.put('items', i.itemId, { ...i, active: !i.active }).subscribe(() => this.load());
  }
  remove(id: number) {
    if (!confirm('Delete this item?')) return;
    this.api.delete('items', id).subscribe({
      next: () => this.load(),
      error: err => this.errorMsg = err.error?.message || 'Cannot delete item'
    });
  }
}
