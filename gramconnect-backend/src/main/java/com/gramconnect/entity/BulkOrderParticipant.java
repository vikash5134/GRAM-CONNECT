package com.gramconnect.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Document(collection = "bulk_order_participants")
@CompoundIndex(name = "campaign_user_unique", def = "{'campaignId': 1, 'userId': 1}", unique = true)
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class BulkOrderParticipant {

    @Id
    private String id;

    /** Reference to BulkOrderCampaign._id */
    @Indexed
    private String campaignId;

    /** Reference to User._id */
    private String userId;

    private BigDecimal quantity;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    // Transient references
    private transient BulkOrderCampaign campaign;
    private transient User user;
}
