package com.gramconnect.service;

import com.gramconnect.dto.PageResponse;
import com.gramconnect.dto.product.ProductDto;
import com.gramconnect.dto.vendor.VendorProfileDto;
import com.gramconnect.entity.*;
import com.gramconnect.exception.ResourceNotFoundException;
import com.gramconnect.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MarketplaceService {

    private final ProductRepository productRepository;
    private final VendorProfileRepository vendorProfileRepository;
    private final VillageRepository villageRepository;
    private final ProductCategoryRepository productCategoryRepository;
    private final UserRepository userRepository;
    private final MongoTemplate mongoTemplate;

    public PageResponse<ProductDto> getProducts(String villageName, String categoryName,
                                                 String vendorIdStr, String search,
                                                 String sortBy, int page, int size) {
        Query q = new Query();
        List<Criteria> criteria = new ArrayList<>();
        criteria.add(Criteria.where("isActive").is(true));
        criteria.add(Criteria.where("isAvailable").is(true));

        if (vendorIdStr != null && !vendorIdStr.isBlank()) {
            criteria.add(Criteria.where("vendorId").is(vendorIdStr));
        }
        if (search != null && !search.isBlank()) {
            criteria.add(Criteria.where("name").regex(search, "i"));
        }
        if (categoryName != null && !categoryName.isBlank()) {
            Optional<ProductCategory> matchedCategory = productCategoryRepository.findByNameIgnoreCase(categoryName.trim());
            if (matchedCategory.isEmpty()) {
                return PageResponse.from(Page.empty(PageRequest.of(page, size)));
            }
            criteria.add(Criteria.where("categoryId").is(matchedCategory.get().getId()));
        }
        if (villageName != null && !villageName.isBlank()) {
            List<String> vendorIds = vendorProfileRepository.findByIsVerifiedTrueAndIsActiveTrue()
                    .stream().filter(v -> villageName.equalsIgnoreCase(v.getVillageName()))
                    .map(VendorProfile::getId).collect(Collectors.toList());
            criteria.add(Criteria.where("vendorId").in(vendorIds));
        }

        q.addCriteria(new Criteria().andOperator(criteria.toArray(new Criteria[0])));

        Sort sort = switch (sortBy != null ? sortBy : "") {
            case "price_asc"  -> Sort.by(Sort.Order.asc("price"), Sort.Order.asc("displayOrder"), Sort.Order.asc("name"));
            case "price_desc" -> Sort.by(Sort.Order.desc("price"), Sort.Order.asc("displayOrder"), Sort.Order.asc("name"));
            case "rating"     -> Sort.by(Sort.Order.desc("totalRating"), Sort.Order.asc("displayOrder"), Sort.Order.asc("name"));
            case "newest"     -> Sort.by(Sort.Order.desc("createdAt"), Sort.Order.asc("displayOrder"), Sort.Order.asc("name"));
            default           -> Sort.by(Sort.Order.asc("displayOrder"), Sort.Order.asc("name"));
        };

        long total = mongoTemplate.count(q, Product.class);
        q.with(sort).skip((long) page * size).limit(size);
        List<Product> products = mongoTemplate.find(q, Product.class);
        Page<Product> pg = new PageImpl<>(products, PageRequest.of(page, size, sort), total);
        return PageResponse.from(pg.map(p -> ProductDto.from(p, loadVendor(p.getVendorId()), loadCategory(p.getCategoryId()))));
    }

    public ProductDto getProduct(String id) {
        Product p = productRepository.findById(id)
                .filter(prod -> Boolean.TRUE.equals(prod.getIsActive()))
                .orElseThrow(() -> new ResourceNotFoundException("Product", id));
        return ProductDto.from(p, loadVendor(p.getVendorId()), loadCategory(p.getCategoryId()));
    }

    public PageResponse<VendorProfileDto> getVendors(String villageName, String categoryId,
                                                       String search, int page, int size) {
        Query q = new Query();
        List<Criteria> criteria = new ArrayList<>();
        criteria.add(Criteria.where("isVerified").is(true));
        criteria.add(Criteria.where("isActive").is(true));
        if (villageName != null && !villageName.isBlank())
            criteria.add(Criteria.where("villageName").is(villageName));
        if (categoryId != null && !categoryId.isBlank())
            criteria.add(Criteria.where("categoryId").is(categoryId));
        if (search != null && !search.isBlank())
            criteria.add(Criteria.where("storeName").regex(search, "i"));

        q.addCriteria(new Criteria().andOperator(criteria.toArray(new Criteria[0])));
        long total = mongoTemplate.count(q, VendorProfile.class);
        q.with(Sort.by("storeName").ascending()).skip((long) page * size).limit(size);
        List<VendorProfile> vendors = mongoTemplate.find(q, VendorProfile.class);
        Page<VendorProfile> pg = new PageImpl<>(vendors, PageRequest.of(page, size), total);
        return PageResponse.from(pg.map(v -> VendorProfileDto.from(v, loadUser(v.getUserId()))));
    }

    public VendorProfileDto getVendor(String id) {
        VendorProfile v = vendorProfileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor", id));
        return VendorProfileDto.from(v, loadUser(v.getUserId()));
    }

    public PageResponse<ProductDto> getVendorProducts(String vendorId, String search, int page, int size) {
        Query q = new Query(Criteria.where("vendorId").is(vendorId)
                .and("isActive").is(true).and("isAvailable").is(true));
        if (search != null && !search.isBlank())
            q.addCriteria(Criteria.where("name").regex(search, "i"));
        long total = mongoTemplate.count(q, Product.class);
        q.with(Sort.by("createdAt").descending()).skip((long) page * size).limit(size);
        List<Product> products = mongoTemplate.find(q, Product.class);
        Page<Product> pg = new PageImpl<>(products, PageRequest.of(page, size), total);
        return PageResponse.from(pg.map(p -> ProductDto.from(p, loadVendor(p.getVendorId()), loadCategory(p.getCategoryId()))));
    }

    public List<Village> getVillages() {
        return villageRepository.findByIsActiveTrueOrderByNameAsc();
    }

    public List<ProductCategory> getCategories() {
        return productCategoryRepository.findByIsActiveTrueOrderByDisplayOrderAsc();
    }

    public List<VendorProfileDto> getFeaturedVendors() {
        return vendorProfileRepository.findTop8ByIsVerifiedTrueAndIsActiveTrueOrderByReviewCountDesc()
                .stream().map(v -> VendorProfileDto.from(v, loadUser(v.getUserId())))
                .collect(Collectors.toList());
    }

    public List<ProductDto> getPopularProducts() {
        return productRepository.findTop10ByIsActiveTrueAndIsAvailableTrueOrderByReviewCountDesc()
                .stream().map(p -> ProductDto.from(p, loadVendor(p.getVendorId()), loadCategory(p.getCategoryId())))
                .collect(Collectors.toList());
    }

    private User loadUser(String userId) {
        return userRepository.findById(userId).orElse(null);
    }

    private VendorProfile loadVendor(String vendorId) {
        return vendorProfileRepository.findById(vendorId).orElse(null);
    }

    private ProductCategory loadCategory(String categoryId) {
        if (categoryId == null) return null;
        return productCategoryRepository.findById(categoryId).orElse(null);
    }
}
