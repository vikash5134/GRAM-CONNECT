package com.gramconnect.dto.product;

import com.gramconnect.entity.Product;
import com.gramconnect.entity.ProductCategory;
import com.gramconnect.entity.ProductImage;
import com.gramconnect.entity.VendorProfile;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ProductDto {
    private String id;
    private String vendorId;
    private String vendorName;
    private String vendorStoreName;
    private String villageName;
    private String categoryId;
    private String categoryName;
    private String name;
    private String description;
    private Product.Unit unit;
    private BigDecimal price;
    private BigDecimal discountPrice;
    private Integer stockQuantity;
    private Integer minOrderQuantity;
    private Integer maxOrderQuantity;
    private List<String> imageUrls;
    private Boolean isActive;
    private Boolean isAvailable;
    private Integer lowStockThreshold;
    private LocalDate expiryDate;
    private String[] tags;
    private BigDecimal rating;
    private Integer reviewCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static ProductDto from(Product p, VendorProfile vendor, ProductCategory category) {
        List<String> urls = p.getImages() != null
                ? p.getImages().stream().map(ProductImage::getImageUrl).collect(Collectors.toList())
                : Collections.emptyList();
        String vendorName = vendor != null
                ? (vendor.getUser() != null ? vendor.getUser().getName() : vendor.getStoreName())
                : null;
        return ProductDto.builder()
                .id(p.getId())
                .vendorId(p.getVendorId())
                .vendorName(vendorName)
                .vendorStoreName(vendor != null ? vendor.getStoreName() : null)
                .villageName(vendor != null ? vendor.getVillageName() : null)
                .categoryId(p.getCategoryId())
                .categoryName(category != null ? category.getName() : null)
                .name(p.getName())
                .description(p.getDescription())
                .unit(p.getUnit())
                .price(p.getPrice())
                .discountPrice(p.getDiscountPrice())
                .stockQuantity(p.getStockQuantity())
                .minOrderQuantity(p.getMinOrderQuantity())
                .maxOrderQuantity(p.getMaxOrderQuantity())
                .imageUrls(urls)
                .isActive(p.getIsActive())
                .isAvailable(p.getIsAvailable())
                .lowStockThreshold(p.getLowStockThreshold())
                .expiryDate(p.getExpiryDate())
                .tags(p.getTags())
                .rating(p.getTotalRating())
                .reviewCount(p.getReviewCount())
                .createdAt(p.getCreatedAt())
                .updatedAt(p.getUpdatedAt())
                .build();
    }
}
