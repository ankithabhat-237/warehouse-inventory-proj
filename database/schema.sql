CREATE DATABASE IF NOT EXISTS inventory_db;
USE inventory_db;

CREATE TABLE items (
    item_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    item_code VARCHAR(50) NOT NULL UNIQUE,
    item_name VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL,
    unit VARCHAR(30) NOT NULL,
    reorder_level DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    active BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB;

CREATE TABLE warehouses (
    warehouse_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    warehouse_code VARCHAR(50) NOT NULL UNIQUE,
    warehouse_name VARCHAR(150) NOT NULL,
    address VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    contact_person VARCHAR(100) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB;

CREATE TABLE stock_receipts (
    receipt_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    receipt_number VARCHAR(50) NOT NULL UNIQUE,
    item_id BIGINT NOT NULL,
    warehouse_id BIGINT NOT NULL,
    receipt_date DATE NOT NULL,
    quantity DECIMAL(12,2) NOT NULL,
    reference_number VARCHAR(100),
    remarks VARCHAR(255),
    CONSTRAINT fk_receipt_item FOREIGN KEY (item_id) REFERENCES items(item_id),
    CONSTRAINT fk_receipt_warehouse FOREIGN KEY (warehouse_id) REFERENCES warehouses(warehouse_id)
) ENGINE=InnoDB;

CREATE TABLE stock_issues (
    issue_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    issue_number VARCHAR(50) NOT NULL UNIQUE,
    item_id BIGINT NOT NULL,
    warehouse_id BIGINT NOT NULL,
    issue_date DATE NOT NULL,
    quantity DECIMAL(12,2) NOT NULL,
    issued_to VARCHAR(150) NOT NULL,
    purpose VARCHAR(255),
    CONSTRAINT fk_issue_item FOREIGN KEY (item_id) REFERENCES items(item_id),
    CONSTRAINT fk_issue_warehouse FOREIGN KEY (warehouse_id) REFERENCES warehouses(warehouse_id)
) ENGINE=InnoDB;

CREATE TABLE stock_transfers (
    transfer_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    transfer_number VARCHAR(50) NOT NULL UNIQUE,
    item_id BIGINT NOT NULL,
    from_warehouse_id BIGINT NOT NULL,
    to_warehouse_id BIGINT NOT NULL,
    transfer_date DATE NOT NULL,
    quantity DECIMAL(12,2) NOT NULL,
    status VARCHAR(30) NOT NULL,
    CONSTRAINT fk_transfer_item FOREIGN KEY (item_id) REFERENCES items(item_id),
    CONSTRAINT fk_transfer_from_wh FOREIGN KEY (from_warehouse_id) REFERENCES warehouses(warehouse_id),
    CONSTRAINT fk_transfer_to_wh FOREIGN KEY (to_warehouse_id) REFERENCES warehouses(warehouse_id)
) ENGINE=InnoDB;

-- Sample Data
INSERT INTO items (item_code, item_name, category, unit, reorder_level, active) VALUES
('ITM-001', 'Portland Cement 50kg', 'Construction', 'Bags', 50.00, TRUE),
('ITM-002', 'TMT Steel Bar 12mm', 'Steel', 'Tons', 10.00, TRUE);

INSERT INTO warehouses (warehouse_code, warehouse_name, address, city, contact_person, active) VALUES
('WH-MAIN', 'Central Warehouse', 'Plot 12, Industrial Area', 'Bengaluru', 'Ramesh Kumar', TRUE),
('WH-SITE', 'Site A Store', 'Sector 4, North Project', 'Bengaluru', 'Suresh Nair', TRUE);

INSERT INTO stock_receipts (receipt_number, item_id, warehouse_id, receipt_date, quantity, reference_number, remarks) VALUES
('REC-1001', 1, 1, '2026-12-01', 200.00, 'PO-501', 'Initial stock inward'),
('REC-1002', 2, 1, '2026-12-02', 25.00, 'PO-502', 'Steel batch 1');

INSERT INTO stock_issues (issue_number, item_id, warehouse_id, issue_date, quantity, issued_to, purpose) VALUES
('ISS-1001', 1, 1, '2026-12-03', 40.00, 'Civil Dept', 'Foundation work');

INSERT INTO stock_transfers (transfer_number, item_id, from_warehouse_id, to_warehouse_id, transfer_date, quantity, status) VALUES
('TRF-1001', 1, 1, 2, '2026-12-04', 60.00, 'COMPLETED');
