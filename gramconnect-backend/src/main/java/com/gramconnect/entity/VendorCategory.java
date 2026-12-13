package com.gramconnect.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "vendor_categories")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class VendorCategory {

    @Id
    private String id;

    private String name;
    private String description;
    private String iconUrl;

    @Builder.Default
    private Boolean isActive = true;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
