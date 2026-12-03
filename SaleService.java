package com.intellistock.service;

import com.intellistock.dto.SaleRequest;
import com.intellistock.model.*;
import com.intellistock.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;

@Service
public class SaleService {
    private final SaleRepository sales; private final ProductRepository products;
    public SaleService(SaleRepository sales,ProductRepository products){this.sales=sales;this.products=products;}
    public List<Sale> all(){return sales.findAllByOrderBySoldAtDesc();}
    @Transactional public Sale create(SaleRequest request){
        Product p=products.findById(request.productId()).orElseThrow(()->new IllegalArgumentException("Product not found"));
        if(p.getQuantity()<request.quantity()) throw new IllegalArgumentException("Insufficient stock");
        p.setQuantity(p.getQuantity()-request.quantity());
        products.save(p);
        BigDecimal total=p.getUnitPrice().multiply(BigDecimal.valueOf(request.quantity()));
        return sales.save(new Sale(p,request.quantity(),total));
    }
}
