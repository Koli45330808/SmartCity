package com.smartcity.controller;

import com.smartcity.entity.Complaint;
import com.smartcity.enums.Role;
import com.smartcity.repository.ComplaintRepository;
import com.smartcity.repository.DepartmentRepository;
import com.smartcity.repository.UserRepository;
import com.smartcity.repository.WardRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/public")
public class PublicCityController {

    public record PublicCityStats(
            long totalComplaints,
            long resolvedComplaints,
            long activeOfficers,
            long activeDepartments,
            long activeWards,
            int resolutionRate
    ) {}

    private final ComplaintRepository complaintRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final WardRepository wardRepository;

    @Transactional(readOnly = true)
    public PublicCityStats getStatsSnapshot() {
        List<Complaint> complaints = complaintRepository.findAll();
        long total = complaints.size();
        long resolved = complaints.stream()
                .filter(c -> "CLOSED".equals(c.getStatus())
                        || "WAITING_FOR_CITIZEN".equals(c.getStatus())
                        || "RESOLVED".equals(c.getStatus()))
                .count();
        long officers = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.FIELD_OFFICER && Boolean.TRUE.equals(u.getActive()))
                .count();
        long depts = departmentRepository.findAll().stream().filter(d -> d.isActive()).count();
        long wards = wardRepository.findAll().stream().filter(w -> w.isActive()).count();
        int rate = total == 0 ? 100 : (int) Math.round((resolved * 100.0) / total);
        return new PublicCityStats(total, resolved, officers, depts, wards, rate);
    }

    public PublicCityController(
            ComplaintRepository complaintRepository,
            UserRepository userRepository,
            DepartmentRepository departmentRepository,
            WardRepository wardRepository
    ) {
        this.complaintRepository = complaintRepository;
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.wardRepository = wardRepository;
    }

    @GetMapping("/stats")
    public ResponseEntity<PublicCityStats> getPublicStats() {
        return ResponseEntity.ok(getStatsSnapshot());
    }
}
