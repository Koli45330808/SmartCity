
package com.smartcity.service;

import com.smartcity.dto.AdminComplaintResponse;
import com.smartcity.dto.ComplaintRequest;
import com.smartcity.dto.ComplaintResponse;
import com.smartcity.entity.Complaint;
import com.smartcity.entity.User;
import com.smartcity.enums.Role;
import com.smartcity.repository.ComplaintRepository;
import com.smartcity.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public ComplaintService(
            ComplaintRepository complaintRepository,
            UserRepository userRepository,
            NotificationService notificationService
    ) {
        this.complaintRepository = complaintRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    // =====================================
    // CITIZEN: CREATE COMPLAINT
    // =====================================

    @Transactional
    public ComplaintResponse createComplaint(
            ComplaintRequest request,
            String email
    ) {
        return createComplaint(request, email, null);
    }

    @Transactional
    public ComplaintResponse createComplaint(
            ComplaintRequest request,
            String email,
            String imagePath
    ) {
        User citizen = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Citizen not found"
                ));

        Complaint complaint = new Complaint();

        complaint.setTitle(request.getTitle().trim());
        complaint.setDescription(request.getDescription().trim());
        complaint.setCategory(request.getCategory().trim());
        complaint.setLocation(request.getLocation().trim());

        // Save citizen's current GPS location
        complaint.setCitizenLatitude(request.getCitizenLatitude());
        complaint.setCitizenLongitude(request.getCitizenLongitude());

        // Save exact problem location selected on the map
        complaint.setProblemLatitude(request.getProblemLatitude());
        complaint.setProblemLongitude(request.getProblemLongitude());

        complaint.setCitizen(citizen);
        complaint.setStatus("PENDING");

        AiTriageSupport.TriageResult triage = AiTriageSupport.analyze(
                request.getTitle(),
                request.getDescription(),
                request.getCategory()
        );
        String resolvedPriority = AiTriageSupport.normalizePriority(
                request.getPriority(),
                request.getTitle(),
                request.getDescription(),
                request.getCategory()
        );
        String resolvedDepartment = (request.getDepartment() != null && !request.getDepartment().isBlank())
                ? request.getDepartment().trim()
                : triage.department();
        String resolvedWard = (request.getWard() != null && !request.getWard().isBlank())
                ? request.getWard().trim()
                : null;

        complaint.setPriority(resolvedPriority);
        complaint.setDepartment(resolvedDepartment);
        complaint.setWard(resolvedWard);
        complaint.setAiPriorityReason(triage.reason());

        // Save citizen's uploaded complaint photo
        complaint.setOriginalImagePath(imagePath);

        Complaint saved = complaintRepository.save(complaint);

        notificationService.createNotification(
                citizen,
                saved,
                "Complaint #" + saved.getId() + " Submitted",
                "Your complaint '" + saved.getTitle() + "' has been registered under "
                        + resolvedDepartment + " (" + resolvedPriority + " priority).",
                "COMPLAINT_CREATED"
        );

        notifyAdmins(
                saved,
                "New " + resolvedPriority + " Priority Complaint #" + saved.getId(),
                "Citizen " + citizen.getFullName() + " reported: " + saved.getTitle()
                        + " (" + saved.getLocation() + ").",
                "COMPLAINT_CREATED"
        );

        return toCitizenResponse(saved);
    }

    // =====================================
    // CITIZEN: VIEW MY COMPLAINTS
    // =====================================

    @Transactional(readOnly = true)
    public List<ComplaintResponse> getMyComplaints(String email) {

        User citizen = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Citizen not found"
                ));

        return complaintRepository
                .findByCitizenIdOrderByCreatedAtDesc(citizen.getId())
                .stream()
                .map(this::toCitizenResponse)
                .toList();
    }

    // =====================================
    // CITIZEN: CONFIRM COMPLAINT RESOLUTION
    // =====================================

    @Transactional
    public ComplaintResponse confirmResolution(
            Long complaintId,
            boolean resolved,
            String email
    ) {

        Complaint complaint = findComplaint(complaintId);

        if (!complaint.getCitizen().getEmail().equals(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not allowed to confirm this complaint"
            );
        }

        requireStatus(complaint, "WAITING_FOR_CITIZEN");

        complaint.setStatus(resolved ? "CLOSED" : "REOPENED");

        Complaint saved = complaintRepository.save(complaint);

        List<User> admins = userRepository.findAll()
                .stream()
                .filter(user -> user.getRole() == Role.MUNICIPAL_ADMIN)
                .toList();

        String title = resolved
                ? "Complaint Closed by Citizen"
                : "Complaint Reopened by Citizen";

        String message = resolved
                ? "Citizen confirmed that complaint #" + complaintId
                    + " has been resolved."
                : "Citizen reported that complaint #" + complaintId
                    + " is not resolved. Please review and reassign.";

        for (User admin : admins) {
            notificationService.createNotification(
                    admin,
                    saved,
                    title,
                    message,
                    resolved ? "COMPLAINT_CLOSED" : "COMPLAINT_REOPENED"
            );
        }

        return toCitizenResponse(saved);
    }

    // =====================================
    // ADMIN: VIEW ALL COMPLAINTS
    // =====================================

    @Transactional(readOnly = true)
    public List<AdminComplaintResponse> getAdminComplaints() {

        return complaintRepository
                .findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toAdminResponse)
                .toList();
    }

    // =====================================
    // VIEW ALL COMPLAINTS
    // =====================================

    @Transactional(readOnly = true)
    public List<ComplaintResponse> getAllComplaints() {

        return complaintRepository
                .findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toCitizenResponse)
                .toList();
    }

    // =====================================
    // ADMIN: VERIFY COMPLAINT
    // =====================================

    @Transactional
    public AdminComplaintResponse verifyComplaint(Long id) {

        Complaint complaint = findComplaint(id);

        requireStatus(complaint, "PENDING");

        complaint.setStatus("VERIFIED");

        Complaint saved = complaintRepository.save(complaint);

        notificationService.createNotification(
                saved.getCitizen(),
                saved,
                "Complaint #" + id + " Verified",
                "Your complaint '" + saved.getTitle()
                        + "' has been verified and queued for field officer assignment.",
                "COMPLAINT_VERIFIED"
        );

        return toAdminResponse(saved);
    }

    // =====================================
    // ADMIN: REJECT ORIGINAL COMPLAINT
    // =====================================

    @Transactional
    public AdminComplaintResponse rejectComplaint(
            Long id,
            String reason
    ) {

        Complaint complaint = findComplaint(id);

        requireStatus(complaint, "PENDING");

        String cleanReason = validateReason(reason);

        complaint.setStatus("REJECTED");
        complaint.setRejectionReason(cleanReason);

        Complaint saved = complaintRepository.save(complaint);

        notificationService.createNotification(
                saved.getCitizen(),
                saved,
                "Complaint #" + id + " Rejected",
                "Your complaint was rejected by Municipal Admin. Reason: " + cleanReason,
                "COMPLAINT_REJECTED"
        );

        return toAdminResponse(saved);
    }

    // =====================================
    // ADMIN: ASSIGN FIELD OFFICER
    // =====================================

    @Transactional
    public AdminComplaintResponse assignOfficer(
            Long complaintId,
            Long officerId
    ) {

        Complaint complaint = findComplaint(complaintId);

        requireStatus(complaint, "VERIFIED");

        User officer = userRepository.findById(officerId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Field officer not found"
                ));

        if (officer.getRole() != Role.FIELD_OFFICER) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Selected user is not a field officer"
            );
        }

        if (!Boolean.TRUE.equals(officer.getActive())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Field officer account is inactive"
            );
        }

        complaint.setAssignedOfficer(officer);
        complaint.setStatus("ASSIGNED");

        Complaint saved = complaintRepository.save(complaint);

        notificationService.createNotification(
                officer,
                saved,
                "New Job Assigned: #" + complaintId,
                "You have been assigned to '" + saved.getTitle()
                        + "' at " + saved.getLocation() + ".",
                "JOB_ASSIGNED"
        );

        notificationService.createNotification(
                saved.getCitizen(),
                saved,
                "Field Officer Assigned to #" + complaintId,
                "Field officer " + officer.getFullName()
                        + " has been assigned to resolve your complaint.",
                "OFFICER_ASSIGNED"
        );

        return toAdminResponse(saved);
    }

    // =====================================
    // ADMIN: APPROVE COMPLETION
    // =====================================

    @Transactional
    public AdminComplaintResponse approveCompletion(Long id) {

        Complaint complaint = findComplaint(id);

        requireStatus(complaint, "COMPLETION_SUBMITTED");

        complaint.setStatus("WAITING_FOR_CITIZEN");
        complaint.setCompletionApprovedAt(LocalDateTime.now());
        complaint.setCompletionReviewReason(null);

        Complaint saved = complaintRepository.save(complaint);

        notificationService.createNotification(
                complaint.getCitizen(),
                saved,
                "Complaint Work Completed",
                "The work on your complaint has been completed. "
                        + "Is your problem resolved? Please open your "
                        + "complaint and confirm.",
                "COMPLAINT_RESOLUTION_CONFIRMATION"
        );

        return toAdminResponse(saved);
    }

    // =====================================
    // ADMIN: REJECT COMPLETION
    // =====================================

    @Transactional
    public AdminComplaintResponse rejectCompletion(
            Long id,
            String reason
    ) {

        Complaint complaint = findComplaint(id);

        requireStatus(complaint, "COMPLETION_SUBMITTED");

        String cleanReason = validateReason(reason);

        complaint.setStatus("IN_PROGRESS");
        complaint.setCompletionReviewReason(cleanReason);
        complaint.setCompletionApprovedAt(null);

        Complaint saved = complaintRepository.save(complaint);

        if (saved.getAssignedOfficer() != null) {
            notificationService.createNotification(
                    saved.getAssignedOfficer(),
                    saved,
                    "Completion Revision Requested #" + id,
                    "Admin requested updates on complaint #" + id + ": " + cleanReason,
                    "COMPLETION_REJECTED"
            );
        }

        return toAdminResponse(saved);
    }

    // =====================================
    // ADMIN: RESUBMIT REOPENED COMPLAINT
    // =====================================

    @Transactional
    public AdminComplaintResponse resubmitComplaintToOfficer(
            Long id,
            String notes
    ) {

        Complaint complaint = findComplaint(id);

        requireStatus(complaint, "REOPENED");

        String cleanNotes = validateAdminNotes(notes);

        User officer = complaint.getAssignedOfficer();

        if (officer == null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "No previously assigned field officer found"
            );
        }

        if (officer.getRole() != Role.FIELD_OFFICER
                || !Boolean.TRUE.equals(officer.getActive())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Previously assigned field officer is not active"
            );
        }

        complaint.setAdminResubmissionNotes(cleanNotes);
        complaint.setStatus("ASSIGNED");

        Complaint saved = complaintRepository.save(complaint);

        notificationService.createNotification(
                officer,
                saved,
                "Complaint Resubmitted - Action Required",
                "Complaint #" + id + " has been reopened by the citizen. "
                        + "Admin instructions: " + cleanNotes,
                "COMPLAINT_RESUBMITTED"
        );

        return toAdminResponse(saved);
    }

    // =====================================
    // HELPER: VALIDATE ADMIN INSTRUCTIONS
    // =====================================

    private String validateAdminNotes(String notes) {

        if (notes == null || notes.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Admin instructions are required"
            );
        }

        String cleanNotes = notes.trim();

        if (cleanNotes.length() > 2000) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Admin instructions must not exceed 2000 characters"
            );
        }

        return cleanNotes;
    }

    // =====================================
    // HELPER: VALIDATE REJECTION REASON
    // =====================================

    private String validateReason(String reason) {

        if (reason == null || reason.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Rejection reason is required"
            );
        }

        String cleanReason = reason.trim();

        if (cleanReason.length() > 1000) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Rejection reason must not exceed 1000 characters"
            );
        }

        return cleanReason;
    }

    // =====================================
    // HELPER: FIND COMPLAINT
    // =====================================

    private Complaint findComplaint(Long id) {

        return complaintRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Complaint not found"
                ));
    }

    // =====================================
    // HELPER: CHECK COMPLAINT STATUS
    // =====================================

    private void requireStatus(
            Complaint complaint,
            String requiredStatus
    ) {

        if (!requiredStatus.equals(complaint.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Complaint must be " + requiredStatus
                            + " for this action"
            );
        }
    }

    private void notifyAdmins(
            Complaint complaint,
            String title,
            String message,
            String type
    ) {
        List<User> admins = userRepository.findAll()
                .stream()
                .filter(user -> user.getRole() == Role.MUNICIPAL_ADMIN)
                .toList();

        for (User admin : admins) {
            notificationService.createNotification(
                    admin,
                    complaint,
                    title,
                    message,
                    type
            );
        }
    }

    // =====================================
    // CITIZEN: RESPONSE MAPPING
    // =====================================

    private ComplaintResponse toCitizenResponse(
            Complaint complaint
    ) {

        boolean approved =
                "WAITING_FOR_CITIZEN".equals(complaint.getStatus())
                || "CLOSED".equals(complaint.getStatus())
                || "REOPENED".equals(complaint.getStatus());

        User officer = complaint.getAssignedOfficer();

        return new ComplaintResponse(
                complaint.getId(),
                complaint.getTitle(),
                complaint.getDescription(),
                complaint.getCategory(),
                complaint.getLocation(),
                complaint.getStatus(),
                complaint.getCreatedAt(),
                complaint.getOriginalImagePath(),
                approved ? complaint.getCompletionImagePath() : null,
                approved ? complaint.getCompletionNotes() : null,
                complaint.getCitizenLatitude(),
                complaint.getCitizenLongitude(),
                complaint.getProblemLatitude(),
                complaint.getProblemLongitude(),
                complaint.getPriority() != null ? complaint.getPriority() : "MEDIUM",
                complaint.getDepartment() != null
                        ? complaint.getDepartment()
                        : AiTriageSupport.mapDepartment(complaint.getCategory()),
                complaint.getWard(),
                officer != null ? officer.getFullName() : null,
                complaint.getRejectionReason(),
                complaint.getUpdatedAt()
        );
    }

    // =====================================
    // ADMIN: RESPONSE MAPPING
    // =====================================

    private AdminComplaintResponse toAdminResponse(
            Complaint complaint
    ) {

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
                complaint.getCitizenLatitude(),
                complaint.getCitizenLongitude(),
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
