
package za.co.northstar.northstar_api.config;

import java.io.Console;
import java.util.Arrays;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.context.annotation.Profile;

import za.co.northstar.northstar_api.entity.Admin;
import za.co.northstar.northstar_api.repository.AdminRepository;

@Component
@Profile("!test")
public class AdminBootstrap implements ApplicationRunner {

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminBootstrap(
            AdminRepository adminRepository,
            PasswordEncoder passwordEncoder) {
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {

        if (adminRepository.count() > 0) {
            System.out.println(
                "Administrator account already exists. Skipping setup."
            );
            return;
        }

        Console console = System.console();

        if (console == null) {
            throw new IllegalStateException(
                "A terminal console is required for administrator setup."
            );
        }

        console.printf("%n=== NORTHSTAR ADMIN SETUP ===%n");

        String email = console.readLine(
            "Enter administrator email: "
        );

        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException(
                "Administrator email cannot be empty."
            );
        }

        char[] password = console.readPassword(
            "Create administrator password: "
        );

        char[] confirmation = console.readPassword(
            "Confirm administrator password: "
        );

        try {
            if (password == null || password.length < 12) {
                throw new IllegalArgumentException(
                    "Password must contain at least 12 characters."
                );
            }

            if (!Arrays.equals(password, confirmation)) {
                throw new IllegalArgumentException(
                    "Passwords do not match."
                );
            }

            Admin admin = new Admin();
            admin.setEmail(email.trim().toLowerCase());
            admin.setPasswordHash(
                passwordEncoder.encode(new String(password))
            );
            admin.setRole("ADMIN");

            adminRepository.save(admin);

            System.out.println(
                "Administrator account created successfully."
            );

        } finally {
            Arrays.fill(password, '\0');

            if (confirmation != null) {
                Arrays.fill(confirmation, '\0');
            }
        }
    }
}

