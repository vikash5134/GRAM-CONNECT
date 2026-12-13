package com.gramconnect.service;

import com.gramconnect.dto.PageResponse;
import com.gramconnect.entity.*;
import com.gramconnect.exception.BusinessException;
import com.gramconnect.exception.ResourceNotFoundException;
import com.gramconnect.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BulkOrderService {

    private final BulkOrderCampaignRepository    campaignRepository;
    private final BulkOrderParticipantRepository participantRepository;
    private final ProductRepository              productRepository;
    private final VendorProfileRepository        vendorProfileRepository;
    private final UserRepository                 userRepository;
    private final NotificationService            notificationService;

    public PageResponse<BulkOrderCampaign> getCampaigns(String villageName, String statusStr,
                                                          int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        BulkOrderCampaign.Status status = statusStr != null && !statusStr.isBlank()
                ? BulkOrderCampaign.Status.valueOf(statusStr.toUpperCase()) : null;

        Page<BulkOrderCampaign> pg;
        if (villageName != null && !villageName.isBlank() && status != null) {
            pg = campaignRepository.findByVillageNameAndStatus(villageName, status, pageable);
        } else if (villageName != null && !villageName.isBlank()) {
            pg = campaignRepository.findByVillageName(villageName, pageable);
        } else if (status != null) {
            pg = campaignRepository.findByStatus(status, pageable);
        } else {
            pg = campaignRepository.findAll(pageable);
        }
        return PageResponse.from(pg);
    }

    public BulkOrderCampaign getCampaign(String id) {
        return campaignRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Campaign", id));
    }

    public BulkOrderCampaign createCampaign(String creatorId, String productId, String vendorId,
                                              BigDecimal targetQty, BigDecimal minThreshold,
                                              LocalDateTime deadline, String description) {
        userRepository.findById(creatorId)
                .orElseThrow(() -> new ResourceNotFoundException("User", creatorId));
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", productId));
        VendorProfile vendor = vendorProfileRepository.findById(vendorId)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor", vendorId));

        if (deadline.isBefore(LocalDateTime.now().plusHours(1)))
            throw new BusinessException("Campaign deadline must be at least 1 hour from now.");

        return campaignRepository.save(BulkOrderCampaign.builder()
                .creatorId(creatorId).vendorId(vendorId).productId(productId)
                .targetQuantity(targetQty).currentQuantity(BigDecimal.ZERO)
                .minQuantityThreshold(minThreshold != null ? minThreshold : BigDecimal.ONE)
                .pricePerUnit(product.getDiscountPrice() != null ? product.getDiscountPrice() : product.getPrice())
                .villageName(vendor.getVillageName())
                .deadline(deadline).description(description)
                .status(BulkOrderCampaign.Status.ACTIVE)
                .build());
    }

    public BulkOrderParticipant joinCampaign(String campaignId, String userId, BigDecimal quantity) {
        BulkOrderCampaign campaign = campaignRepository.findById(campaignId)
                .orElseThrow(() -> new ResourceNotFoundException("Campaign", campaignId));
        if (campaign.getStatus() != BulkOrderCampaign.Status.ACTIVE)
            throw new BusinessException("This campaign is no longer active.");
        if (campaign.getDeadline().isBefore(LocalDateTime.now()))
            throw new BusinessException("This campaign has expired.");
        if (participantRepository.existsByCampaignIdAndUserId(campaignId, userId))
            throw new BusinessException("You have already joined this campaign.");

        participantRepository.save(BulkOrderParticipant.builder()
                .campaignId(campaignId).userId(userId).quantity(quantity).build());

        campaign.setCurrentQuantity(campaign.getCurrentQuantity().add(quantity));
        campaign.setParticipantCount(campaign.getParticipantCount() + 1);

        if (campaign.getCurrentQuantity().compareTo(campaign.getTargetQuantity()) >= 0) {
            campaign.setStatus(BulkOrderCampaign.Status.COMPLETED);
            userRepository.findById(vendorProfileRepository.findById(campaign.getVendorId())
                    .map(VendorProfile::getUserId).orElse("")).ifPresent(vendorUser ->
                    notificationService.createNotification(vendorUser, "Bulk Order Target Reached!",
                            "Campaign reached its target.", Notification.Type.BULK_ORDER, campaign.getId()));
        }
        campaignRepository.save(campaign);
        return participantRepository.findByCampaignIdAndUserId(campaignId, userId)
                .orElseThrow(() -> new BusinessException("Failed to join campaign."));
    }

    public void leaveCampaign(String campaignId, String userId) {
        BulkOrderCampaign campaign = campaignRepository.findById(campaignId)
                .orElseThrow(() -> new ResourceNotFoundException("Campaign", campaignId));
        if (campaign.getStatus() != BulkOrderCampaign.Status.ACTIVE)
            throw new BusinessException("Cannot leave a completed or cancelled campaign.");

        BulkOrderParticipant participant = participantRepository.findByCampaignIdAndUserId(campaignId, userId)
                .orElseThrow(() -> new BusinessException("You are not a participant in this campaign."));

        campaign.setCurrentQuantity(campaign.getCurrentQuantity().subtract(participant.getQuantity()));
        campaign.setParticipantCount(Math.max(0, campaign.getParticipantCount() - 1));
        campaignRepository.save(campaign);
        participantRepository.delete(participant);
    }

    public BulkOrderCampaign vendorAccept(String campaignId, String vendorUserId) {
        VendorProfile vendor = vendorProfileRepository.findByUserId(vendorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor profile not found"));
        BulkOrderCampaign campaign = campaignRepository.findById(campaignId)
                .orElseThrow(() -> new ResourceNotFoundException("Campaign", campaignId));
        if (!campaign.getVendorId().equals(vendor.getId()))
            throw new BusinessException("You are not the vendor for this campaign.");

        campaign.setIsVendorAccepted(true);
        BulkOrderCampaign savedCampaign = campaignRepository.save(campaign);

        for (BulkOrderParticipant p : participantRepository.findByCampaignId(campaignId)) {
            userRepository.findById(p.getUserId()).ifPresent(u ->
                    notificationService.createNotification(u, "Bulk Order Accepted!",
                            "The vendor has accepted the bulk order.", Notification.Type.BULK_ORDER, savedCampaign.getId()));
        }
        return savedCampaign;
    }

    public List<BulkOrderParticipant> getParticipants(String campaignId) {
        return participantRepository.findByCampaignId(campaignId);
    }

    @Scheduled(fixedRate = 300000)
    public void expireCampaigns() {
        campaignRepository.findByStatusAndDeadlineBefore(BulkOrderCampaign.Status.ACTIVE, LocalDateTime.now())
                .forEach(c -> { c.setStatus(BulkOrderCampaign.Status.EXPIRED); campaignRepository.save(c); });
    }
}
