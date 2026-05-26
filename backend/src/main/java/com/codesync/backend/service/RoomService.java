package com.codesync.backend.service;

import com.codesync.backend.entity.Room;
import com.codesync.backend.entity.Snippet;
import com.codesync.backend.entity.User;
import com.codesync.backend.repository.RoomRepository;
import com.codesync.backend.repository.SnippetRepository;
import com.codesync.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RoomService {

    private final RoomRepository roomRepository;
    private final SnippetRepository snippetRepository;
    private final UserRepository userRepository;

    public Room createRoom(Room room, String creatorEmail) {
        User creator = userRepository.findByEmail(creatorEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        room.setCreatorId(creator.getId());
        room.setCreatedAt(LocalDateTime.now());
        room.setUpdatedAt(LocalDateTime.now());
        room.getParticipantIds().add(creator.getId());
        return roomRepository.save(room);
    }

    public Room joinRoom(String roomId, String userEmail) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("Room not found"));
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        room.getParticipantIds().add(user.getId());
        room.setUpdatedAt(LocalDateTime.now());
        return roomRepository.save(room);
    }

    public void leaveRoom(String roomId, String userEmail) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("Room not found"));
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        room.getParticipantIds().remove(user.getId());
        room.setUpdatedAt(LocalDateTime.now());
        roomRepository.save(room);
    }

    public List<Room> getUserRooms(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return roomRepository.findByParticipantIdsContaining(user.getId());
    }

    public Room getRoom(String roomId) {
        return roomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("Room not found"));
    }

    public Room updateRoomCode(String roomId, String code) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("Room not found"));
        room.setCurrentCode(code);
        room.setUpdatedAt(LocalDateTime.now());
        return roomRepository.save(room);
    }

    public Snippet saveSnippet(Snippet snippet, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        snippet.setUserId(user.getId());
        snippet.setCreatedAt(LocalDateTime.now());
        snippet.setUpdatedAt(LocalDateTime.now());
        return snippetRepository.save(snippet);
    }

    public List<Snippet> getUserSnippets(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return snippetRepository.findByUserId(user.getId());
    }
}
