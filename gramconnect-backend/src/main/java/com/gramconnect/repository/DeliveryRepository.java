package com.gramconnect.repository;

import com.gramconnect.entity.Delivery;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DeliveryRepository extends MongoRepository<Delivery, String> {
    List<Delivery> findByStatusOrderByCreatedAtAsc(Delivery.Status status);
    List<Delivery> findByDeliveryPartnerIdAndStatusIn(String partnerId, List<Delivery.Status> statuses);
    Page<Delivery> findByDeliveryPartnerIdAndStatus(String partnerId, Delivery.Status status, Pageable pageable);
    Optional<Delivery> findByOrderId(String orderId);
}
