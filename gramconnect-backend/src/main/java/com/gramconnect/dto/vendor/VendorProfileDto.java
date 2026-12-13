package com.gramconnect.dto.vendor;

import com.gramconnect.entity.User;
import com.gramconnect.entity.VendorProfile;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class VendorProfileDto {
    private String id;
    private String userId;
    private String storeName;
    private String description;
    private String categoryId;
    private String categoryName;
    private String villageName;
    private String district;
    private String phone;
    private String profileImageUrl;
    private String coverImageUrl;
    private String openingTime;
    private String closingTime;
    private Integer deliveryRadius;
    private Boolean isVerified;
    private Boolean isActive;
    private BigDecimal rating;
    private Integer reviewCount;
    private Integer totalProducts;
    private LocalDateTime createdAt;

    public static VendorProfileDto from(VendorProfile v, User user) {
        return VendorProfileDto.builder()
                .id(v.getId())
                .userId(v.getUserId())
                .storeName(v.getStoreName())
                .description(v.getDescription())
                .categoryId(v.getCategoryId())
                .categoryName(null)
                .villageName(v.getVillageName())
                .district(v.getDistrict())
                .phone(v.getPhone() != null ? v.getPhone() : (user != null ? user.getPhone() : null))
                .profileImageUrl(v.getProfileImageUrl())
                .coverImageUrl(v.getCoverImageUrl())
                .openingTime(v.getOpeningTime())
                .closingTime(v.getClosingTime())
                .deliveryRadius(v.getDeliveryRadius())
                .isVerified(v.getIsVerified())
                .isActive(v.getIsActive())
                .rating(v.getTotalRating())
                .reviewCount(v.getReviewCount())
                .createdAt(v.getCreatedAt())
                .build();
    }
}
