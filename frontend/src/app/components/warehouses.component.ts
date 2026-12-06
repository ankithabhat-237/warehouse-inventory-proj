import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-warehouses',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <h3>Warehouse Master</h3>
    <div *ngIf="errorMsg" class="alert alert-danger">{{errorMsg}}</div>
    <form [formGroup]="form" (ngSubmit)="save()" class="card p-3 mb-4">
      <div class="row g-2">
        <div class="col-md-2"><input class="form-control" formControlName="warehouseCode" placeholder="Code (WH-01)"></div>
        <div class="col-md-2"><input class="form-control" formControlName="warehouseName" placeholder="Name"></div>
        <div class="col-md-3"><input class="form-control" formControlName="address" placeholder="Address"></div>
        <div class="col-md-2"><input class="form-control" formControlName="city" placeholder="City"></div>
        <div class="col-md-2"><input class="form-control" formControlName="contactPerson" placeholder="Contact Person"></div>
        <div class="col-md-1"><button class="btn btn-primary w-100" [disabled]="form.invalid">{{editId ? 'Update' : 'Add'}}</button></div>
      </div>
    </form>

    <input class="form-control mb-2 w-50" [(ngModel)]="search" placeholder="Search warehouses...">
    <table class="table table-bordered bg-white">
      <thead><tr><th>Code</th><th>Name</th><th>City</th><th>Contact</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>
        <tr *ngFor="let w of filtered()">
          <td>{{w.warehouseCode}}</td><td>{{w.warehouseName}}</td><td>{{w.city}}</td><td>{{w.contactPerson}}</td>
          <td><span class="badge" [ngClass]="w.active ? 'bg-success':'bg-secondary'">{{w.active ? 'Active':'Inactive'}}</span></td>
          <td>
            <button class="btn btn-sm btn-outline-info me-1" (click)="selected=w">View</button>
            <button class="btn btn-sm btn-outline-warning me-1" (click)="edit(w)">Edit</button>
            <button class="btn btn-sm btn-outline-secondary me-1" (click)="toggleActive(w)">{{w.active ? 'Deactivate':'Activate'}}</button>
            <button class="btn btn-sm btn-outline-danger" (click)="remove(w.warehouseId)">Delete</button>
          </td>
        </tr>
      </tbody>
    </table>
    <div *ngIf="selected" class="card p-3 mt-3 bg-white">
      <h5>Warehouse Details: {{selected.warehouseName}} ({{selected.warehouseCode}})</h5>
      <p>Address: {{selected.address}}, {{selected.city}} | Contact: {{selected.contactPerson}}</p>
      <button class="btn btn-sm btn-secondary w-auto" (click)="selected=null">Close</button>
    </div>
  `
})
export class WarehousesComponent implements OnInit {
  list: any[] = []; search = ''; editId: number | null = null; errorMsg = ''; selected: any = null;
  form = this.fb.group({
    warehouseCode: ['', Validators.required],
    warehouseName: ['', Validators.required],
    address: ['', Validators.required],
    city: ['', Validators.required],
    contactPerson: ['', Validators.required],
    active: [true]
  });

  constructor(private fb: FormBuilder, private api: ApiService) {}
  ngOnInit() { this.load(); }
  load() { this.api.get<any[]>('warehouses').subscribe(d => this.list = d); }
  filtered() { return this.list.filter(w => (w.warehouseCode + w.warehouseName).toLowerCase().includes(this.search.toLowerCase())); }
  save() {
    this.errorMsg = '';
    const req = this.editId ? this.api.put('warehouses', this.editId, this.form.value) : this.api.post('warehouses', this.form.value);
    req.subscribe({
      next: () => { this.form.reset({ active: true }); this.editId = null; this.load(); },
      error: err => this.errorMsg = err.error?.message || 'Error saving warehouse'
    });
  }
  edit(w: any) { this.editId = w.warehouseId; this.form.patchValue(w); }
  toggleActive(w: any) { this.api.put('warehouses', w.warehouseId, { ...w, active: !w.active }).subscribe(() => this.load()); }
  remove(id: number) {
    if (!confirm('Delete warehouse?')) return;
    this.api.delete('warehouses', id).subscribe({
      next: () => this.load(),
      error: err => this.errorMsg = err.error?.message || 'Cannot delete warehouse'
    });
  }
}
