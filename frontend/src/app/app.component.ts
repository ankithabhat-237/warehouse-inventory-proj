import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark mb-4">
      <div class="container">
        <a class="navbar-brand fw-bold" routerLink="/">InventoryOps</a>
        <div class="navbar-nav">
          <a class="nav-link" routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">Dashboard</a>
          <a class="nav-link" routerLink="/items" routerLinkActive="active">Items</a>
          <a class="nav-link" routerLink="/warehouses" routerLinkActive="active">Warehouses</a>
          <a class="nav-link" routerLink="/receipts" routerLinkActive="active">Receipts</a>
          <a class="nav-link" routerLink="/issues" routerLinkActive="active">Issues</a>
          <a class="nav-link" routerLink="/transfers" routerLinkActive="active">Transfers</a>
        </div>
      </div>
    </nav>
    <div class="container pb-5">
      <router-outlet></router-outlet>
    </div>
  `
})
export class AppComponent {}
