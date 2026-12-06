package com.inventory.repository;
import com.inventory.model.StockReceipt;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
public interface StockReceiptRepository extends JpaRepository<StockReceipt, Long> {
    @Query("SELECT COALESCE(SUM(r.quantity), 0) FROM StockReceipt r WHERE r.item.itemId = :itemId AND r.warehouse.warehouseId = :whId")
    BigDecimal sumQuantity(@Param("itemId") Long itemId, @Param("whId") Long whId);
    boolean existsByItemItemId(Long itemId);
    boolean existsByWarehouseWarehouseId(Long warehouseId);
}
