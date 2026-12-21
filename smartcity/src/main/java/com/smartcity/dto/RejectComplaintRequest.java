
package com.smartcity.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RejectComplaintRequest(
        @NotBlank(message = "Rejection reason is required")
        @Size(max = 1000)
        String reason
) {}
