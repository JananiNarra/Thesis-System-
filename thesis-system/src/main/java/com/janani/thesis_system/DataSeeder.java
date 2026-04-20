package com.janani.thesis_system;

import com.janani.thesis_system.enums.Role;
import com.janani.thesis_system.model.User;
import com.janani.thesis_system.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Override
    public void run(String... args) throws Exception {
        seedUser("System Admin", "admin@savant.com", "admin123", Role.ADMIN);
        seedUser("Alice Author", "alice@savant.com", "author123", Role.AUTHOR);
        seedUser("Bob Reviewer", "bob@savant.com", "reviewer123", Role.REVIEWER);
    }

    private void seedUser(String name, String email, String password, Role role) {
        if (userRepository.findByEmail(email).isEmpty()) {
            User user = new User();
            user.setName(name);
            user.setEmail(email);
            user.setPassword(password);
            user.setRole(role);
            userRepository.save(user);
            System.out.println("Seeded user: " + email + " (" + role + ")");
        } else {
            System.out.println("User already exists: " + email);
        }
    }
}
