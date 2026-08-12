package com.aep.customerintelligence.controller;

import com.aep.customerintelligence.entity.User;
import com.aep.customerintelligence.repository.UserRepository;

import jakarta.servlet.http.HttpSession;

import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(
        origins = "http://localhost:5173",
        allowCredentials = "true"
)
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthController(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // =====================================================
    // LOGIN
    // =====================================================

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody Map<String, String> request,
            HttpSession session) {

        String email = request.get("email");
        String password = request.get("password");

        // Validate input
        if (email == null ||
            password == null ||
            email.isBlank() ||
            password.isBlank()) {

            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "message",
                            "Email and password are required"
                    ));
        }

        email = email.trim().toLowerCase();

        // Find user
        User user = userRepository
                .findByEmail(email)
                .orElse(null);

        // Validate credentials
        if (user == null ||
            !passwordEncoder.matches(
                    password,
                    user.getPassword())) {

            return ResponseEntity
                    .status(401)
                    .body(Map.of(
                            "message",
                            "Invalid email or password"
                    ));
        }

        // Store user information in session
        session.setAttribute(
                "userId",
                user.getId()
        );

        session.setAttribute(
                "userEmail",
                user.getEmail()
        );

        session.setAttribute(
                "userName",
                user.getName()
        );

        session.setAttribute(
                "userRole",
                user.getRole()
        );

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "Login successful",

                        "name",
                        user.getName(),

                        "email",
                        user.getEmail(),

                        "role",
                        user.getRole()
                )
        );
    }

    // =====================================================
    // REGISTER
    // =====================================================

    @PostMapping("/register")
    public ResponseEntity<?> register(
            @RequestBody Map<String, String> request) {

        String name = request.get("name");
        String email = request.get("email");
        String password = request.get("password");

        // Validate required fields
        if (name == null ||
            email == null ||
            password == null ||
            name.isBlank() ||
            email.isBlank() ||
            password.isBlank()) {

            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "message",
                            "Name, email and password are required"
                    ));
        }

        name = name.trim();
        email = email.trim().toLowerCase();

        // Validate password
        if (password.length() < 6) {

            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "message",
                            "Password must contain at least 6 characters"
                    ));
        }

        // Check whether email already exists
        if (userRepository.findByEmail(email).isPresent()) {

            return ResponseEntity
                    .status(409)
                    .body(Map.of(
                            "message",
                            "An account with this email already exists"
                    ));
        }

        // Create new user
        User user = new User();

        user.setName(name);
        user.setEmail(email);

        // Encrypt password before saving
        user.setPassword(
                passwordEncoder.encode(password)
        );

        // Default role
        user.setRole("USER");

        // Save user
        userRepository.save(user);

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "Registration successful"
                )
        );
    }

    // =====================================================
    // CURRENT USER
    // =====================================================

    @GetMapping("/me")
    public ResponseEntity<?> currentUser(
            HttpSession session) {

        Object userId =
                session.getAttribute("userId");

        if (userId == null) {

            return ResponseEntity
                    .status(401)
                    .body(Map.of(
                            "message",
                            "Not authenticated"
                    ));
        }

        return ResponseEntity.ok(
                Map.of(
                        "name",
                        session.getAttribute(
                                "userName"
                        ),

                        "email",
                        session.getAttribute(
                                "userEmail"
                        ),

                        "role",
                        session.getAttribute(
                                "userRole"
                        )
                )
        );
    }

    // =====================================================
    // LOGOUT
    // =====================================================

    @PostMapping("/logout")
    public ResponseEntity<?> logout(
            HttpSession session) {

        session.invalidate();

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "Logged out successfully"
                )
        );
    }
}