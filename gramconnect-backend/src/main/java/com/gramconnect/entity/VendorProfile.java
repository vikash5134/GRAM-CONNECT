package com.gramconnect.entity;

import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Document(collection = "vendor_profiles")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class VendorProfile {

    @Id
    private String id;

    /** Reference to User._id */
    @Indexed(unique = true)
    private String userId;

    private String storeName;
    private String description;

    /** Reference to VendorCategory._id */
    private String categoryId;

    private String villageName;
    private String district;
    private String phone;
    private String profileImageUrl;
    private String coverImageUrl;

    @Builder.Default
    private String openingTime = "08:00";

    @Builder.Default
    private String closingTime = "21:00";

    @Builder.Default
    private Integer deliveryRadius = 5;

    @Builder.Default
    private Boolean isVerified = false;

    @Builder.Default
    private Boolean isActive = true;

    private String rejectionReason;

    @Builder.Default
    private BigDecimal totalRating = BigDecimal.ZERO;

    @Builder.Default
    private Integer reviewCount = 0;

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    // Convenience: denormalized user reference (populated on read)
    private transient User user;
}
