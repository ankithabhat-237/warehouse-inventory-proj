package com.inventory.repository;
import com.inventory.model.StockIssue;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
public interface StockIssueRepository extends JpaRepository<StockIssue, Long> {
    @Query("SELECT COALESCE(SUM(i.quantity), 0) FROM StockIssue i WHERE i.item.itemId = :itemId AND i.warehouse.warehouseId = :whId")
    BigDecimal sumQuantity(@Param("itemId") Long itemId, @Param("whId") Long whId);
    boolean existsByItemItemId(Long itemId);
    boolean existsByWarehouseWarehouseId(Long warehouseId);
}
