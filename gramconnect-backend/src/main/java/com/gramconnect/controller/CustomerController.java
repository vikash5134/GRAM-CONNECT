package com.gramconnect.controller;

import com.gramconnect.dto.ApiResponse;
import com.gramconnect.dto.PageResponse;
import com.gramconnect.dto.order.OrderDto;
import com.gramconnect.dto.order.PlaceOrderRequest;
import com.gramconnect.dto.user.UserDto;
import com.gramconnect.entity.*;
import com.gramconnect.exception.ResourceNotFoundException;
import com.gramconnect.repository.AddressRepository;
import com.gramconnect.service.NotificationService;
import com.gramconnect.service.OrderService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/customer")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
@Tag(name = "Customer", description = "Customer endpoints")
public class CustomerController {

    private final OrderService orderService;
    private final NotificationService notificationService;
    private final AddressRepository addressRepository;

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<UserDto>> getProfile(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(UserDto.from(user)));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<UserDto>> updateProfile(
            @AuthenticationPrincipal User user, @RequestBody Map<String, Object> updates) {
        return ResponseEntity.ok(ApiResponse.success(UserDto.from(user)));
    }

    @GetMapping("/orders")
    public ResponseEntity<ApiResponse<PageResponse<OrderDto>>> getOrders(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success(orderService.getCustomerOrders(user.getId(), status, page, size)));
    }

    @GetMapping("/orders/{id}")
    public ResponseEntity<ApiResponse<OrderDto>> getOrder(
            @AuthenticationPrincipal User user, @PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success(orderService.getOrderById(id, user.getId())));
    }

    @PostMapping("/orders")
    public ResponseEntity<ApiResponse<OrderDto>> placeOrder(
            @AuthenticationPrincipal User user, @Valid @RequestBody PlaceOrderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(orderService.placeOrder(user.getId(), request), "Order placed successfully"));
    }

    @PutMapping("/orders/{id}/cancel")
    public ResponseEntity<ApiResponse<OrderDto>> cancelOrder(
            @AuthenticationPrincipal User user,
            @PathVariable String id,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(ApiResponse.success(
                orderService.cancelOrder(id, user.getId(), body.getOrDefault("reason", "Cancelled by customer"))));
    }

    @GetMapping("/addresses")
    public ResponseEntity<ApiResponse<List<Address>>> getAddresses(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(
                addressRepository.findByUserIdOrderByIsDefaultDescCreatedAtDesc(user.getId())));
    }

    @PostMapping("/addresses")
    public ResponseEntity<ApiResponse<Address>> addAddress(
            @AuthenticationPrincipal User user, @RequestBody Address req) {
        if (Boolean.TRUE.equals(req.getIsDefault())) {
            addressRepository.findByUserIdAndIsDefaultTrue(user.getId()).ifPresent(a -> {
                a.setIsDefault(false);
                addressRepository.save(a);
            });
        }
        req.setUserId(user.getId());
        req.setCreatedAt(LocalDateTime.now());
        req.setUpdatedAt(LocalDateTime.now());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(addressRepository.save(req)));
    }

    @PutMapping("/addresses/{id}")
    public ResponseEntity<ApiResponse<Address>> updateAddress(
            @AuthenticationPrincipal User user,
            @PathVariable String id,
            @RequestBody Address updates) {
        Address address = addressRepository.findById(id)
                .filter(a -> a.getUserId().equals(user.getId()))
                .orElseThrow(() -> new ResourceNotFoundException("Address", id));
        if (updates.getLabel()       != null) address.setLabel(updates.getLabel());
        if (updates.getStreet()      != null) address.setStreet(updates.getStreet());
        if (updates.getVillageName() != null) address.setVillageName(updates.getVillageName());
        if (updates.getPincode()     != null) address.setPincode(updates.getPincode());
        address.setUpdatedAt(LocalDateTime.now());
        return ResponseEntity.ok(ApiResponse.success(addressRepository.save(address)));
    }

    @DeleteMapping("/addresses/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteAddress(
            @AuthenticationPrincipal User user, @PathVariable String id) {
        Address address = addressRepository.findById(id)
                .filter(a -> a.getUserId().equals(user.getId()))
                .orElseThrow(() -> new ResourceNotFoundException("Address", id));
        addressRepository.delete(address);
        return ResponseEntity.ok(ApiResponse.success(null, "Address deleted"));
    }

    @GetMapping("/notifications")
    public ResponseEntity<ApiResponse<List<Notification>>> getNotifications(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(notificationService.getUserNotifications(user.getId())));
    }

    @PutMapping("/notifications/{id}/read")
    public ResponseEntity<ApiResponse<Void>> markRead(
            @AuthenticationPrincipal User user, @PathVariable String id) {
        notificationService.markAsRead(id, user.getId());
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @PostMapping("/reviews")
    public ResponseEntity<ApiResponse<Void>> submitReview(
            @AuthenticationPrincipal User user, @RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(null, "Review submitted"));
    }

    @PostMapping("/payments/initiate")
    public ResponseEntity<ApiResponse<Map<String, Object>>> initiatePayment(
            @AuthenticationPrincipal User user, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(ApiResponse.success(Map.of(
                "razorpayOrderId", "order_demo_" + System.currentTimeMillis(),
                "amount", 100, "currency", "INR", "key", "rzp_test_demo")));
    }

    @PostMapping("/payments/verify")
    public ResponseEntity<ApiResponse<Void>> verifyPayment(
            @AuthenticationPrincipal User user, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(ApiResponse.success(null, "Payment verified"));
    }
}
