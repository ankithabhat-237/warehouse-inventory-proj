package com.inventory.service;

import com.inventory.model.*;
import com.inventory.repository.*;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.*;

@Service
public class InventoryService {
    private final ItemRepository itemRepo;
    private final WarehouseRepository whRepo;
    private final StockReceiptRepository receiptRepo;
    private final StockIssueRepository issueRepo;
    private final StockTransferRepository transferRepo;

    public InventoryService(ItemRepository itemRepo, WarehouseRepository whRepo,
                            StockReceiptRepository receiptRepo, StockIssueRepository issueRepo,
                            StockTransferRepository transferRepo) {
        this.itemRepo = itemRepo;
        this.whRepo = whRepo;
        this.receiptRepo = receiptRepo;
        this.issueRepo = issueRepo;
        this.transferRepo = transferRepo;
    }

    // Core Stock Calculation (Derived from movements so balances cannot be manually tampered with)
    public BigDecimal getAvailableStock(Long itemId, Long warehouseId) {
        BigDecimal receipts = receiptRepo.sumQuantity(itemId, warehouseId);
        BigDecimal incoming = transferRepo.sumIncomingCompleted(itemId, warehouseId);
        BigDecimal issues = issueRepo.sumQuantity(itemId, warehouseId);
        BigDecimal outgoing = transferRepo.sumOutgoingCompleted(itemId, warehouseId);
        return receipts.add(incoming).subtract(issues).subtract(outgoing);
    }

    public List<Map<String, Object>> getBalances(Long warehouseId) {
        List<Item> items = itemRepo.findAll();
        List<Warehouse> warehouses = (warehouseId != null)
                ? whRepo.findById(warehouseId).map(List::of).orElse(List.of())
                : whRepo.findAll();

        List<Map<String, Object>> result = new ArrayList<>();
        for (Warehouse w : warehouses) {
            for (Item i : items) {
                BigDecimal qty = getAvailableStock(i.getItemId(), w.getWarehouseId());
                Map<String, Object> row = new LinkedHashMap<>();
                row.put("itemId", i.getItemId());
                row.put("itemCode", i.getItemCode());
                row.put("itemName", i.getItemName());
                row.put("unit", i.getUnit());
                row.put("reorderLevel", i.getReorderLevel());
                row.put("warehouseId", w.getWarehouseId());
                row.put("warehouseCode", w.getWarehouseCode());
                row.put("warehouseName", w.getWarehouseName());
                row.put("availableQuantity", qty);
                row.put("lowStock", qty.compareTo(i.getReorderLevel()) <= 0);
                result.add(row);
            }
        }
        return result;
    }

    // Items CRUD
    public List<Item> getAllItems() { return itemRepo.findAll(); }
    public Item getItem(Long id) { return itemRepo.findById(id).orElseThrow(() -> new IllegalArgumentException("Item not found")); }
    public Item saveItem(Item item) { return itemRepo.save(item); }
    public Item updateItem(Long id, Item updated) {
        Item existing = getItem(id);
        existing.setItemCode(updated.getItemCode());
        existing.setItemName(updated.getItemName());
        existing.setCategory(updated.getCategory());
        existing.setUnit(updated.getUnit());
        existing.setReorderLevel(updated.getReorderLevel());
        existing.setActive(updated.getActive());
        return itemRepo.save(existing);
    }
    public void deleteItem(Long id) {
        if (receiptRepo.existsByItemItemId(id) || issueRepo.existsByItemItemId(id) || transferRepo.existsByItemItemId(id)) {
            throw new IllegalStateException("Cannot delete item with existing stock movements. Deactivate it instead.");
        }
        itemRepo.deleteById(id);
    }

    // Warehouses CRUD
    public List<Warehouse> getAllWarehouses() { return whRepo.findAll(); }
    public Warehouse getWarehouse(Long id) { return whRepo.findById(id).orElseThrow(() -> new IllegalArgumentException("Warehouse not found")); }
    public Warehouse saveWarehouse(Warehouse wh) { return whRepo.save(wh); }
    public Warehouse updateWarehouse(Long id, Warehouse updated) {
        Warehouse existing = getWarehouse(id);
        existing.setWarehouseCode(updated.getWarehouseCode());
        existing.setWarehouseName(updated.getWarehouseName());
        existing.setAddress(updated.getAddress());
        existing.setCity(updated.getCity());
        existing.setContactPerson(updated.getContactPerson());
        existing.setActive(updated.getActive());
        return whRepo.save(existing);
    }
    public void deleteWarehouse(Long id) {
        if (receiptRepo.existsByWarehouseWarehouseId(id) || issueRepo.existsByWarehouseWarehouseId(id)
                || transferRepo.existsByFromWarehouseWarehouseIdOrToWarehouseWarehouseId(id, id)) {
            throw new IllegalStateException("Cannot delete warehouse with existing stock movements. Deactivate it instead.");
        }
        whRepo.deleteById(id);
    }

    // Stock Receipts CRUD (with reversal check on edit/delete)
    public List<StockReceipt> getAllReceipts() { return receiptRepo.findAll(); }
    public StockReceipt getReceipt(Long id) { return receiptRepo.findById(id).orElseThrow(() -> new IllegalArgumentException("Receipt not found")); }

    @Transactional
    public StockReceipt createReceipt(StockReceipt r) {
        r.setItem(getItem(r.getItem().getItemId()));
        r.setWarehouse(getWarehouse(r.getWarehouse().getWarehouseId()));
        return receiptRepo.save(r);
    }

    @Transactional
    public StockReceipt updateReceipt(Long id, StockReceipt updated) {
        StockReceipt existing = getReceipt(id);
        BigDecimal currentStock = getAvailableStock(existing.getItem().getItemId(), existing.getWarehouse().getWarehouseId());
        BigDecimal stockAfterReversal = currentStock.subtract(existing.getQuantity());
        if (existing.getItem().getItemId().equals(updated.getItem().getItemId())
                && existing.getWarehouse().getWarehouseId().equals(updated.getWarehouse().getWarehouseId())) {
            if (stockAfterReversal.add(updated.getQuantity()).compareTo(BigDecimal.ZERO) < 0) {
                throw new IllegalStateException("Edit rejected: resulting stock would be negative.");
            }
        } else if (stockAfterReversal.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalStateException("Edit rejected: reversing original receipt causes negative stock.");
        }
        existing.setReceiptNumber(updated.getReceiptNumber());
        existing.setItem(getItem(updated.getItem().getItemId()));
        existing.setWarehouse(getWarehouse(updated.getWarehouse().getWarehouseId()));
        existing.setReceiptDate(updated.getReceiptDate());
        existing.setQuantity(updated.getQuantity());
        existing.setReferenceNumber(updated.getReferenceNumber());
        existing.setRemarks(updated.getRemarks());
        return receiptRepo.save(existing);
    }

    @Transactional
    public void deleteReceipt(Long id) {
        StockReceipt existing = getReceipt(id);
        BigDecimal currentStock = getAvailableStock(existing.getItem().getItemId(), existing.getWarehouse().getWarehouseId());
        if (currentStock.subtract(existing.getQuantity()).compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalStateException("Delete rejected: stock has already been issued/transferred.");
        }
        receiptRepo.delete(existing);
    }

    // Stock Issues CRUD
    public List<StockIssue> getAllIssues() { return issueRepo.findAll(); }
    public StockIssue getIssue(Long id) { return issueRepo.findById(id).orElseThrow(() -> new IllegalArgumentException("Issue not found")); }

    @Transactional
    public StockIssue createIssue(StockIssue issue) {
        Item item = getItem(issue.getItem().getItemId());
        Warehouse wh = getWarehouse(issue.getWarehouse().getWarehouseId());
        BigDecimal available = getAvailableStock(item.getItemId(), wh.getWarehouseId());
        if (issue.getQuantity().compareTo(available) > 0) {
            throw new IllegalStateException("Insufficient stock. Available: " + available + ", Requested: " + issue.getQuantity());
        }
        issue.setItem(item);
        issue.setWarehouse(wh);
        return issueRepo.save(issue);
    }

    @Transactional
    public StockIssue updateIssue(Long id, StockIssue updated) {
        StockIssue existing = getIssue(id);
        Item newItem = getItem(updated.getItem().getItemId());
        Warehouse newWh = getWarehouse(updated.getWarehouse().getWarehouseId());
        BigDecimal available = getAvailableStock(newItem.getItemId(), newWh.getWarehouseId());
        if (existing.getItem().getItemId().equals(newItem.getItemId())
                && existing.getWarehouse().getWarehouseId().equals(newWh.getWarehouseId())) {
            available = available.add(existing.getQuantity()); // reverse original issue
        }
        if (updated.getQuantity().compareTo(available) > 0) {
            throw new IllegalStateException("Insufficient stock for updated issue. Available: " + available);
        }
        existing.setIssueNumber(updated.getIssueNumber());
        existing.setItem(newItem);
        existing.setWarehouse(newWh);
        existing.setIssueDate(updated.getIssueDate());
        existing.setQuantity(updated.getQuantity());
        existing.setIssuedTo(updated.getIssuedTo());
        existing.setPurpose(updated.getPurpose());
        return issueRepo.save(existing);
    }

    @Transactional
    public void deleteIssue(Long id) {
        issueRepo.delete(getIssue(id));
    }

    // Stock Transfers CRUD
    public List<StockTransfer> getAllTransfers() { return transferRepo.findAll(); }
    public StockTransfer getTransfer(Long id) { return transferRepo.findById(id).orElseThrow(() -> new IllegalArgumentException("Transfer not found")); }

    @Transactional
    public StockTransfer createTransfer(StockTransfer t) {
        Item item = getItem(t.getItem().getItemId());
        Warehouse fromWh = getWarehouse(t.getFromWarehouse().getWarehouseId());
        Warehouse toWh = getWarehouse(t.getToWarehouse().getWarehouseId());
        if (fromWh.getWarehouseId().equals(toWh.getWarehouseId())) {
            throw new IllegalStateException("Source and destination warehouses must be different.");
        }
        if ("COMPLETED".equalsIgnoreCase(t.getStatus())) {
            BigDecimal available = getAvailableStock(item.getItemId(), fromWh.getWarehouseId());
            if (t.getQuantity().compareTo(available) > 0) {
                throw new IllegalStateException("Insufficient stock in source warehouse. Available: " + available);
            }
        }
        t.setItem(item);
        t.setFromWarehouse(fromWh);
        t.setToWarehouse(toWh);
        return transferRepo.save(t);
    }

    @Transactional
    public StockTransfer updateTransfer(Long id, StockTransfer updated) {
        StockTransfer existing = getTransfer(id);
        Item newItem = getItem(updated.getItem().getItemId());
        Warehouse newFrom = getWarehouse(updated.getFromWarehouse().getWarehouseId());
        Warehouse newTo = getWarehouse(updated.getToWarehouse().getWarehouseId());
        if (newFrom.getWarehouseId().equals(newTo.getWarehouseId())) {
            throw new IllegalStateException("Source and destination warehouses must be different.");
        }
        // Check destination warehouse if reversing an existing COMPLETED transfer causes negative stock
        if ("COMPLETED".equalsIgnoreCase(existing.getStatus())) {
            BigDecimal destStock = getAvailableStock(existing.getItem().getItemId(), existing.getToWarehouse().getWarehouseId())
                    .subtract(existing.getQuantity());
            if (destStock.compareTo(BigDecimal.ZERO) < 0) {
                throw new IllegalStateException("Cannot modify completed transfer: destination stock already consumed.");
            }
        }
        if ("COMPLETED".equalsIgnoreCase(updated.getStatus())) {
            BigDecimal srcAvailable = getAvailableStock(newItem.getItemId(), newFrom.getWarehouseId());
            if ("COMPLETED".equalsIgnoreCase(existing.getStatus())
                    && existing.getItem().getItemId().equals(newItem.getItemId())
                    && existing.getFromWarehouse().getWarehouseId().equals(newFrom.getWarehouseId())) {
                srcAvailable = srcAvailable.add(existing.getQuantity());
            }
            if (updated.getQuantity().compareTo(srcAvailable) > 0) {
                throw new IllegalStateException("Insufficient stock in source warehouse. Available: " + srcAvailable);
            }
        }
        existing.setTransferNumber(updated.getTransferNumber());
        existing.setItem(newItem);
        existing.setFromWarehouse(newFrom);
        existing.setToWarehouse(newTo);
        existing.setTransferDate(updated.getTransferDate());
        existing.setQuantity(updated.getQuantity());
        existing.setStatus(updated.getStatus().toUpperCase());
        return transferRepo.save(existing);
    }

    @Transactional
    public void deleteTransfer(Long id) {
        StockTransfer existing = getTransfer(id);
        if ("COMPLETED".equalsIgnoreCase(existing.getStatus())) {
            BigDecimal destStock = getAvailableStock(existing.getItem().getItemId(), existing.getToWarehouse().getWarehouseId());
            if (destStock.subtract(existing.getQuantity()).compareTo(BigDecimal.ZERO) < 0) {
                throw new IllegalStateException("Delete rejected: destination stock already consumed.");
            }
        }
        transferRepo.delete(existing);
    }
}
