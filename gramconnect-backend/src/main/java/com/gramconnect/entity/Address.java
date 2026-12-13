package com.gramconnect.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Document(collection = "addresses")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Address {

    @Id
    private String id;

    /** Reference to User._id */
    @Indexed
    private String userId;

    @Builder.Default
    private String label = "Home";

    private String doorNo;
    private String street;
    private String villageName;
    private String district;

    @Builder.Default
    private String state = "Tamil Nadu";

    private String pincode;
    private BigDecimal latitude;
    private BigDecimal longitude;

    @Builder.Default
    private Boolean isDefault = false;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    // Transient convenience
    private transient User user;
}
