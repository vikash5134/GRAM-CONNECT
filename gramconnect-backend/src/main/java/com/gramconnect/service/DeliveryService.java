package com.gramconnect.service;

import com.gramconnect.entity.*;
import com.gramconnect.exception.BusinessException;
import com.gramconnect.exception.ResourceNotFoundException;
import com.gramconnect.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DeliveryService {

    private final DeliveryRepository               deliveryRepository;
    private final DeliveryPartnerProfileRepository partnerProfileRepository;
    private final OrderRepository                  orderRepository;
    private final UserRepository                   userRepository;
    private final NotificationService              notificationService;

    public List<Delivery> getAvailableDeliveries() {
        return deliveryRepository.findByStatusOrderByCreatedAtAsc(Delivery.Status.AVAILABLE);
    }

    public List<Delivery> getAssignedDeliveries(String userId) {
        DeliveryPartnerProfile partner = getPartnerByUserId(userId);
        return deliveryRepository.findByDeliveryPartnerIdAndStatusIn(
                partner.getId(), List.of(Delivery.Status.ASSIGNED, Delivery.Status.PICKED_UP));
    }

    public Delivery acceptDelivery(String deliveryId, String userId) {
        DeliveryPartnerProfile partner = getPartnerByUserId(userId);
        Delivery delivery = deliveryRepository.findById(deliveryId)
                .orElseThrow(() -> new ResourceNotFoundException("Delivery", deliveryId));

        if (delivery.getStatus() != Delivery.Status.AVAILABLE)
            throw new BusinessException("This delivery is no longer available.");

        delivery.setDeliveryPartnerId(partner.getId());
        delivery.setStatus(Delivery.Status.ASSIGNED);
        delivery.setAssignedAt(LocalDateTime.now());
        delivery.setUpdatedAt(LocalDateTime.now());
        deliveryRepository.save(delivery);

        // Update order status
        orderRepository.findById(delivery.getOrderId()).ifPresent(order -> {
            order.setStatus(Order.Status.OUT_FOR_DELIVERY);
            orderRepository.save(order);
            userRepository.findById(order.getCustomerId()).ifPresent(customer ->
                    notificationService.createNotification(customer,
                            "Your order is on the way!",
                            "Order #" + order.getOrderNumber() + " has been picked up by a delivery partner.",
                            Notification.Type.DELIVERY, order.getId()));
        });
        return delivery;
    }

    public Delivery updateDeliveryStatus(String deliveryId, String statusStr,
                                          String verificationCode, String userId) {
        DeliveryPartnerProfile partner = getPartnerByUserId(userId);
        Delivery delivery = deliveryRepository.findById(deliveryId)
                .orElseThrow(() -> new ResourceNotFoundException("Delivery", deliveryId));

        if (!delivery.getDeliveryPartnerId().equals(partner.getId()))
            throw new BusinessException("You are not assigned to this delivery.");

        Delivery.Status status;
        try { status = Delivery.Status.valueOf(statusStr.toUpperCase()); }
        catch (IllegalArgumentException e) { throw new BusinessException("Invalid delivery status: " + statusStr); }

        if (status == Delivery.Status.DELIVERED) {
            if (verificationCode == null || !verificationCode.equals(delivery.getVerificationCode()))
                throw new BusinessException("Invalid verification code.");

            delivery.setDeliveredAt(LocalDateTime.now());
            partner.setTotalDeliveries(partner.getTotalDeliveries() + 1);
            partner.setTotalEarnings(partner.getTotalEarnings().add(delivery.getEarnings()));
            partnerProfileRepository.save(partner);

            orderRepository.findById(delivery.getOrderId()).ifPresent(order -> {
                order.setStatus(Order.Status.DELIVERED);
                order.setDeliveredAt(LocalDateTime.now());
                orderRepository.save(order);
                userRepository.findById(order.getCustomerId()).ifPresent(customer ->
                        notificationService.createNotification(customer, "Order Delivered!",
                                "Your order #" + order.getOrderNumber() + " has been delivered successfully.",
                                Notification.Type.ORDER, order.getId()));
            });
        } else if (status == Delivery.Status.PICKED_UP) {
            delivery.setPickedUpAt(LocalDateTime.now());
        }

        delivery.setStatus(status);
        delivery.setUpdatedAt(LocalDateTime.now());
        return deliveryRepository.save(delivery);
    }

    public void updateLocation(String deliveryId, BigDecimal latitude, BigDecimal longitude, String userId) {
        DeliveryPartnerProfile partner = getPartnerByUserId(userId);
        Delivery delivery = deliveryRepository.findById(deliveryId)
                .orElseThrow(() -> new ResourceNotFoundException("Delivery", deliveryId));
        if (!delivery.getDeliveryPartnerId().equals(partner.getId()))
            throw new BusinessException("You are not assigned to this delivery.");
        partner.setCurrentLatitude(latitude);
        partner.setCurrentLongitude(longitude);
        partnerProfileRepository.save(partner);
    }

    public BigDecimal getTodayEarnings(String userId) {
        DeliveryPartnerProfile partner = getPartnerByUserId(userId);
        LocalDateTime start = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0).withNano(0);
        return deliveryRepository.findByDeliveryPartnerIdAndStatus(
                partner.getId(), Delivery.Status.DELIVERED,
                org.springframework.data.domain.PageRequest.of(0, Integer.MAX_VALUE)).stream()
                .filter(d -> d.getDeliveredAt() != null && d.getDeliveredAt().isAfter(start))
                .map(Delivery::getEarnings)
                .filter(java.util.Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private DeliveryPartnerProfile getPartnerByUserId(String userId) {
        return partnerProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Delivery partner profile not found"));
    }
}
