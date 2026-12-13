package com.gramconnect.service;

import com.gramconnect.entity.Notification;
import com.gramconnect.entity.User;
import com.gramconnect.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final MongoTemplate mongoTemplate;

    @Async
    public void createNotification(User user, String title, String message,
                                   Notification.Type type, String referenceId) {
        Notification notification = Notification.builder()
                .userId(user.getId())
                .title(title)
                .message(message)
                .type(type)
                .isRead(false)
                .referenceId(referenceId)
                .build();
        notification = notificationRepository.save(notification);

        try {
            messagingTemplate.convertAndSendToUser(
                    user.getId(),
                    "/queue/notifications",
                    notification
            );
        } catch (Exception e) {
            log.debug("WebSocket push failed for user {}: {}", user.getId(), e.getMessage());
        }
    }

    public List<Notification> getUserNotifications(String userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public void markAsRead(String notificationId, String userId) {
        notificationRepository.findById(notificationId).ifPresent(n -> {
            if (n.getUserId().equals(userId)) {
                n.setIsRead(true);
                notificationRepository.save(n);
            }
        });
    }

    public void markAllRead(String userId) {
        mongoTemplate.updateMulti(
                Query.query(Criteria.where("userId").is(userId).and("isRead").is(false)),
                Update.update("isRead", true),
                Notification.class
        );
    }

    public long getUnreadCount(String userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }
}
