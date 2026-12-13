package com.gramconnect.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "inventory_transactions")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class InventoryTransaction {

    @Id
    private String id;

    /** Reference to Product._id */
    @Indexed
    private String productId;

    private Type type;
    private Integer quantity;
    private Integer stockBefore;
    private Integer stockAfter;

    /** Generic reference (order id, etc.) */
    private String referenceId;
    private String referenceType;
    private String notes;

    /** Reference to User._id */
    private String createdById;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    // Transient references
    private transient Product product;
    private transient User createdBy;

    public enum Type { STOCK_IN, STOCK_OUT, ADJUSTMENT, ORDER_RESERVE, ORDER_CANCEL }
}
