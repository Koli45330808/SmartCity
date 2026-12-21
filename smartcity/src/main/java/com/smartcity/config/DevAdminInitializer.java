
package com.smartcity.config;

import com.smartcity.entity.User;
import com.smartcity.enums.Role;
import com.smartcity.repository.UserRepository;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@Profile("dev")
public class DevAdminInitializer implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DevAdminInitializer(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {

        String email = System.getenv("DEV_ADMIN_EMAIL");
        String password = System.getenv("DEV_ADMIN_PASSWORD");
        String phone = System.getenv("DEV_ADMIN_PHONE");

        if (email == null || email.isBlank()
                || password == null || password.isBlank()
                || phone == null || phone.isBlank()) {
            System.out.println(
                    "Dev Admin initialization skipped: credentials not configured"
            );
            return;
        }

        email = email.trim().toLowerCase();

        if (password.length() < 12) {
            throw new IllegalStateException(
                    "Dev Admin password must contain at least 12 characters"
            );
        }

        if (userRepository.existsByEmail(email)) {
            System.out.println(
                    "Dev Admin initialization skipped: email already exists"
            );
            return;
        }

        if (userRepository.existsByPhone(phone)) {
            throw new IllegalStateException(
                    "Dev Admin phone number already exists"
            );
        }

        User admin = User.builder()
                .fullName("Municipal Administrator")
                .email(email)
                .phone(phone.trim())
                .password(passwordEncoder.encode(password))
                .role(Role.MUNICIPAL_ADMIN)
                .active(true)
                .build();

        userRepository.save(admin);

        System.out.println(
                "Development Municipal Admin account created"
        );
    }
}
