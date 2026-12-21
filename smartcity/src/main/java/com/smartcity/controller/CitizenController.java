
package com.smartcity.controller;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/citizen")
public class CitizenController {

    @GetMapping("/profile")
    public Map<String, String> profile(
            Authentication authentication
    ) {
        return Map.of(
                "email", authentication.getName(),
                "message", "Citizen JWT authentication successful"
        );
    }
}
