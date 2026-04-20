package com.janani.thesis_system.service;

import com.janani.thesis_system.model.User;
import com.janani.thesis_system.repository.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

import com.janani.thesis_system.enums.Role;

@Service
public class UserService {

    @Autowired
    private UserRepository repo;

    public User createUser(User user) {
        if (user.getEmail() != null) user.setEmail(user.getEmail().trim());
        if (user.getPassword() != null) user.setPassword(user.getPassword().trim());

        if (repo.findByEmail(user.getEmail()).isPresent()) {
            throw new com.janani.thesis_system.exception.BusinessRuleException("Email already in use: " + user.getEmail());
        }
        return repo.save(user);
    }

    public User login(String email, String password) {
        String cleanEmail = email == null ? "" : email.trim();
        String cleanPassword = password == null ? "" : password.trim();

        System.out.println("Login attempt for email: [" + cleanEmail + "]");

        User user = repo.findByEmail(cleanEmail).orElse(null);
        
        if (user == null) {
            System.err.println("Login failed: User not found for email [" + cleanEmail + "]");
            throw new com.janani.thesis_system.exception.BusinessRuleException("Invalid credentials. Please make sure there are no extra spaces.");
        }

        if (user.getPassword() == null || !user.getPassword().equals(cleanPassword)) {
            System.err.println("Login failed: Password mismatch for email [" + cleanEmail + "]");
            throw new com.janani.thesis_system.exception.BusinessRuleException("Invalid credentials. Please make sure there are no extra spaces.");
        }

        System.out.println("Login successful for email: [" + cleanEmail + "]");
        return user;
    }

    public List<User> getAllUsers() {
        return repo.findAll();
    }

    public List<User> getUsersByRole(Role role) {
        return repo.findByRole(role);
    }
}