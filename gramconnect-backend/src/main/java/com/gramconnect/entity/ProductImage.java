package com.gramconnect.entity;

import lombok.*;

import java.time.LocalDateTime;

/**
 * Embedded inside Product — not a top-level collection.
 */
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ProductImage {

    private String id;
    private String imageUrl;

    @Builder.Default
    private Integer displayOrder = 0;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
