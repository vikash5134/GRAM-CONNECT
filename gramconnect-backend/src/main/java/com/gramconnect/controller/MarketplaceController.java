package com.gramconnect.controller;

import com.gramconnect.dto.ApiResponse;
import com.gramconnect.dto.PageResponse;
import com.gramconnect.dto.product.ProductDto;
import com.gramconnect.dto.vendor.VendorProfileDto;
import com.gramconnect.entity.ProductCategory;
import com.gramconnect.entity.Village;
import com.gramconnect.service.MarketplaceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/marketplace")
@RequiredArgsConstructor
@Tag(name = "Marketplace", description = "Public marketplace endpoints")
public class MarketplaceController {

    private final MarketplaceService marketplaceService;

    @GetMapping("/products")
    @Operation(summary = "Get marketplace products with filters")
    public ResponseEntity<ApiResponse<PageResponse<ProductDto>>> getProducts(
            @RequestParam(required = false) String villageName,
            @RequestParam(required = false) String categoryName,
            @RequestParam(required = false) String vendorId,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String sortBy,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(
                marketplaceService.getProducts(villageName, categoryName, vendorId, search, sortBy, page, size)));
    }

    @GetMapping("/products/{id}")
    public ResponseEntity<ApiResponse<ProductDto>> getProduct(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success(marketplaceService.getProduct(id)));
    }

    @GetMapping("/products/popular")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getPopularProducts() {
        return ResponseEntity.ok(ApiResponse.success(marketplaceService.getPopularProducts()));
    }

    @GetMapping("/vendors")
    public ResponseEntity<ApiResponse<PageResponse<VendorProfileDto>>> getVendors(
            @RequestParam(required = false) String villageName,
            @RequestParam(required = false) String categoryId,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(
                marketplaceService.getVendors(villageName, categoryId, search, page, size)));
    }

    @GetMapping("/vendors/featured")
    public ResponseEntity<ApiResponse<List<VendorProfileDto>>> getFeaturedVendors() {
        return ResponseEntity.ok(ApiResponse.success(marketplaceService.getFeaturedVendors()));
    }

    @GetMapping("/vendors/{id}")
    public ResponseEntity<ApiResponse<VendorProfileDto>> getVendor(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success(marketplaceService.getVendor(id)));
    }

    @GetMapping("/vendors/{vendorId}/products")
    public ResponseEntity<ApiResponse<PageResponse<ProductDto>>> getVendorProducts(
            @PathVariable String vendorId,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(
                marketplaceService.getVendorProducts(vendorId, search, page, size)));
    }

    @GetMapping("/villages")
    public ResponseEntity<ApiResponse<List<Village>>> getVillages() {
        return ResponseEntity.ok(ApiResponse.success(marketplaceService.getVillages()));
    }

    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<List<ProductCategory>>> getCategories() {
        return ResponseEntity.ok(ApiResponse.success(marketplaceService.getCategories()));
    }
}
