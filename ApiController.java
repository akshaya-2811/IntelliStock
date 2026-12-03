package com.intellistock.controller;

import com.intellistock.dto.*;
import com.intellistock.model.Product;
import com.intellistock.service.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api")
public class ApiController {
    private final ProductService products; private final SaleService sales;
    private final DashboardService dashboard; private final ForecastService forecast;
    public ApiController(ProductService p,SaleService s,DashboardService d,ForecastService f){
        products=p;sales=s;dashboard=d;forecast=f;
    }
    @GetMapping("/health") public Map health(){return Map.of("status","UP","application","IntelliStock API");}
    @GetMapping("/products") public List<Product> products(@RequestParam(required=false) String q){return products.findAll(q);}
    @PostMapping("/products") @ResponseStatus(HttpStatus.CREATED)
    public Product create(@Valid @RequestBody Product p){return products.create(p);}
    @PutMapping("/products/{id}") public Product update(@PathVariable Long id,@Valid @RequestBody Product p){return products.update(id,p);}
    @DeleteMapping("/products/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void delete(@PathVariable Long id){products.delete(id);}
    @PostMapping("/products/{id}/stock") public Product stock(@PathVariable Long id,@Valid @RequestBody StockRequest r){return products.adjustStock(id,r.quantity(),r.type());}
    @GetMapping("/sales") public List sales(){return sales.all();}
    @PostMapping("/sales") @ResponseStatus(HttpStatus.CREATED) public Object createSale(@Valid @RequestBody SaleRequest r){return sales.create(r);}
    @GetMapping("/dashboard") public Map dashboard(){return dashboard.summary();}
    @GetMapping("/forecast/{productId}") public Map forecast(@PathVariable Long productId,@RequestParam(defaultValue="7") int days){return forecast.forecast(productId,days);}
    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST) public Map badRequest(IllegalArgumentException ex){return Map.of("error",ex.getMessage());}
}
