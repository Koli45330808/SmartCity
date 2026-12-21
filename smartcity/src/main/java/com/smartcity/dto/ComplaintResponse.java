
package com.smartcity.dto;

import java.time.LocalDateTime;

public record ComplaintResponse(
        Long id,
        String title,
        String description,
        String category,
        String location,
        String status,
        LocalDateTime createdAt,
        String originalImagePath,
        String completionImagePath,
        String completionNotes,

        // Citizen's current GPS location
        Double citizenLatitude,
        Double citizenLongitude,

        // Actual problem location selected on map
        Double problemLatitude,
        Double problemLongitude,

        // Enriched metadata
        String priority,
        String department,
        String ward,
        String assignedOfficerName,
        String rejectionReason,
        LocalDateTime updatedAt
) {
}
