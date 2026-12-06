package com.inventory.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
@Table(name = "warehouses")
public class Warehouse {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long warehouseId;

    @NotBlank @Column(unique = true, nullable = false)
    private String warehouseCode;

    @NotBlank @Column(nullable = false)
    private String warehouseName;

    @NotBlank @Column(nullable = false)
    private String address;

    @NotBlank @Column(nullable = false)
    private String city;

    @NotBlank @Column(nullable = false)
    private String contactPerson;

    @Column(nullable = false)
    private Boolean active = true;

    public Long getWarehouseId() { return warehouseId; }
    public void setWarehouseId(Long warehouseId) { this.warehouseId = warehouseId; }
    public String getWarehouseCode() { return warehouseCode; }
    public void setWarehouseCode(String warehouseCode) { this.warehouseCode = warehouseCode; }
    public String getWarehouseName() { return warehouseName; }
    public void setWarehouseName(String warehouseName) { this.warehouseName = warehouseName; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getContactPerson() { return contactPerson; }
    public void setContactPerson(String contactPerson) { this.contactPerson = contactPerson; }
    public Boolean getActive() { return active; }
    public void setActive(Boolean active) { this.active = active; }
}
