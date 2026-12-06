package com.inventory.repository;
import com.inventory.model.StockTransfer;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
public interface StockTransferRepository extends JpaRepository<StockTransfer, Long> {
    @Query("SELECT COALESCE(SUM(t.quantity), 0) FROM StockTransfer t WHERE t.item.itemId = :itemId AND t.toWarehouse.warehouseId = :whId AND t.status = 'COMPLETED'")
    BigDecimal sumIncomingCompleted(@Param("itemId") Long itemId, @Param("whId") Long whId);
    @Query("SELECT COALESCE(SUM(t.quantity), 0) FROM StockTransfer t WHERE t.item.itemId = :itemId AND t.fromWarehouse.warehouseId = :whId AND t.status = 'COMPLETED'")
    BigDecimal sumOutgoingCompleted(@Param("itemId") Long itemId, @Param("whId") Long whId);
    boolean existsByItemItemId(Long itemId);
    boolean existsByFromWarehouseWarehouseIdOrToWarehouseWarehouseId(Long fromId, Long toId);
}
