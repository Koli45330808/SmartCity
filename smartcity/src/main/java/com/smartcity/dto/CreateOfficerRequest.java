
package com.smartcity.dto;

import jakarta.validation.constraints.*;

public record CreateOfficerRequest(
        @NotBlank String fullName,
        @NotBlank @Email String email,
        @NotBlank String phone,
        @NotBlank @Size(min = 12) String password
) {}
