package com.gramconnect.service;

import com.gramconnect.dto.PageResponse;
import com.gramconnect.dto.order.OrderDto;
import com.gramconnect.dto.order.PlaceOrderRequest;
import com.gramconnect.entity.*;
import com.gramconnect.exception.BusinessException;
import com.gramconnect.exception.ResourceNotFoundException;
import com.gramconnect.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.atomic.AtomicLong;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderService {

    private final OrderRepository              orderRepository;
    private final ProductRepository            productRepository;
    private final VendorProfileRepository      vendorProfileRepository;
    private final AddressRepository            addressRepository;
    private final InventoryTransactionRepository inventoryTransactionRepository;
    private final DeliveryRepository           deliveryRepository;
    private final NotificationService          notificationService;
    private final UserRepository               userRepository;
    private final MongoTemplate                mongoTemplate;

    private static final AtomicLong orderCounter = new AtomicLong(1000);

    public OrderDto placeOrder(String customerId, PlaceOrderRequest request) {
        User customer = userRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("User", customerId));
        VendorProfile vendor = vendorProfileRepository.findById(request.getVendorId())
                .orElseThrow(() -> new ResourceNotFoundException("Vendor", request.getVendorId()));

        if (!Boolean.TRUE.equals(vendor.getIsVerified()) || !Boolean.TRUE.equals(vendor.getIsActive()))
            throw new BusinessException("This vendor is not currently accepting orders.");

        Address deliveryAddress = null;
        if (request.getDeliveryType() == Order.DeliveryType.DELIVERY) {
            if (request.getDeliveryAddressId() == null)
                throw new BusinessException("Delivery address is required for home delivery.");
            deliveryAddress = addressRepository.findById(request.getDeliveryAddressId())
                    .filter(a -> a.getUserId().equals(customerId))
                    .orElseThrow(() -> new BusinessException("Invalid delivery address."));
        }

        List<OrderItem> orderItems = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;

        for (PlaceOrderRequest.OrderItemRequest itemReq : request.getItems()) {
            Product product = productRepository.findById(itemReq.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product", itemReq.getProductId()));

            if (!product.getVendorId().equals(vendor.getId()))
                throw new BusinessException("Product " + product.getName() + " does not belong to this vendor.");
            if (!Boolean.TRUE.equals(product.getIsActive()) || !Boolean.TRUE.equals(product.getIsAvailable()))
                throw new BusinessException("Product '" + product.getName() + "' is currently unavailable.");

            // Atomic stock decrement
            int updated = decrementStock(product.getId(), itemReq.getQuantity());
            if (updated == 0)
                throw new BusinessException("Insufficient stock for '" + product.getName() + "'.");

            BigDecimal unitPrice = product.getDiscountPrice() != null ? product.getDiscountPrice() : product.getPrice();
            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(itemReq.getQuantity()));
            subtotal = subtotal.add(lineTotal);

            String imageUrl = product.getImages().isEmpty() ? null : product.getImages().get(0).getImageUrl();

            orderItems.add(OrderItem.builder()
                    .id(UUID.randomUUID().toString())
                    .productId(product.getId())
                    .productName(product.getName())
                    .unit(product.getUnit().name())
                    .quantity(itemReq.getQuantity())
                    .priceAtOrder(product.getPrice())
                    .discountPriceAtOrder(product.getDiscountPrice())
                    .subtotal(lineTotal)
                    .imageUrl(imageUrl)
                    .build());

            int stockBefore = product.getStockQuantity() + itemReq.getQuantity();
            inventoryTransactionRepository.save(InventoryTransaction.builder()
                    .productId(product.getId())
                    .type(InventoryTransaction.Type.ORDER_RESERVE)
                    .quantity(itemReq.getQuantity())
                    .stockBefore(stockBefore).stockAfter(product.getStockQuantity())
                    .referenceType("ORDER").notes("Reserved for order")
                    .createdById(customerId).build());
        }

        BigDecimal deliveryCharge = request.getDeliveryType() == Order.DeliveryType.DELIVERY
                ? (subtotal.compareTo(new BigDecimal("500")) >= 0 ? BigDecimal.ZERO : new BigDecimal("30"))
                : BigDecimal.ZERO;

        String suffix = UUID.randomUUID().toString().replace("-", "").substring(0, 4).toUpperCase();
        String orderNumber = "GC" + DateTimeFormatter.ofPattern("yyyyMMdd").format(LocalDateTime.now())
                + "-" + String.format("%04d", orderCounter.incrementAndGet() % 10000) + suffix;

        Order order = Order.builder()
                .orderNumber(orderNumber)
                .customerId(customerId)
                .vendorId(vendor.getId())
                .deliveryAddressId(deliveryAddress != null ? deliveryAddress.getId() : null)
                .deliveryType(request.getDeliveryType())
                .status(Order.Status.PENDING)
                .paymentMethod(request.getPaymentMethod())
                .paymentStatus(request.getPaymentMethod() == Order.PaymentMethod.CASH_ON_DELIVERY
                        ? Order.PaymentStatus.PENDING : Order.PaymentStatus.INITIATED)
                .subtotal(subtotal)
                .deliveryCharge(deliveryCharge)
                .discount(BigDecimal.ZERO)
                .total(subtotal.add(deliveryCharge))
                .notes(request.getNotes())
                .items(orderItems)
                .build();
        order = orderRepository.save(order);

        if (order.getDeliveryType() == Order.DeliveryType.DELIVERY) {
            String pickupAddr = vendor.getStoreName() + ", " + vendor.getVillageName() + ", " + vendor.getDistrict();
            String dropAddr = deliveryAddress != null
                    ? deliveryAddress.getDoorNo() + ", " + deliveryAddress.getStreet()
                      + ", " + deliveryAddress.getVillageName() + " - " + deliveryAddress.getPincode()
                    : "N/A";
            deliveryRepository.save(Delivery.builder()
                    .orderId(order.getId())
                    .status(Delivery.Status.AVAILABLE)
                    .pickupAddress(pickupAddr).dropAddress(dropAddr)
                    .earnings(new BigDecimal("30"))
                    .verificationCode(String.valueOf((int)(Math.random() * 9000) + 1000))
                    .build());
        }

        User vendorUser = userRepository.findById(vendor.getUserId()).orElse(null);
        if (vendorUser != null) {
            notificationService.createNotification(vendorUser, "New Order Received!",
                    "Order #" + order.getOrderNumber() + " from " + customer.getName() + " — ₹" + order.getTotal(),
                    Notification.Type.ORDER, order.getId());
        }

        log.info("Order {} placed by customer {}", order.getOrderNumber(), customerId);
        return OrderDto.from(order, customer, vendor, deliveryAddress);
    }

    public OrderDto updateOrderStatus(String orderId, String newStatus, String vendorUserId, String reason) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", orderId));
        VendorProfile vendor = vendorProfileRepository.findByUserId(vendorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor profile", vendorUserId));

        if (!order.getVendorId().equals(vendor.getId()))
            throw new BusinessException("You are not authorized to update this order.");

        Order.Status status;
        try { status = Order.Status.valueOf(newStatus.toUpperCase()); }
        catch (IllegalArgumentException e) { throw new BusinessException("Invalid order status: " + newStatus); }

        validateStatusTransition(order.getStatus(), status);
        order.setStatus(status);
        if (reason != null) order.setCancelReason(reason);
        if (status == Order.Status.DELIVERED) order.setDeliveredAt(LocalDateTime.now());
        if (status == Order.Status.REJECTED || status == Order.Status.CANCELLED) restoreStock(order);
        order = orderRepository.save(order);

        User customer = userRepository.findById(order.getCustomerId()).orElse(null);
        if (customer != null) {
            notificationService.createNotification(customer, "Order Update",
                    "Your order #" + order.getOrderNumber() + " is now " + status.name().replace("_", " "),
                    Notification.Type.ORDER, order.getId());
        }
        return OrderDto.from(order, customer, vendor, loadAddress(order.getDeliveryAddressId()));
    }

    public OrderDto cancelOrder(String orderId, String customerId, String reason) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", orderId));
        if (!order.getCustomerId().equals(customerId))
            throw new BusinessException("You can only cancel your own orders.");
        if (order.getStatus() != Order.Status.PENDING && order.getStatus() != Order.Status.ACCEPTED)
            throw new BusinessException("Order can only be cancelled before preparation begins.");

        order.setStatus(Order.Status.CANCELLED);
        order.setCancelReason(reason);
        restoreStock(order);
        order = orderRepository.save(order);

        VendorProfile vendor = vendorProfileRepository.findById(order.getVendorId()).orElse(null);
        if (vendor != null) {
            User vendorUser = userRepository.findById(vendor.getUserId()).orElse(null);
            if (vendorUser != null) {
                notificationService.createNotification(vendorUser, "Order Cancelled",
                        "Order #" + order.getOrderNumber() + " was cancelled by customer.",
                        Notification.Type.ORDER, order.getId());
            }
        }
        User customer = userRepository.findById(customerId).orElse(null);
        return OrderDto.from(order, customer, vendor, loadAddress(order.getDeliveryAddressId()));
    }

    public PageResponse<OrderDto> getCustomerOrders(String customerId, String status, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Order> pg;
        if (status != null && !status.isBlank()) {
            Order.Status parsedStatus;
            try {
                parsedStatus = Order.Status.valueOf(status.toUpperCase());
            } catch (IllegalArgumentException e) {
                throw new BusinessException("Invalid order status: " + status);
            }
            pg = orderRepository.findByCustomerIdAndStatusOrderByCreatedAtDesc(customerId, parsedStatus, pageable);
        } else {
            pg = orderRepository.findByCustomerIdOrderByCreatedAtDesc(customerId, pageable);
        }
        User customer = userRepository.findById(customerId).orElse(null);
        return PageResponse.from(pg.map(o -> OrderDto.from(
                o,
                customer,
                vendorProfileRepository.findById(o.getVendorId()).orElse(null),
                loadAddress(o.getDeliveryAddressId())
        )));
    }

    public OrderDto getOrderById(String orderId, String userId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", orderId));
        boolean isCustomer = order.getCustomerId().equals(userId);
        boolean isVendor   = vendorProfileRepository.findByUserId(userId)
                .map(v -> v.getId().equals(order.getVendorId())).orElse(false);
        if (!isCustomer && !isVendor)
            throw new BusinessException("You are not authorized to view this order.");
        return OrderDto.from(order,
                userRepository.findById(order.getCustomerId()).orElse(null),
                vendorProfileRepository.findById(order.getVendorId()).orElse(null),
                loadAddress(order.getDeliveryAddressId()));
    }

    public PageResponse<OrderDto> getVendorOrders(String vendorUserId, String status, int page, int size) {
        VendorProfile vendor = vendorProfileRepository.findByUserId(vendorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor profile", vendorUserId));
        Page<Order> pg = status != null && !status.isBlank()
                ? orderRepository.findByVendorIdAndStatus(vendor.getId(),
                        Order.Status.valueOf(status.toUpperCase()), PageRequest.of(page, size, Sort.by("createdAt").descending()))
                : orderRepository.findByVendorId(vendor.getId(),
                        PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return PageResponse.from(pg.map(o -> OrderDto.from(
                o,
                userRepository.findById(o.getCustomerId()).orElse(null),
                vendor,
                loadAddress(o.getDeliveryAddressId())
        )));
    }

    private void validateStatusTransition(Order.Status current, Order.Status next) {
        boolean valid = switch (current) {
            case PENDING          -> next == Order.Status.ACCEPTED || next == Order.Status.REJECTED;
            case ACCEPTED         -> next == Order.Status.PREPARING || next == Order.Status.CANCELLED;
            case PREPARING        -> next == Order.Status.READY_FOR_PICKUP;
            case READY_FOR_PICKUP -> next == Order.Status.OUT_FOR_DELIVERY || next == Order.Status.DELIVERED;
            case OUT_FOR_DELIVERY -> next == Order.Status.DELIVERED;
            default -> false;
        };
        if (!valid) throw new BusinessException("Invalid status transition from " + current + " to " + next);
    }

    private void restoreStock(Order order) {
        for (OrderItem item : order.getItems()) {
            mongoTemplate.updateFirst(
                    Query.query(Criteria.where("_id").is(item.getProductId())),
                    new Update().inc("stockQuantity", item.getQuantity()),
                    Product.class);
            inventoryTransactionRepository.save(InventoryTransaction.builder()
                    .productId(item.getProductId())
                    .type(InventoryTransaction.Type.ORDER_CANCEL)
                    .quantity(item.getQuantity())
                    .stockBefore(0).stockAfter(item.getQuantity())
                    .referenceId(order.getId()).referenceType("ORDER_CANCEL")
                    .notes("Stock restored due to cancellation/rejection").build());
        }
    }

    /** Atomic stock decrement — returns 1 if successful, 0 if insufficient. */
    private int decrementStock(String productId, int qty) {
        var result = mongoTemplate.updateFirst(
                Query.query(Criteria.where("_id").is(productId).and("stockQuantity").gte(qty)),
                new Update().inc("stockQuantity", -qty),
                Product.class);
        return (int) result.getModifiedCount();
    }

    private Address loadAddress(String id) {
        if (id == null) return null;
        return addressRepository.findById(id).orElse(null);
    }
}
