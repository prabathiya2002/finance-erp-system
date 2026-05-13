package com.erp.finance.web;

import com.erp.finance.domain.User;
import com.erp.finance.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:4200", allowCredentials = "true")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/bootstrap-status")
    public Map<String, Object> bootstrapStatus() {
        Map<String, Object> status = new HashMap<>();
        status.put("requiresAdminSignup", !userService.hasAdminUser());
        status.put("hasUsers", userService.hasAnyUser());
        return status;
    }

    @PostMapping("/signup")
    public ResponseEntity<?> signupAdmin(@RequestBody SignupRequest request) {
        if (userService.hasAdminUser()) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of("message", "Admin account already exists. Please sign in."));
        }

        if (request == null || isBlank(request.getEmail()) || isBlank(request.getPassword())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email and password are required."));
        }

        String derivedUsername = isBlank(request.getUsername())
            ? request.getEmail().trim().toLowerCase()
            : request.getUsername().trim();

        User user = new User();
        user.setUsername(derivedUsername);
        user.setPassword(request.getPassword().trim());
        user.setEmail(request.getEmail().trim().toLowerCase());
        user.setFullName(isBlank(request.getFullName()) ? "Administrator" : request.getFullName().trim());
        user.setRole(User.UserRole.ADMIN);
        user.setStatus(User.UserStatus.ACTIVE);

        try {
            User created = userService.createUser(user);
            created.setPassword(null);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
        }
    }

    @GetMapping("/me")
    public Map<String, Object> getCurrentUser(Authentication authentication) {
        Map<String, Object> userInfo = new HashMap<>();
        
        if (authentication != null && authentication.isAuthenticated()) {
            userInfo.put("username", authentication.getName());
            userInfo.put("roles", authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList()));
            
            // Admin and accountant roles can perform edit actions in the UI.
            boolean canEdit = authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(role -> role.equals("ROLE_ACCOUNTANT") || role.equals("ROLE_SYSTEM_ADMIN") || role.equals("ROLE_ADMIN"));
            userInfo.put("canEdit", canEdit);
        } else {
            userInfo.put("username", "anonymous");
            userInfo.put("roles", new String[]{});
            userInfo.put("canEdit", false);
        }
        
        return userInfo;
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    public static class SignupRequest {
        private String username;

        private String email;

        private String password;

        private String fullName;

        public String getUsername() {
            return username;
        }

        public void setUsername(String username) {
            this.username = username;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }

        public String getFullName() {
            return fullName;
        }

        public void setFullName(String fullName) {
            this.fullName = fullName;
        }
    }
}
