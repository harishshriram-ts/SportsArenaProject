
package com.sportsarena.config;

import com.sportsarena.entity.Arena;
import com.sportsarena.entity.Role;
import com.sportsarena.entity.User;
import com.sportsarena.repository.ArenaRepository;
import com.sportsarena.repository.UserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalTime;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ArenaRepository arenaRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed.reset-admin-password:false}")
    private boolean resetAdminPassword;

    public DataSeeder(
            UserRepository userRepository,
            ArenaRepository arenaRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.arenaRepository = arenaRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {

        // Create default admin if it does not exist
        User admin = userRepository.findByEmail("admin@arena.com")
                .orElse(null);

        if (admin == null) {
            admin = new User();
            admin.setName("Arena Admin");
            admin.setEmail("admin@arena.com");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setRole(Role.ADMIN);

            userRepository.save(admin);

            System.out.println("Default admin created successfully.");
        }

        // Reset admin password only when explicitly enabled
        if (resetAdminPassword) {
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setRole(Role.ADMIN);

            userRepository.save(admin);

            System.out.println("Admin password reset successfully.");
        }

        // Create sample arenas if the table is empty
        if (arenaRepository.count() == 0) {

            arenaRepository.save(arena(
                    "Marina Football Turf",
                    "Football",
                    "Besant Nagar, Chennai",
                    "5-a-side turf with floodlights",
                    "1200",
                    6,
                    23
            ));

            arenaRepository.save(arena(
                    "Smash Badminton Court",
                    "Badminton",
                    "Adyar, Chennai",
                    "Wooden indoor court, 2 courts available",
                    "400",
                    6,
                    22
            ));

            arenaRepository.save(arena(
                    "Striker Cricket Nets",
                    "Cricket",
                    "Velachery, Chennai",
                    "Practice nets with bowling machine",
                    "800",
                    6,
                    21
            ));

            System.out.println("Sample arenas created successfully.");
        }
    }

    private Arena arena(
            String name,
            String sport,
            String location,
            String desc,
            String price,
            int open,
            int close) {

        Arena a = new Arena();

        a.setName(name);
        a.setSportType(sport);
        a.setLocation(location);
        a.setDescription(desc);
        a.setPricePerHour(new BigDecimal(price));
        a.setOpenTime(LocalTime.of(open, 0));
        a.setCloseTime(LocalTime.of(close, 0));

        return a;
    }
}
