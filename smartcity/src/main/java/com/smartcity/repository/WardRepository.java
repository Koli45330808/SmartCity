package com.smartcity.repository;

import com.smartcity.entity.Ward;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WardRepository extends JpaRepository<Ward, Long> {
    boolean existsByNameIgnoreCase(String name);
    boolean existsByDepartmentIdAndActiveTrue(Long departmentId);
    List<Ward> findAllByOrderByIdAsc();
}
