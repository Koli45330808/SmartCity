
package com.smartcity.service;

import com.smartcity.dto.AdminComplaintResponse;
import com.smartcity.entity.Complaint;
import com.smartcity.entity.User;
import com.smartcity.enums.Role;
import com.smartcity.repository.ComplaintRepository;
import com.smartcity.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class OfficerComplaintService {

    private final ComplaintRepository complaintRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public OfficerComplaintService(
            ComplaintRepository complaintRepository,
            UserRepository userRepository,
            NotificationService notificationService
    ) {
        this.complaintRepository = complaintRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    // =====================================
    // OFFICER: VIEW MY ASSIGNED JOBS
    // =====================================

    @Transactional(readOnly = true)
    public List<AdminComplaintResponse> getMyJobs(String officerEmail) {

        User officer = findOfficer(officerEmail);

        return complaintRepository
                .findByAssignedOfficerIdOrderByCreatedAtDesc(officer.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // =====================================
    // OFFICER: START JOB
    // =====================================

    @Transactional
    public AdminComplaintResponse startJob(
            Long complaintId,
            String officerEmail
    ) {

        Complaint complaint = findMyComplaint(
                complaintId,
                officerEmail
        );

        if (!"ASSIGNED".equals(complaint.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Job must be ASSIGNED before starting"
            );
        }

        complaint.setStatus("IN_PROGRESS");

        Complaint saved = complaintRepository.save(complaint);

        notificationService.createNotification(
                saved.getCitizen(),
                saved,
                "Field Work Started on #" + complaintId,
                "Assigned field officer has started working on '" + saved.getTitle() + "'.",
                "JOB_STARTED"
        );

        return toResponse(saved);
    }

    // =====================================
    // OFFICER: SUBMIT COMPLETION
    // =====================================

    @Transactional
    public AdminComplaintResponse submitCompletion(
            Long complaintId,
            String officerEmail,
            String imagePath,
            String notes
    ) {

        Complaint complaint = findMyComplaint(
                complaintId,
                officerEmail
        );

        if (!"IN_PROGRESS".equals(complaint.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Job must be IN_PROGRESS before completion submission"
            );
        }

        if (imagePath == null || imagePath.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Completion image is required"
            );
        }

        if (notes == null || notes.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Completion notes are required"
            );
        }

        if (notes.trim().length() > 2000) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Completion notes must not exceed 2000 characters"
            );
        }

        complaint.setCompletionImagePath(imagePath);
        complaint.setCompletionNotes(notes.trim());
        complaint.setCompletionSubmittedAt(
                java.time.LocalDateTime.now()
        );

        complaint.setCompletionReviewReason(null);
        complaint.setCompletionApprovedAt(null);

        complaint.setStatus("COMPLETION_SUBMITTED");

        Complaint saved = complaintRepository.save(complaint);

        userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.MUNICIPAL_ADMIN)
                .forEach(admin -> notificationService.createNotification(
                        admin,
                        saved,
                        "Completion Submitted for #" + complaintId,
                        "Field officer submitted completion proof for '" + saved.getTitle() + "'. Ready for review.",
                        "COMPLETION_SUBMITTED"
                ));

        return toResponse(saved);
    }

    // =====================================
    // HELPER: FIND OFFICER
    // =====================================

    private User findOfficer(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Officer not found"
                ));
    }

    // =====================================
    // HELPER: FIND OFFICER'S OWN COMPLAINT
    // =====================================

    private Complaint findMyComplaint(
            Long complaintId,
            String officerEmail
    ) {

        User officer = findOfficer(officerEmail);

        Complaint complaint = complaintRepository
                .findById(complaintId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Complaint not found"
                ));

        if (
                complaint.getAssignedOfficer() == null
                || !complaint.getAssignedOfficer()
                        .getId().equals(officer.getId())
        ) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "This complaint is not assigned to you"
            );
        }

        return complaint;
    }

    // =====================================
    // HELPER: RESPONSE MAPPING
    // =====================================

    private AdminComplaintResponse toResponse(Complaint complaint) {

        User officer = complaint.getAssignedOfficer();
        User citizen = complaint.getCitizen();

        return new AdminComplaintResponse(
                complaint.getId(),
                complaint.getTitle(),
                complaint.getDescription(),
                complaint.getCategory(),
                complaint.getLocation(),
                complaint.getStatus(),
                complaint.getCreatedAt(),
                officer != null ? officer.getId() : null,
                officer != null ? officer.getFullName() : null,
                complaint.getRejectionReason(),
                complaint.getOriginalImagePath(),
                complaint.getCompletionImagePath(),
                complaint.getCompletionNotes(),
                complaint.getCompletionSubmittedAt(),
                complaint.getCompletionReviewReason(),
                complaint.getCompletionApprovedAt(),
                complaint.getAdminResubmissionNotes(),

                // Citizen's current location
                complaint.getCitizenLatitude(),
                complaint.getCitizenLongitude(),

                // Actual problem location
                complaint.getProblemLatitude(),
                complaint.getProblemLongitude(),

                complaint.getPriority() != null ? complaint.getPriority() : "MEDIUM",
                complaint.getDepartment() != null
                        ? complaint.getDepartment()
                        : AiTriageSupport.mapDepartment(complaint.getCategory()),
                complaint.getWard(),
                citizen != null ? citizen.getFullName() : null,
                complaint.getUpdatedAt()
        );
    }
}
