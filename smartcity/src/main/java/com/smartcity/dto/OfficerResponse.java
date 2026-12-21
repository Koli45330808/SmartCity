
package com.smartcity.dto;

public record OfficerResponse(
        Long id,
        String fullName,
        String email,
        String phone,
        Boolean active,
        long assignedCount,
        long inProgressCount,
        long completedCount
) {}
