
package com.smartcity.controller;

import com.smartcity.dto.AdminComplaintResponse;
import com.smartcity.dto.AdminResubmissionRequest;
import com.smartcity.dto.RejectComplaintRequest;
import com.smartcity.service.ComplaintService;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/complaints")
public class AdminComplaintController {

    private final ComplaintService complaintService;

    public AdminComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @GetMapping
    public ResponseEntity<List<AdminComplaintResponse>> getAllComplaints() {
        return ResponseEntity.ok(
                complaintService.getAdminComplaints()
        );
    }

    @PatchMapping("/{id}/verify")
    public ResponseEntity<AdminComplaintResponse> verifyComplaint(
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(
                complaintService.verifyComplaint(id)
        );
    }

    @PatchMapping("/{id}/reject")
    public ResponseEntity<AdminComplaintResponse> rejectComplaint(
            @PathVariable Long id,
            @Valid @RequestBody RejectComplaintRequest request
    ) {
        return ResponseEntity.ok(
                complaintService.rejectComplaint(id, request.reason())
        );
    }

    @PatchMapping("/{id}/assign/{officerId}")
    public ResponseEntity<AdminComplaintResponse> assignOfficer(
            @PathVariable Long id,
            @PathVariable Long officerId
    ) {
        return ResponseEntity.ok(
                complaintService.assignOfficer(id, officerId)
        );
    }

    @PatchMapping("/{id}/approve-completion")
    public ResponseEntity<AdminComplaintResponse> approveCompletion(
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(
                complaintService.approveCompletion(id)
        );
    }

    @PatchMapping("/{id}/reject-completion")
    public ResponseEntity<AdminComplaintResponse> rejectCompletion(
            @PathVariable Long id,
            @Valid @RequestBody RejectComplaintRequest request
    ) {
        return ResponseEntity.ok(
                complaintService.rejectCompletion(id, request.reason())
        );
    }

    // ADMIN: RESUBMIT REOPENED COMPLAINT TO SAME OFFICER
    @PatchMapping("/{id}/resubmit")
    public ResponseEntity<AdminComplaintResponse> resubmitComplaint(
            @PathVariable Long id,
            @Valid @RequestBody AdminResubmissionRequest request
    ) {
        return ResponseEntity.ok(
                complaintService.resubmitComplaintToOfficer(
                        id,
                        request.notes()
                )
        );
    }
}
