package com.gramconnect.repository;

import com.gramconnect.entity.VendorCategory;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VendorCategoryRepository extends MongoRepository<VendorCategory, String> {
    List<VendorCategory> findByIsActiveTrueOrderByNameAsc();
    Optional<VendorCategory> findByName(String name);
}
