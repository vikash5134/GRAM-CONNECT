package com.gramconnect.repository;

import com.gramconnect.entity.BulkOrderCampaign;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface BulkOrderCampaignRepository extends MongoRepository<BulkOrderCampaign, String> {
    Page<BulkOrderCampaign> findByStatus(BulkOrderCampaign.Status status, Pageable pageable);
    Page<BulkOrderCampaign> findByVillageNameAndStatus(String villageName, BulkOrderCampaign.Status status, Pageable pageable);
    Page<BulkOrderCampaign> findByVillageName(String villageName, Pageable pageable);
    List<BulkOrderCampaign> findByVendorIdOrderByCreatedAtDesc(String vendorId);
    List<BulkOrderCampaign> findByStatusAndDeadlineBefore(BulkOrderCampaign.Status status, LocalDateTime now);
}
