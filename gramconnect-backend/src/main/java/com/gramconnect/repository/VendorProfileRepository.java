package com.gramconnect.repository;

import com.gramconnect.entity.VendorProfile;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VendorProfileRepository extends MongoRepository<VendorProfile, String> {
    Optional<VendorProfile> findByUserId(String userId);
    boolean existsByUserId(String userId);

    // Filtering is done in service layer via MongoTemplate for flexibility
    List<VendorProfile> findByIsVerifiedTrueAndIsActiveTrue();
    Page<VendorProfile> findByIsVerifiedTrueAndIsActiveTrue(Pageable pageable);
    List<VendorProfile> findByIsVerifiedFalseAndIsActiveTrue();

    long countByIsVerifiedTrue();
    long countByIsVerifiedFalse();

    List<VendorProfile> findTop8ByIsVerifiedTrueAndIsActiveTrueOrderByReviewCountDesc();
}
