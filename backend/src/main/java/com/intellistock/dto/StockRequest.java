package com.intellistock.dto;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
public record StockRequest(@Min(1) int quantity, @NotBlank String type) {}
