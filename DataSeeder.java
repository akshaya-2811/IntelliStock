package com.intellistock.config;

import com.intellistock.model.Product;
import com.intellistock.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import java.math.BigDecimal;

@Configuration
public class DataSeeder {
    @Bean CommandLineRunner seedProducts(ProductRepository repo){
        return args -> {
            if(repo.count()==0){
                repo.save(new Product("Wireless Mouse","ELEC-001","Electronics",42,10,new BigDecimal("599.00")));
                repo.save(new Product("Notebook A5","STAT-002","Stationery",8,15,new BigDecimal("75.00")));
                repo.save(new Product("USB-C Cable","ELEC-003","Electronics",65,12,new BigDecimal("249.00")));
                repo.save(new Product("Water Bottle","HOME-004","Home",18,8,new BigDecimal("399.00")));
            }
        };
    }
}
