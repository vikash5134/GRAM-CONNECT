package com.gramconnect.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Document(collection = "villages")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Village {

    @Id
    private String id;

    private String name;
    private String district;

    @Builder.Default
    private String state = "Tamil Nadu";

    private String pincode;
    private BigDecimal latitude;
    private BigDecimal longitude;

    @Builder.Default
    private Boolean isActive = true;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();
}
