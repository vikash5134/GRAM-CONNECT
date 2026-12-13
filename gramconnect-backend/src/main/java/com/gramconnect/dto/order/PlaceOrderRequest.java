package com.gramconnect.dto.order;

import com.gramconnect.entity.Order;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.util.List;

@Data
public class PlaceOrderRequest {
    @NotBlank private String vendorId;

    @NotEmpty @Valid
    private List<OrderItemRequest> items;

    @NotNull private Order.DeliveryType deliveryType;
    private String deliveryAddressId;

    @NotNull private Order.PaymentMethod paymentMethod;
    private String notes;

    @Data
    public static class OrderItemRequest {
        @NotBlank private String productId;
        @Min(1) private Integer quantity;
    }
}
