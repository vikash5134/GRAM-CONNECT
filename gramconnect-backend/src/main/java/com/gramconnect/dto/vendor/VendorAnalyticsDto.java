package com.gramconnect.dto.vendor;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class VendorAnalyticsDto {
    private BigDecimal todayRevenue;
    private long totalOrders;
    private long pendingOrders;
    private long productsInStock;
    private long lowStockAlerts;
    private BigDecimal outstandingCredit;
    private List<MonthlyRevenue> monthlyRevenue;
    private List<TopProduct> topProducts;
    private List<OrderStatusCount> orderStatusBreakdown;
    private List<WeeklyOrder> weeklyOrders;

    @Data @AllArgsConstructor @NoArgsConstructor
    public static class MonthlyRevenue {
        private String month;
        private BigDecimal revenue;
    }

    @Data @AllArgsConstructor @NoArgsConstructor
    public static class TopProduct {
        private String productName;
        private long soldQuantity;
        private BigDecimal revenue;
    }

    @Data @AllArgsConstructor @NoArgsConstructor
    public static class OrderStatusCount {
        private String status;
        private long count;
    }

    @Data @AllArgsConstructor @NoArgsConstructor
    public static class WeeklyOrder {
        private String day;
        private long orders;
    }
}
