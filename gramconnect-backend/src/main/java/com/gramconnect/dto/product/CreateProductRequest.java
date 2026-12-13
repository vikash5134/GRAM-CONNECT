package com.gramconnect.dto.product;

import com.gramconnect.entity.Product;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class CreateProductRequest {
    @NotBlank @Size(min = 2, max = 200)
    private String name;

    private String description;

    @NotBlank
    private String categoryId;

    @NotNull
    private Product.Unit unit;

    @NotNull @DecimalMin("0.01")
    private BigDecimal price;

    @DecimalMin("0.01")
    private BigDecimal discountPrice;

    @NotNull @Min(0)
    private Integer stockQuantity;

    @Min(1)
    private Integer minOrderQuantity = 1;

    @Min(1)
    private Integer maxOrderQuantity;

    @Min(1)
    private Integer lowStockThreshold = 5;

    private LocalDate expiryDate;
    private String[] tags;
    private List<String> imageUrls;
}
