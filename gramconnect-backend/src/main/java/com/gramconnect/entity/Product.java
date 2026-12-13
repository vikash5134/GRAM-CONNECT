package com.gramconnect.entity;

import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "products")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Product {

    @Id
    private String id;

    /** Reference to VendorProfile._id */
    @Indexed
    private String vendorId;

    /** Reference to ProductCategory._id */
    private String categoryId;

    private String name;
    private String description;

    private Unit unit;
    private BigDecimal price;
    private BigDecimal discountPrice;

    @Builder.Default
    private Integer stockQuantity = 0;

    @Builder.Default
    private Integer minOrderQuantity = 1;

    private Integer maxOrderQuantity;

    @Builder.Default
    private Integer lowStockThreshold = 5;

    private LocalDate expiryDate;

    @Builder.Default
    private Boolean isActive = true;

    @Builder.Default
    private Boolean isAvailable = true;

    @Builder.Default
    private BigDecimal totalRating = BigDecimal.ZERO;

    @Builder.Default
    private Integer reviewCount = 0;

    @Builder.Default
    private Integer displayOrder = 999;

    @Builder.Default
    private String[] tags = new String[0];

    /** Embedded images — no separate collection */
    @Builder.Default
    private List<ProductImage> images = new ArrayList<>();

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    // Transient denormalized fields for service convenience
    private transient VendorProfile vendor;
    private transient ProductCategory category;

    public enum Unit {
        KG, GRAM, LITRE, PIECE, PACKET, DOZEN
    }
}
