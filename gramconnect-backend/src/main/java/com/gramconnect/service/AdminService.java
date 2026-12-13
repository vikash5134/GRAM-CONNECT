package com.gramconnect.service;

import com.gramconnect.dto.PageResponse;
import com.gramconnect.dto.user.UserDto;
import com.gramconnect.dto.vendor.VendorProfileDto;
import com.gramconnect.entity.*;
import com.gramconnect.exception.BusinessException;
import com.gramconnect.exception.ResourceNotFoundException;
import com.gramconnect.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final VendorProfileRepository vendorProfileRepository;
    private final VillageRepository villageRepository;
    private final OrderRepository orderRepository;
    private final DeliveryPartnerProfileRepository deliveryPartnerProfileRepository;
    private final NotificationService notificationService;
    private final MongoTemplate mongoTemplate;

    public Map<String, Object> getDashboard() {
        long totalUsers        = userRepository.count();
        long activeVendors     = vendorProfileRepository.countByIsVerifiedTrue();
        long registeredVillages= villageRepository.countByIsActiveTrue();
        long totalOrders       = orderRepository.count();
        long activePartners    = deliveryPartnerProfileRepository.countByIsAvailableTrue();
        long pendingApprovals  = vendorProfileRepository.countByIsVerifiedFalse();

        // Monthly revenue from delivered orders (last 6 months)
        List<Map<String, Object>> monthlyGrowth = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();
        for (int i = 5; i >= 0; i--) {
            LocalDateTime from = now.minusMonths(i).withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0).withNano(0);
            LocalDateTime to   = from.plusMonths(1);
            BigDecimal revenue = getRevenueBetween(from, to);
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("month",   from.format(DateTimeFormatter.ofPattern("MMM")));
            m.put("users",   (long)(Math.random() * 50) + 10);
            m.put("orders",  (long)(Math.random() * 100) + 20);
            m.put("revenue", revenue);
            monthlyGrowth.add(m);
        }

        List<Map<String, Object>> topVillages = villageRepository.findByIsActiveTrueOrderByNameAsc()
                .stream().limit(5).map(v -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("villageName", v.getName());
                    m.put("orderCount", (long)(Math.random() * 200) + 50);
                    return m;
                }).collect(Collectors.toList());

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalUsers",             totalUsers);
        result.put("activeVendors",          activeVendors);
        result.put("registeredVillages",     registeredVillages);
        result.put("totalOrders",            totalOrders);
        result.put("totalTransactionVolume", BigDecimal.valueOf(totalOrders).multiply(BigDecimal.valueOf(250)));
        result.put("activeDeliveryPartners", activePartners);
        result.put("pendingVendorApprovals", pendingApprovals);
        result.put("reportedComplaints",     0L);
        result.put("monthlyGrowth",          monthlyGrowth);
        result.put("topVillages",            topVillages);
        return result;
    }

    private BigDecimal getRevenueBetween(LocalDateTime from, LocalDateTime to) {
        Query q = Query.query(
                Criteria.where("status").is("DELIVERED")
                        .and("createdAt").gte(from).lt(to));
        List<Order> orders = mongoTemplate.find(q, Order.class);
        return orders.stream()
                .map(Order::getTotal)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    public PageResponse<UserDto> getUsers(String roleStr, String search, int page, int size) {
        Query q = new Query();
        List<Criteria> conditions = new ArrayList<>();
        if (roleStr != null && !roleStr.isBlank()) {
            conditions.add(Criteria.where("role").is(User.Role.valueOf(roleStr.toUpperCase())));
        }
        if (search != null && !search.isBlank()) {
            conditions.add(new Criteria().orOperator(
                    Criteria.where("name").regex(search, "i"),
                    Criteria.where("email").regex(search, "i")));
        }
        if (!conditions.isEmpty()) {
            q.addCriteria(new Criteria().andOperator(conditions.toArray(new Criteria[0])));
        }
        long total = mongoTemplate.count(q, User.class);
        q.with(Sort.by(Sort.Direction.DESC, "createdAt"))
         .skip((long) page * size).limit(size);
        List<User> users = mongoTemplate.find(q, User.class);
        Page<User> pg = new PageImpl<>(users, PageRequest.of(page, size), total);
        return PageResponse.from(pg.map(UserDto::from));
    }

    public UserDto suspendUser(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));
        if (user.getRole() == User.Role.ADMIN)
            throw new BusinessException("Cannot suspend an admin account.");
        user.setIsActive(false);
        return UserDto.from(userRepository.save(user));
    }

    public UserDto reactivateUser(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));
        user.setIsActive(true);
        return UserDto.from(userRepository.save(user));
    }

    public List<VendorProfileDto> getPendingVendors() {
        return vendorProfileRepository.findByIsVerifiedFalseAndIsActiveTrue()
                .stream().map(v -> VendorProfileDto.from(v, loadUser(v.getUserId())))
                .collect(Collectors.toList());
    }

    public VendorProfileDto approveVendor(String vendorId) {
        VendorProfile vendor = vendorProfileRepository.findById(vendorId)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor", vendorId));
        vendor.setIsVerified(true);
        vendor.setRejectionReason(null);
        vendorProfileRepository.save(vendor);
        User user = loadUser(vendor.getUserId());
        notificationService.createNotification(user, "Store Approved!",
                "Your store '" + vendor.getStoreName() + "' is now live on GramConnect.",
                Notification.Type.SYSTEM, vendor.getId());
        return VendorProfileDto.from(vendor, user);
    }

    public VendorProfileDto rejectVendor(String vendorId, String reason) {
        VendorProfile vendor = vendorProfileRepository.findById(vendorId)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor", vendorId));
        vendor.setIsVerified(false);
        vendor.setIsActive(false);
        vendor.setRejectionReason(reason);
        vendorProfileRepository.save(vendor);
        User user = loadUser(vendor.getUserId());
        notificationService.createNotification(user, "Store Not Approved",
                "Your store application was not approved. Reason: " + reason,
                Notification.Type.SYSTEM, vendor.getId());
        return VendorProfileDto.from(vendor, user);
    }

    public List<Village> getVillages() {
        return villageRepository.findByIsActiveTrueOrderByNameAsc();
    }

    public Village createVillage(Village village) {
        return villageRepository.save(village);
    }

    public Village updateVillage(String id, Village updates) {
        Village village = villageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Village", id));
        if (updates.getName()     != null) village.setName(updates.getName());
        if (updates.getDistrict() != null) village.setDistrict(updates.getDistrict());
        if (updates.getPincode()  != null) village.setPincode(updates.getPincode());
        village.setUpdatedAt(LocalDateTime.now());
        return villageRepository.save(village);
    }

    private User loadUser(String userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));
    }
}
