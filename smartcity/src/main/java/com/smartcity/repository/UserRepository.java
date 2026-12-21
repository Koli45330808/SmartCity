
package com.smartcity.repository;

import com.smartcity.entity.User;
import com.smartcity.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    boolean existsByPhone(String phone);

    // Find all active citizens
    List<User> findByRoleAndActiveTrue(Role role);
}
