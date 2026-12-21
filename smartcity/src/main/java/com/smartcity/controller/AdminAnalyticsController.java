package com.smartcity.controller;

import com.smartcity.service.AnalyticsService;
import com.smartcity.service.AnalyticsService.AnalyticsSummary;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/analytics")
public class AdminAnalyticsController {

    private final AnalyticsService analyticsService;

    public AdminAnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping
    public ResponseEntity<AnalyticsSummary> getAnalytics(
            @RequestParam(value = "month", required = false, defaultValue = "All") String month
    ) {
        return ResponseEntity.ok(analyticsService.getAnalytics(month));
    }
}
