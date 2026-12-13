package com.gramconnect.repository;

import com.gramconnect.entity.ProductCategory;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductCategoryRepository extends MongoRepository<ProductCategory, String> {
    List<ProductCategory> findByIsActiveTrueOrderByDisplayOrderAsc();
    Optional<ProductCategory> findByName(String name);
    Optional<ProductCategory> findByNameIgnoreCase(String name);
}
