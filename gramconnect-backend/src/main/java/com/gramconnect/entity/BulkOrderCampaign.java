package com.gramconnect.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Document(collection = "bulk_order_campaigns")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class BulkOrderCampaign {

    @Id
    private String id;

    /** Reference to User._id */
    private String creatorId;

    /** Reference to VendorProfile._id */
    @Indexed
    private String vendorId;

    /** Reference to Product._id */
    private String productId;

    private BigDecimal targetQuantity;

    @Builder.Default
    private BigDecimal currentQuantity = BigDecimal.ZERO;

    @Builder.Default
    private BigDecimal minQuantityThreshold = BigDecimal.ONE;

    private BigDecimal pricePerUnit;
    private BigDecimal discountedPricePerUnit;

    @Indexed
    private String villageName;

    private LocalDateTime deadline;

    @Indexed
    @Builder.Default
    private Status status = Status.ACTIVE;

    @Builder.Default
    private Integer participantCount = 0;

    @Builder.Default
    private Boolean isVendorAccepted = false;

    private String description;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    // Transient references
    private transient User creator;
    private transient VendorProfile vendor;
    private transient Product product;

    public enum Status { ACTIVE, COMPLETED, CANCELLED, EXPIRED }
}
