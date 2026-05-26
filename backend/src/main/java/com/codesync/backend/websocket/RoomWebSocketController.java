package com.codesync.backend.websocket;

import com.codesync.backend.entity.Message;
import com.codesync.backend.repository.MessageRepository;
import com.codesync.backend.repository.RoomRepository;
import com.codesync.backend.service.PresenceService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessageSendingOperations;
import org.springframework.stereotype.Controller;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Controller
@RequiredArgsConstructor
@Slf4j
public class RoomWebSocketController {

    private final PresenceService presenceService;
    private final SimpMessageSendingOperations messagingTemplate;
    private final RoomRepository roomRepository;
    private final MessageRepository messageRepository;

    @MessageMapping("/room/{roomId}/join")
    public void joinRoom(@DestinationVariable String roomId, @Payload Map<String, String> payload, SimpMessageHeaderAccessor headerAccessor) {
        String username = payload.get("username");
        String sessionId = headerAccessor.getSessionId();
        
        presenceService.addParticipant(roomId, username, sessionId);
        
        Map<String, Object> response = new HashMap<>();
        response.put("type", "JOIN");
        response.put("username", username);
        response.put("participants", presenceService.getParticipants(roomId));
        
        messagingTemplate.convertAndSend("/topic/room/" + roomId + "/presence", response);
    }

    @MessageMapping("/room/{roomId}/code")
    public void syncCode(@DestinationVariable String roomId, @Payload Map<String, String> payload) {
        String code = payload.get("code");
        // We don't save to DB on every keystroke, but we might want to occasionally.
        // For now, just broadcast.
        messagingTemplate.convertAndSend("/topic/room/" + roomId + "/code", payload);
    }

    @MessageMapping("/room/{roomId}/chat")
    public void chat(@DestinationVariable String roomId, @Payload Message message) {
        message.setTimestamp(LocalDateTime.now());
        messageRepository.save(message);
        messagingTemplate.convertAndSend("/topic/room/" + roomId + "/chat", message);
    }
}
