
package com.smartcity.controller;

import com.smartcity.dto.ComplaintRequest;
import com.smartcity.dto.ComplaintResponse;
import com.smartcity.service.ComplaintService;
import com.smartcity.service.ImageStorageService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/citizen/complaints")
public class ComplaintController {

    private final ComplaintService complaintService;
    private final ImageStorageService imageStorageService;

    public ComplaintController(
            ComplaintService complaintService,
            ImageStorageService imageStorageService
    ) {
        this.complaintService = complaintService;
        this.imageStorageService = imageStorageService;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ComplaintResponse> createComplaint(
            @RequestPart("complaint") @Valid ComplaintRequest request,
            @RequestPart(value = "image", required = false) MultipartFile image,
            Authentication authentication
    ) {
        String imagePath = null;

        if (image != null && !image.isEmpty()) {
            imagePath = imageStorageService.saveImage(image);
        }

        ComplaintResponse response = complaintService.createComplaint(
                request,
                authentication.getName(),
                imagePath
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<ComplaintResponse>> getMyComplaints(
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                complaintService.getMyComplaints(authentication.getName())
        );
    }

    @PostMapping("/{id}/confirm-resolution")
    public ResponseEntity<ComplaintResponse> confirmResolution(
            @PathVariable Long id,
            @RequestBody ResolutionRequest request,
            Authentication authentication
    ) {
        ComplaintResponse response =
                complaintService.confirmResolution(
                        id,
                        request.resolved(),
                        authentication.getName()
                );

        return ResponseEntity.ok(response);
    }

    public record ResolutionRequest(boolean resolved) {}
}
