package com.gramconnect.repository;

import com.gramconnect.entity.Village;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VillageRepository extends MongoRepository<Village, String> {
    List<Village> findByIsActiveTrueOrderByNameAsc();
    Optional<Village> findByNameAndDistrict(String name, String district);
    long countByIsActiveTrue();
}
