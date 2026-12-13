package com.gramconnect.controller;

import com.gramconnect.dto.ApiResponse;
import com.gramconnect.dto.PageResponse;
import com.gramconnect.dto.order.OrderDto;
import com.gramconnect.dto.product.CreateProductRequest;
import com.gramconnect.dto.product.ProductDto;
import com.gramconnect.dto.vendor.VendorAnalyticsDto;
import com.gramconnect.dto.vendor.VendorProfileDto;
import com.gramconnect.entity.BulkOrderCampaign;
import com.gramconnect.entity.CreditAccount;
import com.gramconnect.entity.CreditTransaction;
import com.gramconnect.entity.Notification;
import com.gramconnect.entity.User;
import com.gramconnect.service.BulkOrderService;
import com.gramconnect.service.FileStorageService;
import com.gramconnect.service.NotificationService;
import com.gramconnect.service.OrderService;
import com.gramconnect.service.VendorService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/vendor")
@RequiredArgsConstructor
@PreAuthorize("hasRole('VENDOR')")
@Tag(name = "Vendor", description = "Vendor dashboard endpoints")
public class VendorController {

    private final VendorService vendorService;
    private final OrderService orderService;
    private final FileStorageService fileStorageService;
    private final BulkOrderService bulkOrderService;
    private final NotificationService notificationService;

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<VendorAnalyticsDto>> getDashboard(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(vendorService.getDashboard(user.getId())));
    }

    @GetMapping("/analytics")
    public ResponseEntity<ApiResponse<VendorAnalyticsDto>> getAnalytics(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(vendorService.getDashboard(user.getId())));
    }

    @GetMapping(value = "/analytics/export", produces = "text/csv")
    public ResponseEntity<String> exportAnalytics(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"gramconnect-sales-report.csv\"")
                .body(vendorService.exportSalesReportCsv(user.getId()));
    }

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<VendorProfileDto>> getProfile(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(vendorService.getProfile(user.getId())));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<VendorProfileDto>> updateProfile(
            @AuthenticationPrincipal User user, @RequestBody Map<String, Object> updates) {
        return ResponseEntity.ok(ApiResponse.success(vendorService.updateProfile(user.getId(), updates)));
    }

    @GetMapping("/products")
    public ResponseEntity<ApiResponse<PageResponse<ProductDto>>> getProducts(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(vendorService.getProducts(user.getId(), search, page, size)));
    }

    @PostMapping("/products")
    public ResponseEntity<ApiResponse<ProductDto>> createProduct(
            @AuthenticationPrincipal User user, @Valid @RequestBody CreateProductRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(vendorService.createProduct(user.getId(), request), "Product created"));
    }

    @PutMapping("/products/{id}")
    public ResponseEntity<ApiResponse<ProductDto>> updateProduct(
            @AuthenticationPrincipal User user,
            @PathVariable String id,
            @RequestBody Map<String, Object> updates) {
        return ResponseEntity.ok(ApiResponse.success(vendorService.updateProduct(user.getId(), id, updates)));
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteProduct(
            @AuthenticationPrincipal User user, @PathVariable String id) {
        vendorService.deleteProduct(user.getId(), id);
        return ResponseEntity.ok(ApiResponse.success(null, "Product deleted"));
    }

    @PostMapping(value = "/products/upload-image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadImage(@RequestParam("file") MultipartFile file) {
        String url = fileStorageService.uploadFile(file, "products");
        return ResponseEntity.ok(ApiResponse.success(Map.of("url", url)));
    }

    @PostMapping("/inventory/adjust")
    public ResponseEntity<ApiResponse<ProductDto>> adjustStock(
            @AuthenticationPrincipal User user, @RequestBody Map<String, Object> body) {
        String productId = (String) body.get("productId");
        int quantity = Integer.parseInt(body.get("quantity").toString());
        String reason = (String) body.getOrDefault("reason", "Manual adjustment");
        return ResponseEntity.ok(ApiResponse.success(
                vendorService.adjustStock(user.getId(), productId, quantity, reason), "Stock adjusted"));
    }

    @GetMapping("/inventory/transactions")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getInventoryTransactions(
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(vendorService.getInventoryTransactions(user.getId())));
    }

    @GetMapping("/orders")
    public ResponseEntity<ApiResponse<PageResponse<OrderDto>>> getOrders(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(
                orderService.getVendorOrders(user.getId(), status, page, size)));
    }

    @GetMapping("/orders/{id}")
    public ResponseEntity<ApiResponse<OrderDto>> getOrder(
            @AuthenticationPrincipal User user, @PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success(orderService.getOrderById(id, user.getId())));
    }

    @PutMapping("/orders/{id}/status")
    public ResponseEntity<ApiResponse<OrderDto>> updateOrderStatus(
            @AuthenticationPrincipal User user,
            @PathVariable String id,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(ApiResponse.success(
                orderService.updateOrderStatus(id, body.get("status"), user.getId(), body.get("reason"))));
    }

    @GetMapping("/credit/accounts")
    public ResponseEntity<ApiResponse<List<CreditAccount>>> getCreditAccounts(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(vendorService.getCreditAccounts(user.getId())));
    }

    @PostMapping("/credit/accounts")
    public ResponseEntity<ApiResponse<CreditAccount>> createCreditAccount(
            @AuthenticationPrincipal User user, @RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(
                vendorService.createCreditAccount(user.getId(),
                        (String) body.get("customerName"),
                        (String) body.get("customerPhone"),
                        (String) body.get("villageName"),
                        (String) body.get("customerUserId"))));
    }

    @PostMapping("/credit/transactions")
    public ResponseEntity<ApiResponse<CreditTransaction>> addTransaction(
            @AuthenticationPrincipal User user, @RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(
                vendorService.addCreditTransaction(user.getId(),
                        (String) body.get("creditAccountId"),
                        CreditTransaction.Type.valueOf((String) body.get("type")),
                        new BigDecimal(body.get("amount").toString()),
                        (String) body.get("description"))));
    }

    @GetMapping("/credit/accounts/{id}/history")
    public ResponseEntity<ApiResponse<List<CreditTransaction>>> getCreditHistory(
            @AuthenticationPrincipal User user, @PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success(vendorService.getCreditHistory(user.getId(), id)));
    }

    @GetMapping("/customers")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getCustomers(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(vendorService.getCustomers(user.getId())));
    }

    @GetMapping("/deliveries")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getDeliveries(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(vendorService.getDeliveries(user.getId())));
    }

    @GetMapping("/bulk-orders")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getBulkOrders(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(vendorService.getBulkOrders(user.getId())));
    }

    @PutMapping("/bulk-orders/{id}/accept")
    public ResponseEntity<ApiResponse<BulkOrderCampaign>> acceptBulkOrder(
            @AuthenticationPrincipal User user, @PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success(bulkOrderService.vendorAccept(id, user.getId())));
    }

    @GetMapping("/notifications")
    public ResponseEntity<ApiResponse<List<Notification>>> getNotifications(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(notificationService.getUserNotifications(user.getId())));
    }

    @PutMapping("/notifications/{id}/read")
    public ResponseEntity<ApiResponse<Void>> markNotificationRead(
            @AuthenticationPrincipal User user, @PathVariable String id) {
        notificationService.markAsRead(id, user.getId());
        return ResponseEntity.ok(ApiResponse.success(null, "Marked as read"));
    }

    @PutMapping("/notifications/read-all")
    public ResponseEntity<ApiResponse<Void>> markAllNotificationsRead(@AuthenticationPrincipal User user) {
        notificationService.markAllRead(user.getId());
        return ResponseEntity.ok(ApiResponse.success(null, "All notifications marked as read"));
    }

    @PutMapping("/settings/password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @AuthenticationPrincipal User user, @RequestBody Map<String, String> body) {
        vendorService.changePassword(user.getId(), body.get("currentPassword"), body.get("newPassword"));
        return ResponseEntity.ok(ApiResponse.success(null, "Password updated successfully"));
    }
}
