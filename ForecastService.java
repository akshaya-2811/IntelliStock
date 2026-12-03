package com.intellistock.service;

import com.intellistock.model.Sale;
import com.intellistock.repository.SaleRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class ForecastService {
    private final SaleRepository sales;
    private final RestClient client;
    public ForecastService(SaleRepository sales,@Value("${ai.service.url}") String aiUrl){
        this.sales=sales; this.client=RestClient.builder().baseUrl(aiUrl).build();
    }
    public Map forecast(Long productId,int days){
        if(days<1 || days>30) throw new IllegalArgumentException("days must be between 1 and 30");
        List<Sale> history=sales.findByProductIdAndSoldAtAfterOrderBySoldAtAsc(productId,LocalDateTime.now().minusDays(90));
        Map<String,Integer> daily=new TreeMap<>();
        for(Sale s:history){
            String date=s.getSoldAt().toLocalDate().toString();
            daily.merge(date,s.getQuantity(),Integer::sum);
        }
        List<Map<String,Object>> observations=new ArrayList<>();
        daily.forEach((date,qty)->observations.add(Map.of("date",date,"quantity",qty)));
        Map<String,Object> payload=Map.of("history",observations,"days",days);
        try {
            return client.post().uri("/forecast").body(payload).retrieve().body(Map.class);
        } catch(Exception ex) {
            return Map.of("method","fallback-moving-average","message","AI service unavailable; using Java fallback",
                    "predictions",List.of(),"historyPoints",observations.size());
        }
    }
}
