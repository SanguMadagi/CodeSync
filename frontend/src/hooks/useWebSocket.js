import { useEffect, useState, useCallback } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export const useWebSocket = (roomId) => {
  const { user, token } = useAuth();
  const [stompClient, setStompClient] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [participants, setParticipants] = useState([]);
  const [messages, setMessages] = useState([]);
  const [code, setCode] = useState('');
  
  const onMessageReceived = useCallback((payload) => {
    const message = JSON.parse(payload.body);
    setMessages(prev => [...prev, message]);
  }, []);

  const onPresenceReceived = useCallback((payload) => {
    const data = JSON.parse(payload.body);
    setParticipants(data.participants);
    if (data.type === 'JOIN' && data.username !== user?.username) {
      toast.success(`${data.username} joined the room`);
    } else if (data.type === 'LEAVE') {
      toast(`${data.username} left the room`, { icon: '👋' });
    }
  }, [user?.username]);

  const onCodeReceived = useCallback((payload) => {
    const data = JSON.parse(payload.body);
    if (data.sender !== user?.username) {
      setCode(data.code);
    }
  }, [user?.username]);

  useEffect(() => {
    if (!roomId || !user || !token) return;

    // Use relative URL to leverage Vite proxy
    const socket = new SockJS('/ws');
    const client = new Client({
      webSocketFactory: () => socket,
      connectHeaders: {
        Authorization: `Bearer ${token}`
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onConnect: () => {
        setIsConnected(true);
        client.subscribe(`/topic/room/${roomId}/presence`, onPresenceReceived);
        client.subscribe(`/topic/room/${roomId}/chat`, onMessageReceived);
        client.subscribe(`/topic/room/${roomId}/code`, onCodeReceived);

        client.publish({
          destination: `/app/room/${roomId}/join`,
          body: JSON.stringify({ username: user.username })
        });
      },
      onDisconnect: () => {
        setIsConnected(false);
      },
      onStompError: (frame) => {
        console.error('Broker reported error: ' + frame.headers['message']);
        console.error('Additional details: ' + frame.body);
        setIsConnected(false);
      },
      onWebSocketError: (event) => {
        console.error('WebSocket error', event);
        setIsConnected(false);
      }
    });

    client.activate();
    setStompClient(client);

    return () => {
      if (client && client.active) {
        client.deactivate();
      }
    };
  }, [roomId, user, token, onPresenceReceived, onMessageReceived, onCodeReceived]);

  const sendMessage = (content) => {
    if (stompClient && isConnected) {
      stompClient.publish({
        destination: `/app/room/${roomId}/chat`,
        body: JSON.stringify({
          roomId,
          senderId: user?.email, // Using email as ID for simplicity
          senderUsername: user?.username,
          content
        })
      });
    }
  };

  const sendCodeUpdate = (newCode) => {
    if (stompClient && isConnected) {
      stompClient.publish({
        destination: `/app/room/${roomId}/code`,
        body: JSON.stringify({
          code: newCode,
          sender: user?.username
        })
      });
    }
  };

  return {
    isConnected,
    participants,
    messages,
    code,
    sendMessage,
    sendCodeUpdate
  };
};
