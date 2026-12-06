# Warehouse Inventory Management System (Angular + Spring Boot + MySQL)

## 1. Project Overview
A simple, auditable inventory management system that replaces error-prone spreadsheets. Stock balances are dynamically computed in the Spring Boot service layer from receipts, issues, and completed transfers—preventing manual balance tampering and negative stock.

## 2. Architecture & Folder Structure
- `database/schema.sql` — MySQL InnoDB schema & sample data
- `backend/` — Spring Boot 3 REST API (`controller`, `service`, `repository`, `model`)
- `frontend/` — Angular 18 Standalone UI (`components`, `services`, `app.routes.ts`)
- `postman/inventory-collection.json` — Ready-to-import Postman test suite
- `docs/Project_Documentation_and_Report.md` — Complete project report, ER diagram, API summary, screenshot guide, and test case matrix

## 3. Setup & Run Instructions
1. **Database:** Run `database/schema.sql` in MySQL Workbench. Update `spring.datasource.password` in `backend/src/main/resources/application.properties`.
2. **Backend:**
   ```bash
   cd backend
   mvn spring-boot:run
   ```
   Server runs at `http://localhost:8080`.
3. **Frontend:**
   ```bash
   cd frontend
   npm install
   npm start
   ```
   UI runs at `http://localhost:4200`.
