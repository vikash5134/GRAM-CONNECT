package com.gramconnect.dto.order;

import com.gramconnect.entity.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class OrderDto {
    private String id;
    private String orderNumber;
    private String customerId;
    private String customerName;
    private String customerPhone;
    private String vendorId;
    private String vendorStoreName;
    private String villageName;
    private List<OrderItemDto> items;
    private Order.DeliveryType deliveryType;
    private Object deliveryAddress;
    private Order.Status status;
    private Order.PaymentMethod paymentMethod;
    private Order.PaymentStatus paymentStatus;
    private BigDecimal subtotal;
    private BigDecimal deliveryCharge;
    private BigDecimal discount;
    private BigDecimal total;
    private String notes;
    private String cancelReason;
    private LocalDateTime estimatedDeliveryTime;
    private LocalDateTime deliveredAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class OrderItemDto {
        private String id;
        private String productId;
        private String productName;
        private String unit;
        private Integer quantity;
        private BigDecimal priceAtOrder;
        private BigDecimal discountPriceAtOrder;
        private BigDecimal subtotal;
        private String imageUrl;

        public static OrderItemDto from(OrderItem item) {
            return OrderItemDto.builder()
                    .id(item.getId())
                    .productId(item.getProductId())
                    .productName(item.getProductName())
                    .unit(item.getUnit())
                    .quantity(item.getQuantity())
                    .priceAtOrder(item.getPriceAtOrder())
                    .discountPriceAtOrder(item.getDiscountPriceAtOrder())
                    .subtotal(item.getSubtotal())
                    .imageUrl(item.getImageUrl())
                    .build();
        }
    }

    public static OrderDto from(Order order, User customer, VendorProfile vendor, Address address) {
        return OrderDto.builder()
                .id(order.getId())
                .orderNumber(order.getOrderNumber())
                .customerId(order.getCustomerId())
                .customerName(customer != null ? customer.getName() : null)
                .customerPhone(customer != null ? customer.getPhone() : null)
                .vendorId(order.getVendorId())
                .vendorStoreName(vendor != null ? vendor.getStoreName() : null)
                .villageName(vendor != null ? vendor.getVillageName() : null)
                .items(order.getItems().stream().map(OrderItemDto::from).collect(Collectors.toList()))
                .deliveryType(order.getDeliveryType())
                .deliveryAddress(address)
                .status(order.getStatus())
                .paymentMethod(order.getPaymentMethod())
                .paymentStatus(order.getPaymentStatus())
                .subtotal(order.getSubtotal())
                .deliveryCharge(order.getDeliveryCharge())
                .discount(order.getDiscount())
                .total(order.getTotal())
                .notes(order.getNotes())
                .cancelReason(order.getCancelReason())
                .estimatedDeliveryTime(order.getEstimatedDeliveryTime())
                .deliveredAt(order.getDeliveredAt())
                .createdAt(order.getCreatedAt())
                .updatedAt(order.getUpdatedAt())
                .build();
    }
}
