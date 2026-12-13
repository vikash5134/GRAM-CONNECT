package com.gramconnect.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "notifications")
@CompoundIndex(name = "user_unread", def = "{'userId': 1, 'isRead': 1}")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Notification {

    @Id
    private String id;

    /** Reference to User._id */
    @Indexed
    private String userId;

    private String title;
    private String message;
    private Type type;

    @Builder.Default
    private Boolean isRead = false;

    /** Generic reference id (order id, product id, etc.) */
    private String referenceId;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    // Transient reference
    private transient User user;

    public enum Type { ORDER, DELIVERY, CREDIT, BULK_ORDER, STOCK, SYSTEM }
}
