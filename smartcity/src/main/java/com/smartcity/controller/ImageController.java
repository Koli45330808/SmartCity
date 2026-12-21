
package com.smartcity.controller;

import com.smartcity.entity.Complaint;
import com.smartcity.entity.User;
import com.smartcity.enums.Role;
import com.smartcity.repository.ComplaintRepository;
import com.smartcity.repository.UserRepository;
import com.smartcity.service.ImageStorageService;

import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import org.springframework.http.HttpStatus;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

@RestController
@RequestMapping("/api/images")
public class ImageController {

    private final ImageStorageService imageStorageService;
    private final ComplaintRepository complaintRepository;
    private final UserRepository userRepository;

    public ImageController(
            ImageStorageService imageStorageService,
            ComplaintRepository complaintRepository,
            UserRepository userRepository
    ) {
        this.imageStorageService = imageStorageService;
        this.complaintRepository = complaintRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/{fileName}")
    public ResponseEntity<Resource> getImage(
            @PathVariable String fileName,
            Authentication authentication
    ) throws IOException {

        // Find the complaint associated with this image
        Complaint complaint = complaintRepository
                .findByOriginalImagePathOrCompletionImagePath(
                        fileName,
                        fileName
                )
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Image not found"
                ));

        // Load logged-in user
        User user = userRepository.findByEmail(
                authentication.getName()
        ).orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "User not found"
        ));

        // Check whether user can access this complaint
        boolean authorized = false;

        if (user.getRole() == Role.MUNICIPAL_ADMIN) {
            authorized = true;
        }

        if (user.getRole() == Role.CITIZEN
                && complaint.getCitizen().getId()
                .equals(user.getId())) {
            authorized = true;
        }

        if (user.getRole() == Role.FIELD_OFFICER
                && complaint.getAssignedOfficer() != null
                && complaint.getAssignedOfficer().getId()
                .equals(user.getId())) {
            authorized = true;
        }

        if (!authorized) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not allowed to view this image"
            );
        }

        // Citizen can view completion image only after approval
        boolean isCompletionImage =
                fileName.equals(complaint.getCompletionImagePath());

        if (user.getRole() == Role.CITIZEN
                && isCompletionImage) {

            String status = complaint.getStatus();

            if (!"WAITING_FOR_CITIZEN".equals(status)
                    && !"CLOSED".equals(status)
                    && !"REOPENED".equals(status)) {

                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "Completion image is not yet approved"
                );
            }
        }

        // Resolve the saved image file
        Path imagePath =
                imageStorageService.getImagePath(fileName);

        Resource resource = new UrlResource(
                imagePath.toUri()
        );

        if (!resource.exists() || !resource.isReadable()) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Image file not found"
            );
        }

        String contentType = Files.probeContentType(imagePath);

        MediaType mediaType = MediaType.APPLICATION_OCTET_STREAM;

        if (contentType != null
                && contentType.startsWith("image/")) {
            mediaType = MediaType.parseMediaType(contentType);
        }

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + fileName + "\""
                )
                .body(resource);
    }
}
