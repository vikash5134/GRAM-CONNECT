package com.gramconnect.controller;

import com.gramconnect.dto.ApiResponse;
import com.gramconnect.dto.PageResponse;
import com.gramconnect.entity.BulkOrderCampaign;
import com.gramconnect.entity.BulkOrderParticipant;
import com.gramconnect.entity.User;
import com.gramconnect.service.BulkOrderService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/bulk-orders")
@RequiredArgsConstructor
@Tag(name = "Bulk Orders", description = "Community bulk order endpoints")
public class BulkOrderController {

    private final BulkOrderService bulkOrderService;

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<BulkOrderCampaign>>> getCampaigns(
            @RequestParam(required = false) String villageName,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(
                bulkOrderService.getCampaigns(villageName, status, page, size)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<BulkOrderCampaign>> getCampaign(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success(bulkOrderService.getCampaign(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<BulkOrderCampaign>> createCampaign(
            @AuthenticationPrincipal User user, @RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(
                bulkOrderService.createCampaign(user.getId(),
                        (String) body.get("productId"),
                        (String) body.get("vendorId"),
                        new BigDecimal(body.get("targetQuantity").toString()),
                        body.get("minQuantityThreshold") != null
                                ? new BigDecimal(body.get("minQuantityThreshold").toString()) : BigDecimal.ONE,
                        LocalDateTime.parse((String) body.get("deadline")),
                        (String) body.get("description"))));
    }

    @PostMapping("/{id}/join")
    public ResponseEntity<ApiResponse<BulkOrderParticipant>> join(
            @AuthenticationPrincipal User user,
            @PathVariable String id,
            @RequestBody Map<String, Object> body) {
        BigDecimal quantity = new BigDecimal(body.getOrDefault("quantity", "1").toString());
        return ResponseEntity.ok(ApiResponse.success(bulkOrderService.joinCampaign(id, user.getId(), quantity)));
    }

    @PostMapping("/{id}/leave")
    public ResponseEntity<ApiResponse<Void>> leave(
            @AuthenticationPrincipal User user, @PathVariable String id) {
        bulkOrderService.leaveCampaign(id, user.getId());
        return ResponseEntity.ok(ApiResponse.success(null, "Left the campaign"));
    }

    @GetMapping("/{id}/participants")
    public ResponseEntity<ApiResponse<List<BulkOrderParticipant>>> getParticipants(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success(bulkOrderService.getParticipants(id)));
    }

    @PutMapping("/vendor/{id}/accept")
    public ResponseEntity<ApiResponse<BulkOrderCampaign>> vendorAccept(
            @AuthenticationPrincipal User user, @PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success(bulkOrderService.vendorAccept(id, user.getId())));
    }
}
