package com.codesync.backend.security;

import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;

@Component
public class RateLimiter {
    private final Map<String, Long> lastRequestTime = new ConcurrentHashMap<>();
    private static final long MIN_INTERVAL = TimeUnit.SECONDS.toMillis(30); // 30 seconds between OTP requests

    public boolean isAllowed(String email) {
        long currentTime = System.currentTimeMillis();
        Long lastTime = lastRequestTime.get(email);
        
        if (lastTime != null && (currentTime - lastTime) < MIN_INTERVAL) {
            return false;
        }
        
        lastRequestTime.put(email, currentTime);
        return true;
    }
}
