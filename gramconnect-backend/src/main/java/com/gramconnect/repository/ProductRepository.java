package com.gramconnect.repository;

import com.gramconnect.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductRepository extends MongoRepository<Product, String> {

    // Filtered marketplace search is handled via MongoTemplate in service layer
    Page<Product> findByIsActiveTrueAndIsAvailableTrue(Pageable pageable);

    Page<Product> findByVendorId(String vendorId, Pageable pageable);
    List<Product> findByVendorIdAndIsActiveTrue(String vendorId);

    long countByVendorIdAndIsActiveTrue(String vendorId);
    long countByVendorIdAndStockQuantityGreaterThan(String vendorId, int quantity);

    List<Product> findByVendorIdAndStockQuantityLessThanEqualAndIsActiveTrue(
            String vendorId, int threshold);

    List<Product> findTop10ByIsActiveTrueAndIsAvailableTrueOrderByReviewCountDesc();
}
