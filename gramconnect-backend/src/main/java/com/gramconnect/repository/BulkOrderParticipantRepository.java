package com.gramconnect.repository;

import com.gramconnect.entity.BulkOrderParticipant;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BulkOrderParticipantRepository extends MongoRepository<BulkOrderParticipant, String> {
    List<BulkOrderParticipant> findByCampaignId(String campaignId);
    Optional<BulkOrderParticipant> findByCampaignIdAndUserId(String campaignId, String userId);
    boolean existsByCampaignIdAndUserId(String campaignId, String userId);
}
