package com.smartcity.controller;

import com.smartcity.service.WardDepartmentService;
import com.smartcity.service.WardDepartmentService.DepartmentDto;
import com.smartcity.service.WardDepartmentService.WardDto;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class WardDepartmentController {

    private final WardDepartmentService service;

    public WardDepartmentController(WardDepartmentService service) {
        this.service = service;
    }

    public record CreateDepartmentRequest(
            @NotBlank(message = "Department name is required")
            @Size(max = 100) String name,
            @NotBlank(message = "Service description is required")
            @Size(max = 500) String service
    ) {}

    public record CreateWardRequest(
            @NotBlank(message = "Ward name is required")
            @Size(max = 100) String name,
            @NotBlank(message = "Area is required")
            @Size(max = 150) String area,
            @NotNull(message = "Department ID is required")
            Long departmentId
    ) {}

    @GetMapping({"/api/departments", "/api/admin/departments"})
    public ResponseEntity<List<DepartmentDto>> getDepartments() {
        return ResponseEntity.ok(service.getAllDepartments());
    }

    @PostMapping("/api/admin/departments")
    public ResponseEntity<DepartmentDto> createDepartment(
            @Valid @RequestBody CreateDepartmentRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.createDepartment(request.name(), request.service()));
    }

    @PatchMapping("/api/admin/departments/{id}/toggle")
    public ResponseEntity<DepartmentDto> toggleDepartment(@PathVariable Long id) {
        return ResponseEntity.ok(service.toggleDepartment(id));
    }

    @GetMapping({"/api/wards", "/api/admin/wards"})
    public ResponseEntity<List<WardDto>> getWards() {
        return ResponseEntity.ok(service.getAllWards());
    }

    @PostMapping("/api/admin/wards")
    public ResponseEntity<WardDto> createWard(
            @Valid @RequestBody CreateWardRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.createWard(request.name(), request.area(), request.departmentId()));
    }

    @PatchMapping("/api/admin/wards/{id}/toggle")
    public ResponseEntity<WardDto> toggleWard(@PathVariable Long id) {
        return ResponseEntity.ok(service.toggleWard(id));
    }
}
