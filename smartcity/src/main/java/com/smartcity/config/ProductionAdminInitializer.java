
package com.smartcity.config;

import com.smartcity.entity.User;
import com.smartcity.enums.Role;
import com.smartcity.repository.UserRepository;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@Profile("admin-create")
public class ProductionAdminInitializer {

    @Bean
    ApplicationRunner createProductionAdmin(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        return args -> {
            String email = System.getenv("ADMIN_CREATE_EMAIL");
            String password = System.getenv("ADMIN_CREATE_PASSWORD");
            String phone = System.getenv("ADMIN_CREATE_PHONE");

            if (email == null || email.isBlank()
                    || password == null || password.isBlank()
                    || phone == null || phone.isBlank()) {
                throw new IllegalStateException(
                        "Admin creation settings are missing.");
            }

            email = email.trim().toLowerCase();
            phone = phone.trim();

            if (password.length() < 12) {
                throw new IllegalStateException(
                        "Admin password must contain at least 12 characters.");
            }

            if (userRepository.existsByEmail(email)) {
                throw new IllegalStateException(
                        "This admin email is already registered.");
            }

            if (userRepository.existsByPhone(phone)) {
                throw new IllegalStateException(
                        "This admin phone number is already registered.");
            }

            User admin = User.builder()
                    .fullName("Municipal Administrator")
                    .email(email)
                    .phone(phone)
                    .password(passwordEncoder.encode(password))
                    .role(Role.MUNICIPAL_ADMIN)
                    .active(true)
                    .build();

            userRepository.save(admin);

            System.out.println(
                    "SUCCESS: Production Municipal Admin created.");
        };
    }
}
