
package za.co.northstar.northstar_api.config;

import java.io.Console;
import java.util.Arrays;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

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

        String email;
        char[] password;
        char[] confirmation = null;

        if (console != null) {

            // Local setup using an interactive terminal
            console.printf("%n=== NORTHSTAR ADMIN SETUP ===%n");

            email = console.readLine(
                "Enter administrator email: "
            );

            password = console.readPassword(
                "Create administrator password: "
            );

            confirmation = console.readPassword(
                "Confirm administrator password: "
            );

        } else {

            // Cloud setup using environment variables
            System.out.println(
                "No interactive console detected. Using environment configuration."
            );

            email = System.getenv("NORTHSTAR_ADMIN_EMAIL");

            String environmentPassword =
                System.getenv("NORTHSTAR_ADMIN_PASSWORD");

            if (email == null || email.isBlank()
                    || environmentPassword == null
                    || environmentPassword.isBlank()) {

                throw new IllegalStateException(
                    "Administrator setup requires NORTHSTAR_ADMIN_EMAIL "
                    + "and NORTHSTAR_ADMIN_PASSWORD environment variables."
                );
            }

            password = environmentPassword.toCharArray();
        }

        try {

            if (email == null || email.isBlank()) {
                throw new IllegalArgumentException(
                    "Administrator email cannot be empty."
                );
            }

            if (password == null || password.length < 12) {
                throw new IllegalArgumentException(
                    "Password must contain at least 12 characters."
                );
            }

            if (confirmation != null
                    && !Arrays.equals(password, confirmation)) {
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

            if (password != null) {
                Arrays.fill(password, '\0');
            }

            if (confirmation != null) {
                Arrays.fill(confirmation, '\0');
            }
        }
    }
}
