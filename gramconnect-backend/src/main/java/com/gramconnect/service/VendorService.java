package com.gramconnect.service;

import com.gramconnect.dto.PageResponse;
import com.gramconnect.dto.product.CreateProductRequest;
import com.gramconnect.dto.product.ProductDto;
import com.gramconnect.dto.vendor.VendorAnalyticsDto;
import com.gramconnect.dto.vendor.VendorProfileDto;
import com.gramconnect.entity.*;
import com.gramconnect.exception.BusinessException;
import com.gramconnect.exception.ResourceNotFoundException;
import com.gramconnect.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VendorService {

    private final VendorProfileRepository      vendorProfileRepository;
    private final ProductRepository            productRepository;
    private final ProductCategoryRepository    productCategoryRepository;
    private final OrderRepository              orderRepository;
    private final CreditAccountRepository      creditAccountRepository;
    private final CreditTransactionRepository  creditTransactionRepository;
    private final InventoryTransactionRepository inventoryTransactionRepository;
    private final NotificationService          notificationService;
    private final UserRepository               userRepository;
    private final BulkOrderCampaignRepository  bulkOrderCampaignRepository;
    private final DeliveryRepository           deliveryRepository;
    private final DeliveryPartnerProfileRepository deliveryPartnerProfileRepository;
    private final PasswordEncoder              passwordEncoder;
    private final MongoTemplate                mongoTemplate;

    // ── Profile ───────────────────────────────────────────────────────────────

    public VendorProfileDto getProfile(String userId) {
        VendorProfile vendor = getVendorByUserId(userId);
        User user = loadUser(vendor.getUserId());
        VendorProfileDto dto = VendorProfileDto.from(vendor, user);
        dto.setTotalProducts((int) productRepository.countByVendorIdAndIsActiveTrue(vendor.getId()));
        return dto;
    }

    public VendorProfileDto updateProfile(String userId, Map<String, Object> updates) {
        VendorProfile vendor = getVendorByUserId(userId);
        if (updates.containsKey("storeName"))     vendor.setStoreName((String) updates.get("storeName"));
        if (updates.containsKey("description"))   vendor.setDescription((String) updates.get("description"));
        if (updates.containsKey("villageName"))    vendor.setVillageName((String) updates.get("villageName"));
        if (updates.containsKey("district"))       vendor.setDistrict((String) updates.get("district"));
        if (updates.containsKey("phone"))          vendor.setPhone((String) updates.get("phone"));
        if (updates.containsKey("openingTime"))    vendor.setOpeningTime((String) updates.get("openingTime"));
        if (updates.containsKey("closingTime"))    vendor.setClosingTime((String) updates.get("closingTime"));
        if (updates.containsKey("deliveryRadius") && updates.get("deliveryRadius") != null)
            vendor.setDeliveryRadius(Integer.valueOf(updates.get("deliveryRadius").toString()));
        if (updates.containsKey("isActive") && updates.get("isActive") instanceof Boolean active)
            vendor.setIsActive(active);
        if (updates.containsKey("profileImageUrl")) vendor.setProfileImageUrl((String) updates.get("profileImageUrl"));
        if (updates.containsKey("coverImageUrl"))   vendor.setCoverImageUrl((String) updates.get("coverImageUrl"));
        vendor = vendorProfileRepository.save(vendor);
        VendorProfileDto dto = VendorProfileDto.from(vendor, loadUser(vendor.getUserId()));
        dto.setTotalProducts((int) productRepository.countByVendorIdAndIsActiveTrue(vendor.getId()));
        return dto;
    }

    // ── Products ──────────────────────────────────────────────────────────────

    public PageResponse<ProductDto> getProducts(String userId, String search, int page, int size) {
        VendorProfile vendor = getVendorByUserId(userId);
        Query q = new Query(Criteria.where("vendorId").is(vendor.getId()));
        if (search != null && !search.isBlank())
            q.addCriteria(Criteria.where("name").regex(search, "i"));
        long total = mongoTemplate.count(q, Product.class);
        q.with(Sort.by("createdAt").descending()).skip((long) page * size).limit(size);
        List<Product> products = mongoTemplate.find(q, Product.class);
        Page<Product> pg = new PageImpl<>(products, PageRequest.of(page, size), total);
        return PageResponse.from(pg.map(p -> ProductDto.from(p, vendor, loadCategory(p.getCategoryId()))));
    }

    public ProductDto createProduct(String userId, CreateProductRequest request) {
        VendorProfile vendor = getVendorByUserId(userId);
        ProductCategory category = productCategoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category", request.getCategoryId()));

        if (request.getDiscountPrice() != null &&
                request.getDiscountPrice().compareTo(request.getPrice()) >= 0)
            throw new BusinessException("Discount price must be less than the original price.");

        List<ProductImage> images = new ArrayList<>();
        if (request.getImageUrls() != null) {
            int ord = 0;
            for (String url : request.getImageUrls()) {
                images.add(ProductImage.builder()
                        .id(UUID.randomUUID().toString())
                        .imageUrl(url).displayOrder(ord++).build());
            }
        }

        Product product = Product.builder()
                .vendorId(vendor.getId())
                .categoryId(category.getId())
                .name(request.getName())
                .description(request.getDescription())
                .unit(request.getUnit())
                .price(request.getPrice())
                .discountPrice(request.getDiscountPrice())
                .stockQuantity(request.getStockQuantity())
                .minOrderQuantity(request.getMinOrderQuantity() != null ? request.getMinOrderQuantity() : 1)
                .maxOrderQuantity(request.getMaxOrderQuantity())
                .lowStockThreshold(request.getLowStockThreshold() != null ? request.getLowStockThreshold() : 5)
                .expiryDate(request.getExpiryDate())
                .tags(request.getTags() != null ? request.getTags() : new String[0])
                .isActive(true)
                .isAvailable(request.getStockQuantity() > 0)
                .images(images)
                .build();
        product = productRepository.save(product);

        if (request.getStockQuantity() > 0) {
            inventoryTransactionRepository.save(InventoryTransaction.builder()
                    .productId(product.getId())
                    .type(InventoryTransaction.Type.STOCK_IN)
                    .quantity(request.getStockQuantity())
                    .stockBefore(0).stockAfter(request.getStockQuantity())
                    .notes("Initial stock on product creation")
                    .createdById(vendor.getUserId())
                    .build());
        }

        if (product.getStockQuantity() <= product.getLowStockThreshold()) {
            notificationService.createNotification(loadUser(vendor.getUserId()),
                    "Low Stock Alert",
                    "Product '" + product.getName() + "' has low stock: " + product.getStockQuantity(),
                    Notification.Type.STOCK, product.getId());
        }
        return ProductDto.from(product, vendor, category);
    }

    public ProductDto updateProduct(String userId, String productId, Map<String, Object> updates) {
        VendorProfile vendor = getVendorByUserId(userId);
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", productId));
        if (!product.getVendorId().equals(vendor.getId()))
            throw new BusinessException("You are not authorized to update this product.");

        if (updates.containsKey("name"))        product.setName((String) updates.get("name"));
        if (updates.containsKey("description")) product.setDescription((String) updates.get("description"));
        if (updates.containsKey("price"))       product.setPrice(new BigDecimal(updates.get("price").toString()));
        if (updates.containsKey("discountPrice")) {
            Object dp = updates.get("discountPrice");
            product.setDiscountPrice(dp != null ? new BigDecimal(dp.toString()) : null);
        }
        if (updates.containsKey("stockQuantity")) {
            int s = (Integer) updates.get("stockQuantity");
            product.setStockQuantity(s);
            product.setIsAvailable(s > 0);
        }
        if (updates.containsKey("isActive"))         product.setIsActive((Boolean) updates.get("isActive"));
        if (updates.containsKey("lowStockThreshold")) product.setLowStockThreshold((Integer) updates.get("lowStockThreshold"));
        product = productRepository.save(product);
        return ProductDto.from(product, vendor, loadCategory(product.getCategoryId()));
    }

    public void deleteProduct(String userId, String productId) {
        VendorProfile vendor = getVendorByUserId(userId);
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", productId));
        if (!product.getVendorId().equals(vendor.getId()))
            throw new BusinessException("You are not authorized to delete this product.");
        product.setIsActive(false);
        product.setIsAvailable(false);
        productRepository.save(product);
    }

    public ProductDto adjustStock(String userId, String productId, int quantityChange, String reason) {
        VendorProfile vendor = getVendorByUserId(userId);
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", productId));
        if (!product.getVendorId().equals(vendor.getId()))
            throw new BusinessException("Unauthorized product access.");

        int before = product.getStockQuantity();
        int after  = before + quantityChange;
        if (after < 0) throw new BusinessException("Stock cannot go below zero.");
        product.setStockQuantity(after);
        product.setIsAvailable(after > 0);
        product = productRepository.save(product);

        inventoryTransactionRepository.save(InventoryTransaction.builder()
                .productId(product.getId())
                .type(quantityChange > 0 ? InventoryTransaction.Type.STOCK_IN : InventoryTransaction.Type.STOCK_OUT)
                .quantity(Math.abs(quantityChange))
                .stockBefore(before).stockAfter(after)
                .notes(reason).createdById(vendor.getUserId())
                .build());

        if (after <= product.getLowStockThreshold()) {
            notificationService.createNotification(loadUser(vendor.getUserId()),
                    "Low Stock Alert",
                    "'" + product.getName() + "' is running low: only " + after + " left.",
                    Notification.Type.STOCK, product.getId());
        }
        return ProductDto.from(product, vendor, loadCategory(product.getCategoryId()));
    }

    public List<Map<String, Object>> getInventoryTransactions(String userId) {
        VendorProfile vendor = getVendorByUserId(userId);
        List<Product> vendorProducts = productRepository.findByVendorIdAndIsActiveTrue(vendor.getId());
        if (vendorProducts.isEmpty()) return List.of();
        Map<String, String> productNames = vendorProducts.stream()
                .collect(Collectors.toMap(Product::getId, Product::getName, (a, b) -> a));
        List<String> ids = new ArrayList<>(productNames.keySet());
        return inventoryTransactionRepository.findTop50ByProductIdInOrderByCreatedAtDesc(ids)
                .stream()
                .map(tx -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", tx.getId());
                    m.put("productId", tx.getProductId());
                    m.put("productName", productNames.getOrDefault(tx.getProductId(), "Product"));
                    m.put("type", tx.getType().name());
                    m.put("quantity", tx.getQuantity());
                    m.put("stockBefore", tx.getStockBefore());
                    m.put("stockAfter", tx.getStockAfter());
                    m.put("notes", tx.getNotes());
                    m.put("createdAt", tx.getCreatedAt());
                    return m;
                })
                .collect(Collectors.toList());
    }

    // ── Analytics ─────────────────────────────────────────────────────────────

    public VendorAnalyticsDto getDashboard(String userId) {
        VendorProfile vendor = getVendorByUserId(userId);
        String vendorId = vendor.getId();

        BigDecimal todayRevenue  = getTodayRevenue(vendorId);
        long totalOrders         = orderRepository.countByVendorId(vendorId);
        long pendingOrders       = orderRepository.countByVendorIdAndStatus(vendorId, Order.Status.PENDING);
        long productsInStock     = productRepository.countByVendorIdAndStockQuantityGreaterThan(vendorId, 0);
        long lowStockAlerts      = productRepository
                .findByVendorIdAndStockQuantityLessThanEqualAndIsActiveTrue(vendorId, 5).size();

        BigDecimal outstandingCredit = creditAccountRepository.findByVendorIdAndIsActiveTrue(vendorId)
                .stream().map(CreditAccount::getOutstandingBalance)
                .filter(Objects::nonNull).reduce(BigDecimal.ZERO, BigDecimal::add);

        List<VendorAnalyticsDto.MonthlyRevenue> monthlyRevenue = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();
        for (int i = 5; i >= 0; i--) {
            LocalDateTime from = now.minusMonths(i).withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0).withNano(0);
            LocalDateTime to   = from.plusMonths(1);
            BigDecimal rev = getRevenueBetween(vendorId, from, to);
            monthlyRevenue.add(new VendorAnalyticsDto.MonthlyRevenue(
                    from.format(DateTimeFormatter.ofPattern("MMM")), rev));
        }

        List<VendorAnalyticsDto.OrderStatusCount> breakdown = Arrays.stream(Order.Status.values())
                .map(s -> new VendorAnalyticsDto.OrderStatusCount(s.name(),
                        orderRepository.countByVendorIdAndStatus(vendorId, s)))
                .collect(Collectors.toList());

        List<Order> vendorOrders = orderRepository.findByVendorId(vendorId);
        Map<String, long[]> qtyMap = new HashMap<>();
        Map<String, BigDecimal> revMap = new HashMap<>();
        for (Order o : vendorOrders) {
            if (o.getStatus() == Order.Status.CANCELLED || o.getStatus() == Order.Status.REJECTED) continue;
            if (o.getItems() == null) continue;
            for (OrderItem item : o.getItems()) {
                qtyMap.computeIfAbsent(item.getProductName(), k -> new long[1])[0] += item.getQuantity();
                BigDecimal sub = item.getSubtotal() != null ? item.getSubtotal() : BigDecimal.ZERO;
                revMap.merge(item.getProductName(), sub, BigDecimal::add);
            }
        }
        List<VendorAnalyticsDto.TopProduct> topProducts = revMap.entrySet().stream()
                .sorted(Map.Entry.<String, BigDecimal>comparingByValue().reversed())
                .limit(5)
                .map(e -> new VendorAnalyticsDto.TopProduct(
                        e.getKey(),
                        qtyMap.getOrDefault(e.getKey(), new long[1])[0],
                        e.getValue()))
                .collect(Collectors.toList());

        List<VendorAnalyticsDto.WeeklyOrder> weeklyOrders = new ArrayList<>();
        LocalDate today = LocalDate.now();
        for (int i = 6; i >= 0; i--) {
            LocalDate day = today.minusDays(i);
            long count = vendorOrders.stream()
                    .filter(o -> o.getCreatedAt() != null && o.getCreatedAt().toLocalDate().equals(day))
                    .count();
            weeklyOrders.add(new VendorAnalyticsDto.WeeklyOrder(
                    day.format(DateTimeFormatter.ofPattern("EEE")), count));
        }

        return VendorAnalyticsDto.builder()
                .todayRevenue(todayRevenue)
                .totalOrders(totalOrders)
                .pendingOrders(pendingOrders)
                .productsInStock(productsInStock)
                .lowStockAlerts(lowStockAlerts)
                .outstandingCredit(outstandingCredit)
                .monthlyRevenue(monthlyRevenue)
                .topProducts(topProducts)
                .orderStatusBreakdown(breakdown)
                .weeklyOrders(weeklyOrders)
                .build();
    }

    public String exportSalesReportCsv(String userId) {
        VendorProfile vendor = getVendorByUserId(userId);
        List<Order> orders = orderRepository.findByVendorId(vendor.getId());
        StringBuilder sb = new StringBuilder("OrderNumber,Status,PaymentMethod,PaymentStatus,DeliveryType,Subtotal,DeliveryCharge,Total,CreatedAt\n");
        for (Order o : orders) {
            sb.append(csv(o.getOrderNumber())).append(',')
              .append(o.getStatus()).append(',')
              .append(o.getPaymentMethod()).append(',')
              .append(o.getPaymentStatus()).append(',')
              .append(o.getDeliveryType()).append(',')
              .append(o.getSubtotal()).append(',')
              .append(o.getDeliveryCharge()).append(',')
              .append(o.getTotal()).append(',')
              .append(o.getCreatedAt()).append('\n');
        }
        return sb.toString();
    }

    private String csv(String v) {
        if (v == null) return "";
        return "\"" + v.replace("\"", "\"\"") + "\"";
    }

    private BigDecimal getTodayRevenue(String vendorId) {
        LocalDateTime start = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0).withNano(0);
        return getRevenueBetween(vendorId, start, start.plusDays(1));
    }

    private BigDecimal getRevenueBetween(String vendorId, LocalDateTime from, LocalDateTime to) {
        Query q = Query.query(Criteria.where("vendorId").is(vendorId)
                .and("status").is(Order.Status.DELIVERED.name())
                .and("createdAt").gte(from).lt(to));
        return mongoTemplate.find(q, Order.class).stream()
                .map(Order::getTotal).filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    // ── Credit Ledger ─────────────────────────────────────────────────────────

    public List<CreditAccount> getCreditAccounts(String userId) {
        return creditAccountRepository.findByVendorIdOrderByCustomerNameAsc(getVendorByUserId(userId).getId());
    }

    public CreditAccount createCreditAccount(String userId, String customerName, String customerPhone,
                                              String villageName, String customerUserId) {
        VendorProfile vendor = getVendorByUserId(userId);
        if (creditAccountRepository.findByVendorIdAndCustomerPhone(vendor.getId(), customerPhone).isPresent())
            throw new BusinessException("Credit account already exists for this phone number.");

        return creditAccountRepository.save(CreditAccount.builder()
                .vendorId(vendor.getId())
                .customerUserId(customerUserId)
                .customerName(customerName)
                .customerPhone(customerPhone)
                .villageName(villageName)
                .build());
    }

    public CreditTransaction addCreditTransaction(String userId, String accountId,
                                                   CreditTransaction.Type type, BigDecimal amount,
                                                   String description) {
        VendorProfile vendor = getVendorByUserId(userId);
        CreditAccount account = creditAccountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Credit account", accountId));
        if (!account.getVendorId().equals(vendor.getId()))
            throw new BusinessException("Unauthorized credit account access.");

        BigDecimal newBalance      = account.getOutstandingBalance();
        BigDecimal newTotalCredited = account.getTotalCredited();
        BigDecimal newTotalRepaid   = account.getTotalRepaid();

        switch (type) {
            case CREDIT -> { newBalance = newBalance.add(amount); newTotalCredited = newTotalCredited.add(amount); }
            case REPAYMENT -> {
                if (amount.compareTo(newBalance) > 0) throw new BusinessException("Repayment exceeds outstanding balance.");
                newBalance = newBalance.subtract(amount); newTotalRepaid = newTotalRepaid.add(amount);
            }
            case ADJUSTMENT -> newBalance = newBalance.add(amount);
        }

        account.setOutstandingBalance(newBalance);
        account.setTotalCredited(newTotalCredited);
        account.setTotalRepaid(newTotalRepaid);
        account.setLastTransactionAt(LocalDateTime.now());
        account.setUpdatedAt(LocalDateTime.now());
        creditAccountRepository.save(account);

        return creditTransactionRepository.save(CreditTransaction.builder()
                .creditAccountId(accountId)
                .type(type).amount(amount)
                .description(description).balanceAfter(newBalance)
                .createdById(vendor.getUserId())
                .build());
    }

    public List<CreditTransaction> getCreditHistory(String userId, String accountId) {
        VendorProfile vendor = getVendorByUserId(userId);
        CreditAccount account = creditAccountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Credit account", accountId));
        if (!account.getVendorId().equals(vendor.getId()))
            throw new BusinessException("Unauthorized credit account access.");
        return creditTransactionRepository.findByCreditAccountIdOrderByCreatedAtDesc(accountId);
    }

    // ── Customers, Deliveries, Bulk Orders, Settings ──────────────────────────

    public List<Map<String, Object>> getCustomers(String userId) {
        VendorProfile vendor = getVendorByUserId(userId);
        List<Order> orders = orderRepository.findByVendorId(vendor.getId());
        Map<String, CreditAccount> creditByUserId = new HashMap<>();
        for (CreditAccount ca : creditAccountRepository.findByVendorIdAndIsActiveTrue(vendor.getId())) {
            if (ca.getCustomerUserId() != null) {
                creditByUserId.put(ca.getCustomerUserId(), ca);
            }
        }

        Map<String, List<Order>> ordersByCustomer = orders.stream()
                .collect(Collectors.groupingBy(Order::getCustomerId));

        List<Map<String, Object>> result = new ArrayList<>();
        for (Map.Entry<String, List<Order>> entry : ordersByCustomer.entrySet()) {
            User cust = userRepository.findById(entry.getKey()).orElse(null);
            if (cust == null) continue;
            List<Order> custOrders = entry.getValue();
            BigDecimal totalSpent = custOrders.stream()
                    .filter(o -> o.getStatus() != Order.Status.CANCELLED && o.getStatus() != Order.Status.REJECTED)
                    .map(Order::getTotal).filter(Objects::nonNull)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            LocalDateTime lastOrderAt = custOrders.stream()
                    .map(Order::getCreatedAt).filter(Objects::nonNull)
                    .max(LocalDateTime::compareTo).orElse(null);
            CreditAccount credit = creditByUserId.get(cust.getId());

            Map<String, Object> m = new LinkedHashMap<>();
            m.put("customerId", cust.getId());
            m.put("name", cust.getName());
            m.put("email", cust.getEmail());
            m.put("phone", cust.getPhone());
            m.put("totalOrders", custOrders.size());
            m.put("totalSpent", totalSpent);
            m.put("outstandingCredit", credit != null ? credit.getOutstandingBalance() : BigDecimal.ZERO);
            m.put("lastOrderAt", lastOrderAt);
            result.add(m);
        }
        result.sort((a, b) -> ((BigDecimal) b.get("totalSpent")).compareTo((BigDecimal) a.get("totalSpent")));
        return result;
    }

    public List<Map<String, Object>> getDeliveries(String userId) {
        VendorProfile vendor = getVendorByUserId(userId);
        List<Order> deliveryOrders = orderRepository.findByVendorId(vendor.getId()).stream()
                .filter(o -> o.getDeliveryType() == Order.DeliveryType.DELIVERY)
                .sorted(Comparator.comparing(Order::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .collect(Collectors.toList());

        List<Map<String, Object>> result = new ArrayList<>();
        for (Order o : deliveryOrders) {
            Delivery d = deliveryRepository.findByOrderId(o.getId()).orElse(null);
            User cust = userRepository.findById(o.getCustomerId()).orElse(null);
            String partnerName = null;
            String partnerPhone = null;
            if (d != null && d.getDeliveryPartnerId() != null) {
                DeliveryPartnerProfile dp = deliveryPartnerProfileRepository.findById(d.getDeliveryPartnerId()).orElse(null);
                if (dp != null) {
                    User pu = userRepository.findById(dp.getUserId()).orElse(null);
                    if (pu != null) {
                        partnerName = pu.getName();
                        partnerPhone = pu.getPhone();
                    }
                }
            }
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", d != null ? d.getId() : o.getId());
            m.put("orderId", o.getId());
            m.put("orderNumber", o.getOrderNumber());
            m.put("orderStatus", o.getStatus().name());
            m.put("status", d != null ? d.getStatus().name() : "AVAILABLE");
            m.put("customerName", cust != null ? cust.getName() : "Customer");
            m.put("customerPhone", cust != null ? cust.getPhone() : null);
            m.put("pickupAddress", d != null ? d.getPickupAddress() : vendor.getStoreName());
            m.put("dropAddress", d != null ? d.getDropAddress() : null);
            m.put("verificationCode", d != null ? d.getVerificationCode() : null);
            m.put("earnings", d != null ? d.getEarnings() : new BigDecimal("30"));
            m.put("partnerName", partnerName);
            m.put("partnerPhone", partnerPhone);
            m.put("createdAt", o.getCreatedAt());
            m.put("deliveredAt", d != null ? d.getDeliveredAt() : o.getDeliveredAt());
            result.add(m);
        }
        return result;
    }

    public List<Map<String, Object>> getBulkOrders(String userId) {
        VendorProfile vendor = getVendorByUserId(userId);
        return bulkOrderCampaignRepository.findByVendorIdOrderByCreatedAtDesc(vendor.getId())
                .stream()
                .map(c -> {
                    User creator = c.getCreatorId() != null ? userRepository.findById(c.getCreatorId()).orElse(null) : null;
                    Product prod = c.getProductId() != null ? productRepository.findById(c.getProductId()).orElse(null) : null;
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", c.getId());
                    m.put("creatorId", c.getCreatorId());
                    m.put("creatorName", creator != null ? creator.getName() : "Community Member");
                    m.put("vendorId", c.getVendorId());
                    m.put("vendorStoreName", vendor.getStoreName());
                    m.put("productId", c.getProductId());
                    m.put("productName", prod != null ? prod.getName() : "Product");
                    m.put("productUnit", prod != null ? prod.getUnit().name() : "KG");
                    m.put("targetQuantity", c.getTargetQuantity());
                    m.put("currentQuantity", c.getCurrentQuantity());
                    m.put("pricePerUnit", c.getPricePerUnit());
                    m.put("discountedPricePerUnit", c.getDiscountedPricePerUnit());
                    m.put("villageName", c.getVillageName());
                    m.put("deadline", c.getDeadline());
                    m.put("status", c.getStatus().name());
                    m.put("participantCount", c.getParticipantCount());
                    m.put("minQuantityThreshold", c.getMinQuantityThreshold());
                    m.put("isVendorAccepted", c.getIsVendorAccepted());
                    m.put("description", c.getDescription());
                    m.put("createdAt", c.getCreatedAt());
                    return m;
                })
                .collect(Collectors.toList());
    }

    public void changePassword(String userId, String currentPassword, String newPassword) {
        User user = loadUser(userId);
        if (!passwordEncoder.matches(currentPassword, user.getPasswordHash())) {
            throw new BusinessException("Current password is incorrect.");
        }
        if (newPassword == null || newPassword.length() < 6) {
            throw new BusinessException("New password must be at least 6 characters.");
        }
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    // ── Helper ────────────────────────────────────────────────────────────────

    public VendorProfile getVendorByUserId(String userId) {
        return vendorProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor profile not found for user: " + userId));
    }

    private User loadUser(String userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));
    }

    private ProductCategory loadCategory(String categoryId) {
        if (categoryId == null) return null;
        return productCategoryRepository.findById(categoryId).orElse(null);
    }
}
