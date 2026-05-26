package com.codesync.backend.service;

import com.codesync.backend.entity.User;
import com.codesync.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {

    private final UserRepository userRepository;

    public boolean isUsernameTaken(String username) {
        return userRepository.existsByUsername(username);
    }

    @Transactional
    public void updateUsername(String email, String newUsername) {
        log.info("Attempting to update username for user {} to {}", email, newUsername);
        
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (userRepository.existsByUsername(newUsername) && !user.getUsername().equals(newUsername)) {
            log.warn("Username {} is already taken", newUsername);
            throw new RuntimeException("Username already taken");
        }

        user.setUsername(newUsername);
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);
        log.info("Username updated successfully for user {}", email);
    }

    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}
