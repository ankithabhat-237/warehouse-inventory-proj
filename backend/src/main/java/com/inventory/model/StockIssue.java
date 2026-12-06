package com.inventory.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "stock_issues")
public class StockIssue {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long issueId;

    @NotBlank @Column(unique = true, nullable = false)
    private String issueNumber;

    @ManyToOne(optional = false) @JoinColumn(name = "item_id", nullable = false)
    private Item item;

    @ManyToOne(optional = false) @JoinColumn(name = "warehouse_id", nullable = false)
    private Warehouse warehouse;

    @NotNull @Column(nullable = false)
    private LocalDate issueDate;

    @NotNull @DecimalMin("0.01") @Column(nullable = false)
    private BigDecimal quantity;

    @NotBlank @Column(nullable = false)
    private String issuedTo;

    private String purpose;

    public Long getIssueId() { return issueId; }
    public void setIssueId(Long issueId) { this.issueId = issueId; }
    public String getIssueNumber() { return issueNumber; }
    public void setIssueNumber(String issueNumber) { this.issueNumber = issueNumber; }
    public Item getItem() { return item; }
    public void setItem(Item item) { this.item = item; }
    public Warehouse getWarehouse() { return warehouse; }
    public void setWarehouse(Warehouse warehouse) { this.warehouse = warehouse; }
    public LocalDate getIssueDate() { return issueDate; }
    public void setIssueDate(LocalDate issueDate) { this.issueDate = issueDate; }
    public BigDecimal getQuantity() { return quantity; }
    public void setQuantity(BigDecimal quantity) { this.quantity = quantity; }
    public String getIssuedTo() { return issuedTo; }
    public void setIssuedTo(String issuedTo) { this.issuedTo = issuedTo; }
    public String getPurpose() { return purpose; }
    public void setPurpose(String purpose) { this.purpose = purpose; }
}
