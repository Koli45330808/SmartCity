
package com.smartcity.dto;

import java.time.LocalDateTime;

public record AdminComplaintResponse(
        Long id,
        String title,
        String description,
        String category,
        String location,
        String status,
        LocalDateTime createdAt,
        Long assignedOfficerId,
        String assignedOfficerName,
        String rejectionReason,
        String originalImagePath,
        String completionImagePath,
        String completionNotes,
        LocalDateTime completionSubmittedAt,
        String completionReviewReason,
        LocalDateTime completionApprovedAt,
        String adminResubmissionNotes,

        // Citizen's current GPS location
        Double citizenLatitude,
        Double citizenLongitude,

        // Actual problem location
        Double problemLatitude,
        Double problemLongitude,

        // Enriched metadata
        String priority,
        String department,
        String ward,
        String citizenName,
        LocalDateTime updatedAt
) {
}
