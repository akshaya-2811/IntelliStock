package com.intellistock.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

@Entity
@Table(name = "products")
public class Product {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @NotBlank @Column(nullable = false)
    private String name;
    @NotBlank @Column(nullable = false)
    private String sku;
    private String category;
    @Min(0) private int quantity;
    @Min(0) private int reorderLevel;
    @NotNull @DecimalMin("0.0") @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal unitPrice;

    public Product() {}
    public Product(String name, String sku, String category, int quantity, int reorderLevel, BigDecimal unitPrice) {
        this.name=name; this.sku=sku; this.category=category; this.quantity=quantity;
        this.reorderLevel=reorderLevel; this.unitPrice=unitPrice;
    }
    public Long getId(){return id;} public void setId(Long id){this.id=id;}
    public String getName(){return name;} public void setName(String name){this.name=name;}
    public String getSku(){return sku;} public void setSku(String sku){this.sku=sku;}
    public String getCategory(){return category;} public void setCategory(String category){this.category=category;}
    public int getQuantity(){return quantity;} public void setQuantity(int quantity){this.quantity=quantity;}
    public int getReorderLevel(){return reorderLevel;} public void setReorderLevel(int reorderLevel){this.reorderLevel=reorderLevel;}
    public BigDecimal getUnitPrice(){return unitPrice;} public void setUnitPrice(BigDecimal unitPrice){this.unitPrice=unitPrice;}
}
