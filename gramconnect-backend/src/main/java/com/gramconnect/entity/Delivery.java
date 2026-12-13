package com.gramconnect.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Document(collection = "deliveries")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Delivery {

    @Id
    private String id;

    /** Reference to Order._id */
    @Indexed(unique = true)
    private String orderId;

    /** Reference to DeliveryPartnerProfile._id */
    private String deliveryPartnerId;

    @Builder.Default
    private Status status = Status.AVAILABLE;

    private String pickupAddress;
    private String dropAddress;
    private BigDecimal estimatedDistance;
    private Integer estimatedTime;

    @Builder.Default
    private BigDecimal earnings = new BigDecimal("30");

    private String verificationCode;
    private LocalDateTime assignedAt;
    private LocalDateTime pickedUpAt;
    private LocalDateTime deliveredAt;
    private String failedReason;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    // Transient references
    private transient Order order;
    private transient DeliveryPartnerProfile deliveryPartner;

    public enum Status { AVAILABLE, ASSIGNED, PICKED_UP, DELIVERED, FAILED }
}
