package com.inventory.controller;

import com.inventory.model.*;
import com.inventory.service.InventoryService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:4200")
public class InventoryControllers {
    private final InventoryService service;

    public InventoryControllers(InventoryService service) {
        this.service = service;
    }

    // Dashboard & Balances
    @GetMapping("/inventory/balances")
    public List<Map<String, Object>> getBalances(@RequestParam(required = false) Long warehouseId) {
        return service.getBalances(warehouseId);
    }

    // Items
    @GetMapping("/items") public List<Item> getItems() { return service.getAllItems(); }
    @GetMapping("/items/{id}") public Item getItem(@PathVariable Long id) { return service.getItem(id); }
    @PostMapping("/items") public ResponseEntity<Item> createItem(@Valid @RequestBody Item i) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.saveItem(i));
    }
    @PutMapping("/items/{id}") public Item updateItem(@PathVariable Long id, @Valid @RequestBody Item i) {
        return service.updateItem(id, i);
    }
    @DeleteMapping("/items/{id}") public ResponseEntity<Void> deleteItem(@PathVariable Long id) {
        service.deleteItem(id);
        return ResponseEntity.noContent().build();
    }

    // Warehouses
    @GetMapping("/warehouses") public List<Warehouse> getWarehouses() { return service.getAllWarehouses(); }
    @GetMapping("/warehouses/{id}") public Warehouse getWarehouse(@PathVariable Long id) { return service.getWarehouse(id); }
    @PostMapping("/warehouses") public ResponseEntity<Warehouse> createWarehouse(@Valid @RequestBody Warehouse w) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.saveWarehouse(w));
    }
    @PutMapping("/warehouses/{id}") public Warehouse updateWarehouse(@PathVariable Long id, @Valid @RequestBody Warehouse w) {
        return service.updateWarehouse(id, w);
    }
    @DeleteMapping("/warehouses/{id}") public ResponseEntity<Void> deleteWarehouse(@PathVariable Long id) {
        service.deleteWarehouse(id);
        return ResponseEntity.noContent().build();
    }

    // Stock Receipts
    @GetMapping("/stock-receipts") public List<StockReceipt> getReceipts() { return service.getAllReceipts(); }
    @GetMapping("/stock-receipts/{id}") public StockReceipt getReceipt(@PathVariable Long id) { return service.getReceipt(id); }
    @PostMapping("/stock-receipts") public ResponseEntity<StockReceipt> createReceipt(@Valid @RequestBody StockReceipt r) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createReceipt(r));
    }
    @PutMapping("/stock-receipts/{id}") public StockReceipt updateReceipt(@PathVariable Long id, @Valid @RequestBody StockReceipt r) {
        return service.updateReceipt(id, r);
    }
    @DeleteMapping("/stock-receipts/{id}") public ResponseEntity<Void> deleteReceipt(@PathVariable Long id) {
        service.deleteReceipt(id);
        return ResponseEntity.noContent().build();
    }

    // Stock Issues
    @GetMapping("/stock-issues") public List<StockIssue> getIssues() { return service.getAllIssues(); }
    @GetMapping("/stock-issues/{id}") public StockIssue getIssue(@PathVariable Long id) { return service.getIssue(id); }
    @PostMapping("/stock-issues") public ResponseEntity<StockIssue> createIssue(@Valid @RequestBody StockIssue i) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createIssue(i));
    }
    @PutMapping("/stock-issues/{id}") public StockIssue updateIssue(@PathVariable Long id, @Valid @RequestBody StockIssue i) {
        return service.updateIssue(id, i);
    }
    @DeleteMapping("/stock-issues/{id}") public ResponseEntity<Void> deleteIssue(@PathVariable Long id) {
        service.deleteIssue(id);
        return ResponseEntity.noContent().build();
    }

    // Stock Transfers
    @GetMapping("/stock-transfers") public List<StockTransfer> getTransfers() { return service.getAllTransfers(); }
    @GetMapping("/stock-transfers/{id}") public StockTransfer getTransfer(@PathVariable Long id) { return service.getTransfer(id); }
    @PostMapping("/stock-transfers") public ResponseEntity<StockTransfer> createTransfer(@Valid @RequestBody StockTransfer t) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createTransfer(t));
    }
    @PutMapping("/stock-transfers/{id}") public StockTransfer updateTransfer(@PathVariable Long id, @Valid @RequestBody StockTransfer t) {
        return service.updateTransfer(id, t);
    }
    @DeleteMapping("/stock-transfers/{id}") public ResponseEntity<Void> deleteTransfer(@PathVariable Long id) {
        service.deleteTransfer(id);
        return ResponseEntity.noContent().build();
    }
}
