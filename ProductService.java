package com.intellistock.service;

import com.intellistock.model.Product;
import com.intellistock.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class ProductService {
    private final ProductRepository repo;
    public ProductService(ProductRepository repo){this.repo=repo;}
    public List<Product> findAll(String q){
        if(q==null || q.isBlank()) return repo.findAll();
        return repo.findByNameContainingIgnoreCaseOrSkuContainingIgnoreCase(q,q);
    }
    public Product find(Long id){return repo.findById(id).orElseThrow(()->new IllegalArgumentException("Product not found"));}
    public Product create(Product p){
        if(repo.findBySku(p.getSku()).isPresent()) throw new IllegalArgumentException("SKU already exists");
        return repo.save(p);
    }
    public Product update(Long id,Product input){
        Product p=find(id);
        repo.findBySku(input.getSku()).filter(existing->!existing.getId().equals(id))
            .ifPresent(existing->{throw new IllegalArgumentException("SKU already exists");});
        p.setName(input.getName());p.setSku(input.getSku());p.setCategory(input.getCategory());
        p.setQuantity(input.getQuantity());p.setReorderLevel(input.getReorderLevel());p.setUnitPrice(input.getUnitPrice());
        return repo.save(p);
    }
    public void delete(Long id){repo.delete(find(id));}
    @Transactional public Product adjustStock(Long id,int amount,String type){
        Product p=find(id);
        if("IN".equalsIgnoreCase(type)) p.setQuantity(p.getQuantity()+amount);
        else if("OUT".equalsIgnoreCase(type)){
            if(p.getQuantity()<amount) throw new IllegalArgumentException("Not enough stock");
            p.setQuantity(p.getQuantity()-amount);
        } else throw new IllegalArgumentException("Stock type must be IN or OUT");
        return repo.save(p);
    }
    public List<Product> lowStock(){return repo.findAll().stream().filter(p->p.getQuantity()<=p.getReorderLevel()).toList();}
}
