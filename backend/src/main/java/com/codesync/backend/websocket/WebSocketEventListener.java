package com.codesync.backend.websocket;

import com.codesync.backend.service.PresenceService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.SimpMessageSendingOperations;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

import java.util.HashMap;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class WebSocketEventListener {

    private final PresenceService presenceService;
    private final SimpMessageSendingOperations messagingTemplate;

    @EventListener
    public void handleWebSocketDisconnectListener(SessionDisconnectEvent event) {
        StompHeaderAccessor headerAccessor = StompHeaderAccessor.wrap(event.getMessage());
        String sessionId = headerAccessor.getSessionId();
        
        String result = presenceService.removeParticipant(sessionId);
        if (result != null) {
            String[] parts = result.split(":");
            String roomId = parts[0];
            String username = parts[1];
            
            log.info("User Disconnected : " + username);

            Map<String, Object> message = new HashMap<>();
            message.put("type", "LEAVE");
            message.put("username", username);
            message.put("participants", presenceService.getParticipants(roomId));

            messagingTemplate.convertAndSend("/topic/room/" + roomId + "/presence", message);
        }
    }
}
