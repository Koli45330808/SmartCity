package com.smartcity.config;

import com.smartcity.entity.User;
import com.smartcity.enums.Role;
import com.smartcity.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@Profile("admin-reset")
public class AdminResetRunner implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminResetRunner(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {

        String oldEmail = System.getenv("ADMIN_OLD_EMAIL");
        String newEmail = System.getenv("ADMIN_NEW_EMAIL");
        String newPassword = System.getenv("ADMIN_NEW_PASSWORD");

        if (oldEmail == null || newEmail == null
                || newPassword == null || newPassword.isBlank()) {
            throw new IllegalStateException("Admin reset settings are missing.");
        }

        User admin = userRepository.findByEmail(oldEmail)
                .orElseThrow(() ->
                        new IllegalStateException("Existing admin account not found."));

        if (admin.getRole() != Role.MUNICIPAL_ADMIN) {
            throw new IllegalStateException("The existing account is not an admin.");
        }

        if (!oldEmail.equalsIgnoreCase(newEmail)
                && userRepository.existsByEmail(newEmail)) {
            throw new IllegalStateException("New email is already registered.");
        }

        admin.setEmail(newEmail);
        admin.setPassword(passwordEncoder.encode(newPassword));

        userRepository.save(admin);

        System.out.println("SUCCESS: Admin email and password updated.");
        System.out.println("New admin email: " + newEmail);
    }
}