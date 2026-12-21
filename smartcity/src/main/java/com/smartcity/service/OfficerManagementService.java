
package com.smartcity.service;

import com.smartcity.dto.CreateOfficerRequest;
import com.smartcity.dto.OfficerResponse;
import com.smartcity.entity.Complaint;
import com.smartcity.entity.User;
import com.smartcity.enums.Role;
import com.smartcity.repository.ComplaintRepository;
import com.smartcity.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class OfficerManagementService {

    private final UserRepository userRepository;
    private final ComplaintRepository complaintRepository;
    private final PasswordEncoder passwordEncoder;

    public OfficerManagementService(
            UserRepository userRepository,
            ComplaintRepository complaintRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.complaintRepository = complaintRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // =====================================
    // 1. ADMIN CREATES FIELD OFFICER
    // =====================================
    @Transactional
    public OfficerResponse createOfficer(
            CreateOfficerRequest request
    ) {

        String fullName = request.fullName().trim();
        String email = request.email().trim().toLowerCase();
        String phone = request.phone().trim();

        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email already registered"
            );
        }

        if (userRepository.existsByPhone(phone)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Phone number already registered"
            );
        }

        User officer = User.builder()
                .fullName(fullName)
                .email(email)
                .phone(phone)
                .password(
                        passwordEncoder.encode(
                                request.password()
                        )
                )
                .role(Role.FIELD_OFFICER)
                .active(true)
                .build();

        User savedOfficer = userRepository.save(officer);

        return toResponse(savedOfficer, List.of());
    }

    // =====================================
    // 2. ADMIN GETS ALL FIELD OFFICERS
    // =====================================
    @Transactional(readOnly = true)
    public List<OfficerResponse> getOfficers() {

        List<Complaint> allComplaints = complaintRepository.findAll();

        return userRepository.findAll()
                .stream()
                .filter(user -> user.getRole() == Role.FIELD_OFFICER)
                .map(officer -> toResponse(officer, allComplaints))
                .toList();
    }

    // =====================================
    // 3. ADMIN TOGGLES OFFICER ACTIVE STATUS
    // =====================================
    @Transactional
    public OfficerResponse toggleOfficerActive(Long officerId) {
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

        officer.setActive(!Boolean.TRUE.equals(officer.getActive()));
        User saved = userRepository.save(officer);
        return toResponse(saved, complaintRepository.findByAssignedOfficerIdOrderByCreatedAtDesc(saved.getId()));
    }

    private OfficerResponse toResponse(User user, List<Complaint> complaints) {
        List<Complaint> assigned = complaints.stream()
                .filter(c -> c.getAssignedOfficer() != null && c.getAssignedOfficer().getId().equals(user.getId()))
                .toList();

        long inProgressCount = assigned.stream()
                .filter(c -> "ASSIGNED".equals(c.getStatus())
                        || "IN_PROGRESS".equals(c.getStatus())
                        || "COMPLETION_SUBMITTED".equals(c.getStatus())
                        || "REOPENED".equals(c.getStatus()))
                .count();

        long completedCount = assigned.stream()
                .filter(c -> "WAITING_FOR_CITIZEN".equals(c.getStatus())
                        || "CLOSED".equals(c.getStatus()))
                .count();

        return new OfficerResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getActive(),
                assigned.size(),
                inProgressCount,
                completedCount
        );
    }
}
