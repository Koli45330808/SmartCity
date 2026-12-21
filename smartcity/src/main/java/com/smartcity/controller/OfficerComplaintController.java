
package com.smartcity.controller;

import com.smartcity.dto.AdminComplaintResponse;
import com.smartcity.service.ImageStorageService;
import com.smartcity.service.OfficerComplaintService;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/officer/complaints")
public class OfficerComplaintController {

    private final OfficerComplaintService complaintService;
    private final ImageStorageService imageStorageService;

    public OfficerComplaintController(
            OfficerComplaintService complaintService,
            ImageStorageService imageStorageService
    ) {
        this.complaintService = complaintService;
        this.imageStorageService = imageStorageService;
    }

    // GET assigned jobs
    @GetMapping
    public ResponseEntity<List<AdminComplaintResponse>> getMyJobs(
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                complaintService.getMyJobs(authentication.getName())
        );
    }

    // PATCH start job
    @PatchMapping("/{id}/start")
    public ResponseEntity<AdminComplaintResponse> startJob(
            @PathVariable Long id,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                complaintService.startJob(
                        id,
                        authentication.getName()
                )
        );
    }

    // POST completion photo and notes
    @PostMapping(
            value = "/{id}/completion",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<AdminComplaintResponse> submitCompletion(
            @PathVariable Long id,
            @RequestParam("image") MultipartFile image,
            @RequestParam("notes") String notes,
            Authentication authentication
    ) {

        // Save the uploaded completion photo
        String imagePath = imageStorageService.saveImage(image);

        // Submit completion for admin review
        AdminComplaintResponse response =
                complaintService.submitCompletion(
                        id,
                        authentication.getName(),
                        imagePath,
                        notes
                );

        return ResponseEntity.ok(response);
    }
}
