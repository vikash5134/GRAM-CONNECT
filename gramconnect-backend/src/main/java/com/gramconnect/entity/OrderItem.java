package com.gramconnect.entity;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Embedded inside Order — not a separate collection.
 */
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class OrderItem {

    private String id;

    /** Reference to Product._id */
    private String productId;

    private String productName;
    private String unit;
    private Integer quantity;
    private BigDecimal priceAtOrder;
    private BigDecimal discountPriceAtOrder;
    private BigDecimal subtotal;
    private String imageUrl;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    // Transient reference
    private transient Product product;
}
