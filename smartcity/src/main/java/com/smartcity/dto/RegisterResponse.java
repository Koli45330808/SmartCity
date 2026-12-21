
package com.smartcity.dto;

public record RegisterResponse(
        Long id,
        String fullName,
        String email,
        String phone,
        String role,
        String message
) {
}
