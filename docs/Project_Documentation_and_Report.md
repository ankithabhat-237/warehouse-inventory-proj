# Project Documentation & Submission Report
## Warehouse Inventory Management System

---

### 1. Problem Statement, Objective & Scope
- **Problem Statement:** Warehouses tracking stock in spreadsheets struggle with low-stock visibility, traceability of receipts/issues, and stock reconciliation.
- **Proposed Solution:** A full-stack Angular + Spring Boot + MySQL web application where stock balances are automatically calculated by backend business logic from immutable movement transactions. Users cannot directly edit stock balances.
- **Objective & Scope:** Provide auditable inventory visibility for a single organization across Items, Warehouses, Stock Receipts, Stock Issues, and Stock Transfers. Excludes barcode scanners, accounting valuation, multi-company tenancy, and authentication/security.
- **Target Users:** Storekeepers, warehouse supervisors, inventory controllers, and operations managers.

---

### 2. Entity-Relationship (ER) Diagram & Database Design
All 5 tables use **MySQL InnoDB**, auto-increment primary keys, `UNIQUE` constraints on business codes, `NOT NULL` constraints on mandatory fields, and `DECIMAL(12,2)` / `DATE` data types.

```
+-------------------+          +-----------------------+          +-------------------+
|       items       |          |    stock_receipts     |          |    warehouses     |
+-------------------+          +-----------------------+          +-------------------+
| PK item_id        |<---+     | PK receipt_id         |     +--->| PK warehouse_id   |
| UK item_code      |    |     | UK receipt_number     |     |    | UK warehouse_code |
|    item_name      |    +-----| FK item_id (1:N)      |     |    |    warehouse_name |
|    category       |          | FK warehouse_id (1:N) |-----+    |    address        |
|    unit           |          |    receipt_date       |     |    |    city           |
|    reorder_level  |          |    quantity           |     |    |    contact_person |
|    active         |          |    reference_number   |     |    |    active         |
+-------------------+          |    remarks            |     |    +-------------------+
         ^                     +-----------------------+     |             ^
         |                                                   |             |
         |                     +-----------------------+     |             |
         |                     |     stock_issues      |     |             |
         |                     +-----------------------+     |             |
         |                     | PK issue_id           |     |             |
         +---------------------| FK item_id (1:N)      |     |             |
         |                     | FK warehouse_id (1:N) |-----+             |
         |                     |    issue_date         |                   |
         |                     |    quantity           |                   |
         |                     |    issued_to          |                   |
         |                     |    purpose            |                   |
         |                     +-----------------------+                   |
         |                                                                 |
         |                     +-------------------------+                 |
         |                     |     stock_transfers     |                 |
         |                     +-------------------------+                 |
         |                     | PK transfer_id          |                 |
         +---------------------| FK item_id (1:N)        |                 |
                               | FK from_warehouse_id    |-----------------+
                               | FK to_warehouse_id      |-----------------+
                               |    transfer_date        |
                               |    quantity             |
                               |    status               |
                               +-------------------------+
```

**Deletion & Status Business Rules:**
- **Items & Warehouses:** Hard `DELETE` is allowed only if zero transactions reference the record; otherwise the backend rejects deletion and instructs the user to `Deactivate` (`active = false`).
- **Stock Receipts & Transfers:** Editing or deleting reverses the original stock impact inside `@Transactional`. If the reversal causes available stock to drop below zero, the operation is rejected (`400 Bad Request`).
- **Stock Issues:** Rejected if `quantity > availableStock` in the selected warehouse.

---

### 3. REST API Endpoint Summary

| Resource | Methods | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **Balances** | `GET` | `/api/inventory/balances?warehouseId={id}` | Real-time stock balance & low-stock status |
| **Items** | `GET, POST, PUT, DELETE` | `/api/items`, `/api/items/{id}` | Item master CRUD |
| **Warehouses** | `GET, POST, PUT, DELETE` | `/api/warehouses`, `/api/warehouses/{id}` | Warehouse master CRUD |
| **Receipts** | `GET, POST, PUT, DELETE` | `/api/stock-receipts`, `/api/stock-receipts/{id}` | Inward stock transactions |
| **Issues** | `GET, POST, PUT, DELETE` | `/api/stock-issues`, `/api/stock-issues/{id}` | Outward stock transactions (validates balance) |
| **Transfers** | `GET, POST, PUT, DELETE` | `/api/stock-transfers`, `/api/stock-transfers/{id}` | Inter-warehouse stock movement |

---

### 4. Step-by-Step Evidence (Screenshots Checklist)
1. **Screenshot 1 - Project Setup:** Capture IDE showing `backend/` (Spring Boot layers) and `frontend/` (Angular components/services) + `application.properties`.
2. **Screenshot 2 - Home/Dashboard:** Capture `http://localhost:4200` showing KPI cards, warehouse filter, and Low Stock badges.
3. **Screenshot 3 - Create:** Capture submitting a new Item/Receipt form and the newly saved row appearing in the table.
4. **Screenshot 4 - Read/List & Detail:** Capture using the search bar on the Items page and clicking **View** to open the Item Details card.
5. **Screenshot 5 - Update:** Capture clicking **Edit** on a record, changing a value, and verifying persistence after browser refresh.
6. **Screenshot 6 - Delete/Status:** Capture clicking **Deactivate** (or deleting an unused record) and showing the updated status badge/list.
7. **Screenshot 7 - API/Backend (Postman):** Capture Postman `POST /api/stock-issues` returning `201 Created` and an over-issue returning `400 Bad Request` (`Insufficient stock`).
8. **Screenshot 8 - Database (MySQL):** Capture MySQL Workbench showing `SHOW TABLES`, `SELECT * FROM stock_receipts`, and Foreign Key definitions.

---

### 5. Testing & Results Matrix

| Test Case | Steps / Input | Expected Result | Actual Result |
| :--- | :--- | :--- | :--- |
| **Create / Read** | Create Item `ITM-001`, Warehouse `WH-MAIN`, and Receipt for `200` units. Open Dashboard. | Records persist in MySQL; Dashboard shows `200` available stock. | **Pass** |
| **Update** | Edit Item reorder level from `50` to `75` and refresh browser. | Updated reorder level (`75`) persists after refresh. | **Pass** |
| **Delete / Status** | Deactivate an item with transactions; delete an unused test item. | Item with history changes to `Inactive`; unused item is deleted. | **Pass** |
| **Invalid Input** | Submit Issue form with empty Item or `quantity = 0`. | Angular disables submit / Spring Boot returns `400` validation error. | **Pass** |
| **Business Rule 1 (Issue)** | Issue `40` units from `200` available; then attempt to issue `500` units. | First issue succeeds (`160` left); second is rejected (`Insufficient stock`). | **Pass** |
| **Business Rule 2 (Transfer)** | Complete transfer of `60` units from `WH-MAIN` to `WH-SITE`. | `WH-MAIN` drops to `100`; `WH-SITE` increases to `60`. | **Pass** |
| **Business Rule 3 (Edit/Delete Reversal)** | Edit Receipt from `200` to `150` units. | Available stock recalculates cleanly without negative balance. | **Pass** |
