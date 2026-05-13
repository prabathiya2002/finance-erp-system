package com.erp.finance.service;

import com.erp.finance.domain.User;
import com.erp.finance.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@Transactional
public class UserService {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    public List<User> getAllUsers() {
        List<User> users = new ArrayList<>();
        userRepository.findAll().forEach(users::add);
        return users;
    }
    
    public User getUserById(String id) {
        return userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found"));
    }
    
    public User getUserByUsername(String username) {
        return userRepository.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("User not found"));
    }
    
    public User createUser(User user) {
        if (user == null) {
            throw new IllegalArgumentException("User payload is required");
        }

        String normalizedUsername = normalizeLoginField(user.getUsername());
        String normalizedEmail = normalizeLoginField(user.getEmail());
        String rawPassword = user.getPassword() == null ? null : user.getPassword().trim();

        if (normalizedUsername == null) {
            throw new IllegalArgumentException("Username is required");
        }

        if (normalizedEmail == null) {
            throw new IllegalArgumentException("Email is required");
        }

        if (rawPassword == null || rawPassword.isEmpty()) {
            throw new IllegalArgumentException("Password is required");
        }

        // Validate username uniqueness
        if (userRepository.existsByUsernameIgnoreCase(normalizedUsername)) {
            throw new IllegalArgumentException("Username already exists");
        }
        
        // Validate email uniqueness
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new IllegalArgumentException("Email already exists");
        }

        user.setUsername(normalizedUsername);
        user.setEmail(normalizedEmail);
        
        // Encode password
        user.setPassword(passwordEncoder.encode(rawPassword));
        if (user.getRole() == null) {
            user.setRole(User.UserRole.ASSISTANT_ACCOUNTANT);
        }
        user.setCreatedDate(LocalDateTime.now());
        if (user.getStatus() == null) {
            user.setStatus(User.UserStatus.ACTIVE);
        }
        
        return userRepository.save(user);
    }
    
    public User updateUser(String id, User userDetails) {
        User user = getUserById(id);
        
        // Update only if username changed and not already taken
        String normalizedUsername = normalizeLoginField(userDetails.getUsername());
        if (normalizedUsername != null && !user.getUsername().equalsIgnoreCase(normalizedUsername)) {
            if (userRepository.existsByUsernameIgnoreCase(normalizedUsername)) {
                throw new IllegalArgumentException("Username already exists");
            }
            user.setUsername(normalizedUsername);
        }
        
        // Update only if email changed and not already taken
        String normalizedEmail = normalizeLoginField(userDetails.getEmail());
        if (normalizedEmail != null && !user.getEmail().equalsIgnoreCase(normalizedEmail)) {
            if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
                throw new IllegalArgumentException("Email already exists");
            }
            user.setEmail(normalizedEmail);
        }
        
        // Update other fields only if provided (not null and not empty)
        if (userDetails.getFullName() != null && !userDetails.getFullName().isEmpty()) {
            user.setFullName(userDetails.getFullName());
        }
        if (userDetails.getPhone() != null) {
            user.setPhone(userDetails.getPhone());
        }
        if (userDetails.getRole() != null) {
            user.setRole(userDetails.getRole());
        }
        if (userDetails.getStatus() != null) {
            user.setStatus(userDetails.getStatus());
        }
        if (userDetails.getAvatar() != null) {
            user.setAvatar(userDetails.getAvatar());
        }
        if (userDetails.getDepartment() != null) {
            user.setDepartment(userDetails.getDepartment());
        }
        if (userDetails.getNotes() != null) {
            user.setNotes(userDetails.getNotes());
        }
        
        // Note: Password is NOT updated here - use changePassword endpoint for that
        // We keep the existing password intact
        
        return userRepository.save(user);
    }
    
    public void deleteUser(String id) {
        User user = getUserById(id);
        userRepository.delete(user);
    }
    
    public User changePassword(String id, String newPassword) {
        User user = getUserById(id);
        user.setPassword(passwordEncoder.encode(newPassword));
        return userRepository.save(user);
    }
    
    public User updateLastLogin(String username) {
        User user = getUserByUsername(username);
        user.setLastLogin(LocalDateTime.now());
        return userRepository.save(user);
    }
    
    public List<User> getUsersByRole(User.UserRole role) {
        return userRepository.findByRole(role);
    }
    
    public List<User> getUsersByStatus(User.UserStatus status) {
        return userRepository.findByStatus(status);
    }

    public boolean hasAnyUser() {
        return userRepository.count() > 0;
    }

    public boolean hasAdminUser() {
        return userRepository.existsByRole(User.UserRole.ADMIN)
            || userRepository.existsByRole(User.UserRole.SYSTEM_ADMIN);
    }

    private String normalizeLoginField(String value) {
        if (value == null) {
            return null;
        }
        String normalized = value.trim().toLowerCase();
        return normalized.isEmpty() ? null : normalized;
    }
}
