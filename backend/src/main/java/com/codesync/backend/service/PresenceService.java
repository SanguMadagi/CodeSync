package com.codesync.backend.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArraySet;

@Service
@Slf4j
public class PresenceService {
    // roomId -> set of usernames
    private final Map<String, Set<String>> roomParticipants = new ConcurrentHashMap<>();
    
    // sessionId -> username
    private final Map<String, String> sessionUsernames = new ConcurrentHashMap<>();
    
    // sessionId -> roomId
    private final Map<String, String> sessionRooms = new ConcurrentHashMap<>();

    public void addParticipant(String roomId, String username, String sessionId) {
        roomParticipants.computeIfAbsent(roomId, k -> new CopyOnWriteArraySet<>()).add(username);
        sessionUsernames.put(sessionId, username);
        sessionRooms.put(sessionId, roomId);
        log.info("User {} joined room {}", username, roomId);
    }

    public String removeParticipant(String sessionId) {
        String username = sessionUsernames.remove(sessionId);
        String roomId = sessionRooms.remove(sessionId);
        
        if (roomId != null && username != null) {
            Set<String> participants = roomParticipants.get(roomId);
            if (participants != null) {
                participants.remove(username);
                if (participants.isEmpty()) {
                    roomParticipants.remove(roomId);
                }
            }
            log.info("User {} left room {}", username, roomId);
            return roomId + ":" + username;
        }
        return null;
    }

    public Set<String> getParticipants(String roomId) {
        return roomParticipants.getOrDefault(roomId, new CopyOnWriteArraySet<>());
    }
}
