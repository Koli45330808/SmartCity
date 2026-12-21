package com.smartcity.service;

import com.smartcity.entity.Department;
import com.smartcity.entity.Ward;
import com.smartcity.repository.DepartmentRepository;
import com.smartcity.repository.WardRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class WardDepartmentService implements ApplicationRunner {

    public record DepartmentDto(
            Long id,
            String code,
            String name,
            String service,
            String status,
            boolean active
    ) {}

    public record WardDto(
            Long id,
            String code,
            String name,
            String area,
            Long departmentId,
            String department,
            String status,
            boolean active
    ) {}

    private final DepartmentRepository departmentRepository;
    private final WardRepository wardRepository;

    public WardDepartmentService(
            DepartmentRepository departmentRepository,
            WardRepository wardRepository
    ) {
        this.departmentRepository = departmentRepository;
        this.wardRepository = wardRepository;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (departmentRepository.count() == 0) {
            Department road = createDepartmentEntity("Road Maintenance", "Road repairs, footpaths, and potholes");
            Department sanitation = createDepartmentEntity("Sanitation", "Garbage collection and waste management");
            Department electrical = createDepartmentEntity("Electrical", "Streetlights and electrical maintenance");
            Department drainage = createDepartmentEntity("Drainage", "Drainage, stormwater, and sewage maintenance");
            createDepartmentEntity("Water Supply", "Water supply pipelines and leakage repairs");
            createDepartmentEntity("Civil Works", "Parks, public benches, signboards, and civic structures");

            if (wardRepository.count() == 0) {
                createWardEntity("Ward 2", "Shivajinagar", drainage);
                createWardEntity("Ward 3", "Kothrud", electrical);
                createWardEntity("Ward 5", "Hadapsar", road);
                createWardEntity("Ward 7", "Baner", sanitation);
            }
        }
    }

    @Transactional(readOnly = true)
    public List<DepartmentDto> getAllDepartments() {
        return departmentRepository.findAllByOrderByIdAsc()
                .stream()
                .map(this::toDepartmentDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<WardDto> getAllWards() {
        return wardRepository.findAllByOrderByIdAsc()
                .stream()
                .map(this::toWardDto)
                .toList();
    }

    @Transactional
    public DepartmentDto createDepartment(String name, String serviceDescription) {
        String cleanName = requireNonBlank(name, "Department name is required");
        String cleanService = requireNonBlank(serviceDescription, "Service description is required");

        if (departmentRepository.existsByNameIgnoreCase(cleanName)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This department already exists");
        }

        Department dept = createDepartmentEntity(cleanName, cleanService);
        return toDepartmentDto(dept);
    }

    @Transactional
    public DepartmentDto toggleDepartment(Long id) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Department not found"));

        if (dept.isActive() && wardRepository.existsByDepartmentIdAndActiveTrue(dept.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Deactivate the active wards assigned to this department first"
            );
        }

        dept.setActive(!dept.isActive());
        return toDepartmentDto(departmentRepository.save(dept));
    }

    @Transactional
    public WardDto createWard(String name, String area, Long departmentId) {
        String cleanName = requireNonBlank(name, "Ward name is required");
        String cleanArea = requireNonBlank(area, "Ward area is required");

        if (wardRepository.existsByNameIgnoreCase(cleanName)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This ward already exists");
        }

        Department department = departmentRepository.findById(departmentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Department not found"));

        if (!department.isActive()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please select an active department");
        }

        Ward ward = createWardEntity(cleanName, cleanArea, department);
        return toWardDto(ward);
    }

    @Transactional
    public WardDto toggleWard(Long id) {
        Ward ward = wardRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ward not found"));

        if (!ward.isActive() && !ward.getDepartment().isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Activate the parent department (" + ward.getDepartment().getName() + ") first"
            );
        }

        ward.setActive(!ward.isActive());
        return toWardDto(wardRepository.save(ward));
    }

    private Department createDepartmentEntity(String name, String service) {
        Department dept = new Department();
        dept.setName(name);
        dept.setServiceDescription(service);
        dept.setActive(true);
        return departmentRepository.save(dept);
    }

    private Ward createWardEntity(String name, String area, Department department) {
        Ward ward = new Ward();
        ward.setName(name);
        ward.setArea(area);
        ward.setDepartment(department);
        ward.setActive(true);
        return wardRepository.save(ward);
    }

    private DepartmentDto toDepartmentDto(Department d) {
        return new DepartmentDto(
                d.getId(),
                String.format("DEP-%03d", d.getId()),
                d.getName(),
                d.getServiceDescription(),
                d.isActive() ? "Active" : "Inactive",
                d.isActive()
        );
    }

    private WardDto toWardDto(Ward w) {
        return new WardDto(
                w.getId(),
                String.format("WARD-%03d", w.getId()),
                w.getName(),
                w.getArea(),
                w.getDepartment().getId(),
                w.getDepartment().getName(),
                w.isActive() ? "Active" : "Inactive",
                w.isActive()
        );
    }

    private String requireNonBlank(String value, String message) {
        if (value == null || value.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
        }
        return value.trim();
    }
}
