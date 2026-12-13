package com.gramconnect.repository;

import com.gramconnect.entity.DeliveryPartnerProfile;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DeliveryPartnerProfileRepository extends MongoRepository<DeliveryPartnerProfile, String> {
    Optional<DeliveryPartnerProfile> findByUserId(String userId);
    long countByIsAvailableTrue();
}
