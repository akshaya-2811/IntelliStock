package com.intellistock.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name="sales")
public class Sale {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional=false) private Product product;
    private int quantity;
    @Column(precision=12, scale=2) private BigDecimal totalAmount;
    private LocalDateTime soldAt;

    @PrePersist void onCreate(){ if(soldAt==null) soldAt=LocalDateTime.now(); }
    public Sale() {}
    public Sale(Product product,int quantity,BigDecimal totalAmount){this.product=product;this.quantity=quantity;this.totalAmount=totalAmount;}
    public Long getId(){return id;} public Product getProduct(){return product;}
    public void setProduct(Product product){this.product=product;}
    public int getQuantity(){return quantity;} public void setQuantity(int quantity){this.quantity=quantity;}
    public BigDecimal getTotalAmount(){return totalAmount;} public void setTotalAmount(BigDecimal totalAmount){this.totalAmount=totalAmount;}
    public LocalDateTime getSoldAt(){return soldAt;}
}
