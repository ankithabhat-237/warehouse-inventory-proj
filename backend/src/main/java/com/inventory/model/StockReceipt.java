package com.inventory.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "stock_receipts")
public class StockReceipt {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long receiptId;

    @NotBlank @Column(unique = true, nullable = false)
    private String receiptNumber;

    @ManyToOne(optional = false) @JoinColumn(name = "item_id", nullable = false)
    private Item item;

    @ManyToOne(optional = false) @JoinColumn(name = "warehouse_id", nullable = false)
    private Warehouse warehouse;

    @NotNull @Column(nullable = false)
    private LocalDate receiptDate;

    @NotNull @DecimalMin("0.01") @Column(nullable = false)
    private BigDecimal quantity;

    private String referenceNumber;
    private String remarks;

    public Long getReceiptId() { return receiptId; }
    public void setReceiptId(Long receiptId) { this.receiptId = receiptId; }
    public String getReceiptNumber() { return receiptNumber; }
    public void setReceiptNumber(String receiptNumber) { this.receiptNumber = receiptNumber; }
    public Item getItem() { return item; }
    public void setItem(Item item) { this.item = item; }
    public Warehouse getWarehouse() { return warehouse; }
    public void setWarehouse(Warehouse warehouse) { this.warehouse = warehouse; }
    public LocalDate getReceiptDate() { return receiptDate; }
    public void setReceiptDate(LocalDate receiptDate) { this.receiptDate = receiptDate; }
    public BigDecimal getQuantity() { return quantity; }
    public void setQuantity(BigDecimal quantity) { this.quantity = quantity; }
    public String getReferenceNumber() { return referenceNumber; }
    public void setReferenceNumber(String referenceNumber) { this.referenceNumber = referenceNumber; }
    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
}
