package com.codesync.backend.controller;

import com.codesync.backend.entity.Room;
import com.codesync.backend.entity.Snippet;
import com.codesync.backend.service.RoomService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rooms")
@RequiredArgsConstructor
public class RoomController {

    private final RoomService roomService;

    @PostMapping
    public ResponseEntity<Room> createRoom(@RequestBody Room room, @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(roomService.createRoom(room, userDetails.getUsername()));
    }

    @PostMapping("/{roomId}/join")
    public ResponseEntity<Room> joinRoom(@PathVariable String roomId, @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(roomService.joinRoom(roomId, userDetails.getUsername()));
    }

    @PostMapping("/{roomId}/leave")
    public ResponseEntity<Void> leaveRoom(@PathVariable String roomId, @AuthenticationPrincipal UserDetails userDetails) {
        roomService.leaveRoom(roomId, userDetails.getUsername());
        return ResponseEntity.ok().build();
    }

    @GetMapping
    public ResponseEntity<List<Room>> getUserRooms(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(roomService.getUserRooms(userDetails.getUsername()));
    }

    @GetMapping("/{roomId}")
    public ResponseEntity<Room> getRoom(@PathVariable String roomId) {
        return ResponseEntity.ok(roomService.getRoom(roomId));
    }

    @PutMapping("/{roomId}/code")
    public ResponseEntity<Room> updateCode(@PathVariable String roomId, @RequestBody Map<String, String> payload) {
        return ResponseEntity.ok(roomService.updateRoomCode(roomId, payload.get("code")));
    }

    @PostMapping("/snippets")
    public ResponseEntity<Snippet> saveSnippet(@RequestBody Snippet snippet, @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(roomService.saveSnippet(snippet, userDetails.getUsername()));
    }

    @GetMapping("/snippets")
    public ResponseEntity<List<Snippet>> getUserSnippets(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(roomService.getUserSnippets(userDetails.getUsername()));
    }
}
