
package com.smartcity.controller;

import com.smartcity.service.NotificationService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/announcements")
public class AnnouncementController {

    private final NotificationService notificationService;

    public AnnouncementController(
            NotificationService notificationService) {

        this.notificationService = notificationService;
    }

    @PostMapping
    public ResponseEntity<AnnouncementResponse> sendAnnouncement(
            @Valid @RequestBody AnnouncementRequest request) {

        int totalCitizens =
                notificationService.broadcastAnnouncement(
                        request.title().trim(),
                        request.message().trim(),
                        request.category()
                );

        AnnouncementResponse response =
                new AnnouncementResponse(
                        "Announcement sent successfully",
                        totalCitizens
                );

        return ResponseEntity.ok(response);
    }

    public record AnnouncementRequest(

            @NotBlank(message = "Title is required")
            @Size(max = 150, message = "Title cannot exceed 150 characters")
            String title,

            @NotBlank(message = "Message is required")
            @Size(max = 1000, message = "Message cannot exceed 1000 characters")
            String message,

            @NotBlank(message = "Category is required")
            String category

    ) {}

    public record AnnouncementResponse(
            String message,
            int totalCitizensNotified
    ) {}
}
