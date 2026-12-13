package com.gramconnect.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Document(collection = "delivery_partner_profiles")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class DeliveryPartnerProfile {

    @Id
    private String id;

    /** Reference to User._id */
    @Indexed(unique = true)
    private String userId;

    private String vehicleType;
    private String vehicleNumber;
    private String licenseNumber;

    @Builder.Default
    private Boolean isAvailable = true;

    private BigDecimal currentLatitude;
    private BigDecimal currentLongitude;

    @Builder.Default
    private Integer totalDeliveries = 0;

    @Builder.Default
    private BigDecimal totalEarnings = BigDecimal.ZERO;

    @Builder.Default
    private BigDecimal rating = BigDecimal.ZERO;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    // Convenience transient reference
    private transient User user;
}
