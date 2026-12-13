package com.intellistock.repository;
import com.intellistock.model.Sale;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;
public interface SaleRepository extends JpaRepository<Sale,Long> {
    List<Sale> findByProductIdAndSoldAtAfterOrderBySoldAtAsc(Long productId, LocalDateTime after);
    List<Sale> findAllByOrderBySoldAtDesc();
    List<Sale> findBySoldAtAfter(LocalDateTime after);
}
