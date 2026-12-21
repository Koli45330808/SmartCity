
package com.smartcity.controller;

import com.smartcity.dto.CreateOfficerRequest;
import com.smartcity.dto.OfficerResponse;
import com.smartcity.service.OfficerManagementService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/officers")
public class AdminOfficerController {

    private final OfficerManagementService officerService;

    public AdminOfficerController(
            OfficerManagementService officerService
    ) {
        this.officerService = officerService;
    }

    @PostMapping
    public ResponseEntity<OfficerResponse> createOfficer(
            @Valid @RequestBody CreateOfficerRequest request
    ) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(officerService.createOfficer(request));
    }

    @GetMapping
    public ResponseEntity<List<OfficerResponse>> getOfficers() {
        return ResponseEntity.ok(
                officerService.getOfficers()
        );
    }

    @PatchMapping("/{id}/toggle-active")
    public ResponseEntity<OfficerResponse> toggleOfficerActive(
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(
                officerService.toggleOfficerActive(id)
        );
    }
}
