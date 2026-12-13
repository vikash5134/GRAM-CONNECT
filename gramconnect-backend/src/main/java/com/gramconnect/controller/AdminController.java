package com.gramconnect.controller;

import com.gramconnect.dto.ApiResponse;
import com.gramconnect.dto.PageResponse;
import com.gramconnect.dto.user.UserDto;
import com.gramconnect.dto.vendor.VendorProfileDto;
import com.gramconnect.entity.Village;
import com.gramconnect.service.AdminService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin", description = "Admin management endpoints")
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboard() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getDashboard()));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<PageResponse<UserDto>>> getUsers(
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(adminService.getUsers(role, search, page, size)));
    }

    @PutMapping("/users/{id}/suspend")
    public ResponseEntity<ApiResponse<UserDto>> suspendUser(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success(adminService.suspendUser(id)));
    }

    @PutMapping("/users/{id}/reactivate")
    public ResponseEntity<ApiResponse<UserDto>> reactivateUser(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success(adminService.reactivateUser(id)));
    }

    @GetMapping("/vendors/pending")
    public ResponseEntity<ApiResponse<List<VendorProfileDto>>> getPendingVendors() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getPendingVendors()));
    }

    @PutMapping("/vendors/{id}/approve")
    public ResponseEntity<ApiResponse<VendorProfileDto>> approveVendor(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success(adminService.approveVendor(id)));
    }

    @PutMapping("/vendors/{id}/reject")
    public ResponseEntity<ApiResponse<VendorProfileDto>> rejectVendor(
            @PathVariable String id, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(ApiResponse.success(
                adminService.rejectVendor(id, body.getOrDefault("reason", "Does not meet requirements"))));
    }

    @GetMapping("/villages")
    public ResponseEntity<ApiResponse<List<Village>>> getVillages() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getVillages()));
    }

    @PostMapping("/villages")
    public ResponseEntity<ApiResponse<Village>> createVillage(@RequestBody Village village) {
        return ResponseEntity.ok(ApiResponse.success(adminService.createVillage(village)));
    }

    @PutMapping("/villages/{id}")
    public ResponseEntity<ApiResponse<Village>> updateVillage(
            @PathVariable String id, @RequestBody Village updates) {
        return ResponseEntity.ok(ApiResponse.success(adminService.updateVillage(id, updates)));
    }

    @GetMapping("/complaints")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getComplaints() {
        return ResponseEntity.ok(ApiResponse.success(List.of()));
    }
}
