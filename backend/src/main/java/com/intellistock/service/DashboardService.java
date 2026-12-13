package com.intellistock.service;

import com.intellistock.repository.*;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;

@Service
public class DashboardService {
    private final ProductRepository products; private final SaleRepository sales;
    public DashboardService(ProductRepository products,SaleRepository sales){this.products=products;this.sales=sales;}
    public Map<String,Object> summary(){
        var all=products.findAll();
        BigDecimal value=all.stream().map(p->p.getUnitPrice().multiply(BigDecimal.valueOf(p.getQuantity())))
                .reduce(BigDecimal.ZERO,BigDecimal::add);
        BigDecimal revenue=sales.findBySoldAtAfter(LocalDateTime.now().minusDays(30)).stream()
                .map(s->s.getTotalAmount()).reduce(BigDecimal.ZERO,BigDecimal::add);
        int units=all.stream().mapToInt(p->p.getQuantity()).sum();
        long low=all.stream().filter(p->p.getQuantity()<=p.getReorderLevel()).count();
        return Map.of("totalProducts",all.size(),"totalUnits",units,"inventoryValue",value,
                "lowStockCount",low,"revenueLast30Days",revenue,"lowStockProducts",
                all.stream().filter(p->p.getQuantity()<=p.getReorderLevel()).toList());
    }
}
