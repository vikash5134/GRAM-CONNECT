package com.gramconnect.entity;

import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "orders")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Order {

    @Id
    private String id;

    @Indexed(unique = true)
    private String orderNumber;

    /** Reference to User._id */
    @Indexed
    private String customerId;

    /** Reference to VendorProfile._id */
    @Indexed
    private String vendorId;

    /** Reference to Address._id (nullable) */
    private String deliveryAddressId;

    private DeliveryType deliveryType;

    @Builder.Default
    private Status status = Status.PENDING;

    private PaymentMethod paymentMethod;

    @Builder.Default
    private PaymentStatus paymentStatus = PaymentStatus.PENDING;

    private BigDecimal subtotal;

    @Builder.Default
    private BigDecimal deliveryCharge = BigDecimal.ZERO;

    @Builder.Default
    private BigDecimal discount = BigDecimal.ZERO;

    private BigDecimal total;
    private String notes;
    private String cancelReason;
    private LocalDateTime estimatedDeliveryTime;
    private LocalDateTime deliveredAt;

    /** Embedded items — avoids a separate collection */
    @Builder.Default
    private List<OrderItem> items = new ArrayList<>();

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    // Transient denormalized references
    private transient User customer;
    private transient VendorProfile vendor;
    private transient Address deliveryAddress;

    public enum DeliveryType { PICKUP, DELIVERY }
    public enum Status { PENDING, ACCEPTED, PREPARING, READY_FOR_PICKUP, OUT_FOR_DELIVERY, DELIVERED, CANCELLED, REJECTED }
    public enum PaymentMethod { CASH_ON_DELIVERY, RAZORPAY }
    public enum PaymentStatus { INITIATED, PENDING, SUCCESS, FAILED, REFUNDED }
}
