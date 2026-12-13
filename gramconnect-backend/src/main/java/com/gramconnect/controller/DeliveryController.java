package com.gramconnect.controller;

import com.gramconnect.dto.ApiResponse;
import com.gramconnect.entity.Delivery;
import com.gramconnect.entity.User;
import com.gramconnect.service.DeliveryService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/delivery")
@RequiredArgsConstructor
@PreAuthorize("hasRole('DELIVERY_PARTNER')")
@Tag(name = "Delivery", description = "Delivery partner endpoints")
public class DeliveryController {

    private final DeliveryService deliveryService;

    @GetMapping("/available")
    public ResponseEntity<ApiResponse<List<Delivery>>> getAvailable() {
        return ResponseEntity.ok(ApiResponse.success(deliveryService.getAvailableDeliveries()));
    }

    @GetMapping("/assigned")
    public ResponseEntity<ApiResponse<List<Delivery>>> getAssigned(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(deliveryService.getAssignedDeliveries(user.getId())));
    }

    @PostMapping("/accept/{id}")
    public ResponseEntity<ApiResponse<Delivery>> accept(
            @AuthenticationPrincipal User user, @PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success(deliveryService.acceptDelivery(id, user.getId())));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<ApiResponse<Delivery>> updateStatus(
            @AuthenticationPrincipal User user,
            @PathVariable String id,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(ApiResponse.success(
                deliveryService.updateDeliveryStatus(id, body.get("status"), body.get("verificationCode"), user.getId())));
    }

    @PostMapping("/{id}/location")
    public ResponseEntity<ApiResponse<Void>> updateLocation(
            @AuthenticationPrincipal User user,
            @PathVariable String id,
            @RequestBody Map<String, Object> body) {
        deliveryService.updateLocation(id,
                new BigDecimal(body.get("latitude").toString()),
                new BigDecimal(body.get("longitude").toString()),
                user.getId());
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @GetMapping("/earnings")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getEarnings(@AuthenticationPrincipal User user) {
        BigDecimal today = deliveryService.getTodayEarnings(user.getId());
        return ResponseEntity.ok(ApiResponse.success(Map.of(
                "today", today != null ? today : BigDecimal.ZERO,
                "week", BigDecimal.ZERO, "month", BigDecimal.ZERO, "total", BigDecimal.ZERO)));
    }
}
