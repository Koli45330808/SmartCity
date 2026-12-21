
package com.smartcity.service;

import com.smartcity.entity.Complaint;
import com.smartcity.entity.Notification;
import com.smartcity.entity.User;
import com.smartcity.enums.Role;
import com.smartcity.repository.NotificationRepository;
import com.smartcity.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(
            NotificationRepository notificationRepository,
            UserRepository userRepository) {

        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    // Existing notification method
    @Transactional
    public Notification createNotification(
            User user,
            Complaint complaint,
            String title,
            String message,
            String type) {

        Notification notification = new Notification();

        notification.setUser(user);
        notification.setComplaint(complaint);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setType(type);

        return notificationRepository.save(notification);
    }

    // NEW: Broadcast announcement to all active citizens
    @Transactional
    public int broadcastAnnouncement(
            String title,
            String message,
            String category) {

        List<User> citizens =
                userRepository.findByRoleAndActiveTrue(Role.CITIZEN);

        if (citizens.isEmpty()) {
            return 0;
        }

        String notificationType = "ANNOUNCEMENT_" + category;

        List<Notification> notifications = citizens.stream()
                .map(citizen -> {
                    Notification notification = new Notification();

                    notification.setUser(citizen);
                    notification.setComplaint(null);
                    notification.setTitle(title);
                    notification.setMessage(message);
                    notification.setType(notificationType);

                    return notification;
                })
                .toList();

        notificationRepository.saveAll(notifications);

        return notifications.size();
    }

    // Get logged-in user's notifications
    @Transactional(readOnly = true)
    public List<Notification> getMyNotifications(Long userId) {

        return notificationRepository
                .findByUserIdOrderByCreatedAtDesc(userId);
    }

    // Get unread count
    @Transactional(readOnly = true)
    public long getUnreadCount(Long userId) {

        return notificationRepository
                .countByUserIdAndReadFalse(userId);
    }

    // Mark one notification as read
    @Transactional
    public void markAsRead(Long notificationId, Long userId) {

        Notification notification = notificationRepository
                .findByIdAndUserId(notificationId, userId)
                .orElseThrow(() ->
                        new RuntimeException("Notification not found"));

        notification.setRead(true);

        notificationRepository.save(notification);
    }

    // Mark all notifications as read
    @Transactional
    public void markAllAsRead(Long userId) {

        List<Notification> notifications =
                notificationRepository
                        .findByUserIdOrderByCreatedAtDesc(userId);

        for (Notification notification : notifications) {
            notification.setRead(true);
        }

        notificationRepository.saveAll(notifications);
    }
}
