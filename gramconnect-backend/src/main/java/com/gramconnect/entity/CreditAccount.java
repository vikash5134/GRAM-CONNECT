package com.gramconnect.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Document(collection = "credit_accounts")
@CompoundIndex(name = "vendor_phone_unique", def = "{'vendorId': 1, 'customerPhone': 1}", unique = true)
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CreditAccount {

    @Id
    private String id;

    /** Reference to VendorProfile._id */
    @Indexed
    private String vendorId;

    /** Optional reference to User._id */
    private String customerUserId;

    private String customerName;
    private String customerPhone;
    private String villageName;

    @Builder.Default
    private BigDecimal outstandingBalance = BigDecimal.ZERO;

    @Builder.Default
    private BigDecimal totalCredited = BigDecimal.ZERO;

    @Builder.Default
    private BigDecimal totalRepaid = BigDecimal.ZERO;

    @Builder.Default
    private Boolean isActive = true;

    private LocalDateTime lastTransactionAt;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    // Transient references
    private transient VendorProfile vendor;
    private transient User customerUser;
}
