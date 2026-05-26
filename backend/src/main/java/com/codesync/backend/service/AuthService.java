package com.codesync.backend.service;

import com.codesync.backend.dto.*;
import com.codesync.backend.entity.OtpToken;
import com.codesync.backend.entity.User;
import com.codesync.backend.repository.OtpRepository;
import com.codesync.backend.repository.UserRepository;
import com.codesync.backend.security.JwtService;
import com.codesync.backend.security.RateLimiter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Date;
import java.util.Optional;
import java.util.Random;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final OtpRepository otpRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final MailService mailService;
    private final RateLimiter rateLimiter;

    @Transactional
    public String register(RegisterRequest request) {
        log.info("Starting registration process for email: {}", request.getEmail());
        
        if (!rateLimiter.isAllowed(request.getEmail())) {
            log.warn("Rate limit exceeded for email: {}", request.getEmail());
            throw new RuntimeException("Please wait before requesting another OTP");
        }

        log.debug("Checking for existing verified user with email: {}", request.getEmail());
        Optional<User> existingUser = userRepository.findByEmail(request.getEmail());
        if (existingUser.isPresent() && existingUser.get().isVerified()) {
            log.warn("Registration failed: Email {} already registered and verified", request.getEmail());
            throw new RuntimeException("Email already registered");
        }

        log.debug("Checking for existing verified user with username: {}", request.getUsername());
        Optional<User> userWithUsername = userRepository.findByUsername(request.getUsername());
        if (userWithUsername.isPresent() && userWithUsername.get().isVerified()) {
            if (!userWithUsername.get().getEmail().equals(request.getEmail())) {
                log.warn("Registration failed: Username {} already taken", request.getUsername());
                throw new RuntimeException("Username already taken");
            }
        }

        // Generate OTP
        log.debug("Generating 6-digit OTP for email: {}", request.getEmail());
        String otp = generateOtp();
        
        // Save OTP
        try {
            log.debug("Saving OTP to database for email: {}", request.getEmail());
            otpRepository.deleteByEmailAndType(request.getEmail(), OtpToken.OtpType.REGISTRATION);
            OtpToken otpToken = OtpToken.builder()
                    .email(request.getEmail())
                    .otp(otp)
                    .type(OtpToken.OtpType.REGISTRATION)
                    .createdAt(new Date())
                    .build();
            otpRepository.save(otpToken);
            log.info("OTP saved successfully for email: {}", request.getEmail());
        } catch (Exception e) {
            log.error("Failed to save OTP to MongoDB for email: {}. Error: {}", request.getEmail(), e.getMessage(), e);
            throw new RuntimeException("Failed to save verification code. Please try again.");
        }

        // Send Email
        try {
            log.debug("Attempting to send OTP email to: {}", request.getEmail());
            mailService.sendOtpEmail(request.getEmail(), otp);
            log.info("OTP email triggered successfully for: {}", request.getEmail());
        } catch (Exception e) {
            log.error("Unexpected error triggering OTP email for: {}. Error: {}", request.getEmail(), e.getMessage(), e);
            // Even if async, the call might fail if there's an immediate issue
        }

        try {
            if (existingUser.isPresent()) {
                log.info("Updating existing unverified user: {}", request.getEmail());
                User user = existingUser.get();
                user.setUsername(request.getUsername());
                user.setPassword(passwordEncoder.encode(request.getPassword()));
                user.setUpdatedAt(LocalDateTime.now());
                userRepository.save(user);
            } else {
                log.info("Creating new unverified user: {}", request.getEmail());
                User user = User.builder()
                        .username(request.getUsername())
                        .email(request.getEmail())
                        .password(passwordEncoder.encode(request.getPassword()))
                        .verified(false)
                        .createdAt(LocalDateTime.now())
                        .updatedAt(LocalDateTime.now())
                        .roles(Collections.singleton("USER"))
                        .build();
                userRepository.save(user);
            }
            log.info("User data persisted successfully for email: {}", request.getEmail());
        } catch (Exception e) {
            log.error("Failed to persist user data to MongoDB for email: {}. Error: {}", request.getEmail(), e.getMessage(), e);
            throw new RuntimeException("Failed to create user account. Please try again.");
        }

        return "OTP sent to your email";
    }

    @Transactional
    public String verifyOtp(OtpVerificationRequest request) {
        OtpToken otpToken = otpRepository.findByEmailAndOtpAndType(
                request.getEmail(), request.getOtp(), OtpToken.OtpType.REGISTRATION)
                .orElseThrow(() -> new RuntimeException("Invalid or expired OTP"));

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setVerified(true);
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);
        otpRepository.delete(otpToken);

        return "Account verified successfully. Please login.";
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!user.isVerified()) {
            throw new RuntimeException("Account not verified. Please verify your email.");
        }

        var userDetails = org.springframework.security.core.userdetails.User.builder()
                .username(user.getEmail())
                .password(user.getPassword())
                .roles(user.getRoles().toArray(new String[0]))
                .build();

        String jwtToken = jwtService.generateToken(userDetails);
        return AuthResponse.builder()
                .id(user.getId())
                .token(jwtToken)
                .username(user.getUsername())
                .email(user.getEmail())
                .build();
    }

    @Transactional
    public String forgotPassword(String email) {
        if (!rateLimiter.isAllowed(email)) {
            throw new RuntimeException("Please wait before requesting another OTP");
        }
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with this email"));

        String otp = generateOtp();
        otpRepository.deleteByEmailAndType(email, OtpToken.OtpType.PASSWORD_RESET);
        OtpToken otpToken = OtpToken.builder()
                .email(email)
                .otp(otp)
                .type(OtpToken.OtpType.PASSWORD_RESET)
                .createdAt(new Date())
                .build();
        otpRepository.save(otpToken);

        mailService.sendOtpEmail(email, otp);
        return "Password reset OTP sent to your email";
    }

    @Transactional
    public String resetPassword(PasswordResetRequest request) {
        OtpToken otpToken = otpRepository.findByEmailAndOtpAndType(
                request.getEmail(), request.getOtp(), OtpToken.OtpType.PASSWORD_RESET)
                .orElseThrow(() -> new RuntimeException("Invalid or expired OTP"));

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);
        otpRepository.delete(otpToken);

        return "Password updated successfully";
    }

    private String generateOtp() {
        Random random = new Random();
        int otp = 100000 + random.nextInt(900000);
        return String.valueOf(otp);
    }
}
