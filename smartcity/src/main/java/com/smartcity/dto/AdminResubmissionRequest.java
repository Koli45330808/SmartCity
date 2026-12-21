
package com.smartcity.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AdminResubmissionRequest(

        @NotBlank(message = "Admin instructions are required")
        @Size(max = 2000, message = "Instructions must not exceed 2000 characters")
        String notes

) {}
