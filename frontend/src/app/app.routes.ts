import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard.component';
import { ItemsComponent } from './components/items.component';
import { WarehousesComponent } from './components/warehouses.component';
import { ReceiptsComponent } from './components/receipts.component';
import { IssuesComponent } from './components/issues.component';
import { TransfersComponent } from './components/transfers.component';

export const routes: Routes = [
  { path: '', component: DashboardComponent },
  { path: 'items', component: ItemsComponent },
  { path: 'warehouses', component: WarehousesComponent },
  { path: 'receipts', component: ReceiptsComponent },
  { path: 'issues', component: IssuesComponent },
  { path: 'transfers', component: TransfersComponent },
  { path: '**', redirectTo: '' }
];
