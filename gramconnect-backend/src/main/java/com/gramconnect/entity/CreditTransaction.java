package com.gramconnect.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Document(collection = "credit_transactions")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CreditTransaction {

    @Id
    private String id;

    /** Reference to CreditAccount._id */
    @Indexed
    private String creditAccountId;

    private Type type;
    private BigDecimal amount;
    private String description;
    private BigDecimal balanceAfter;

    /** Reference to User._id */
    private String createdById;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    // Transient references
    private transient CreditAccount creditAccount;
    private transient User createdBy;

    public enum Type { CREDIT, REPAYMENT, ADJUSTMENT }
}
