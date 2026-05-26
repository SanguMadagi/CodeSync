import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Send, MessageSquare, Code, Copy, 
  LogOut, Save, Settings, ChevronLeft, 
  Wifi, WifiOff, Loader2, Sparkles, Terminal
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWebSocket } from '../hooks/useWebSocket';
import api from '../services/api';
import toast from 'react-hot-toast';

const CodingRoom = () => {
  const { roomId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [roomInfo, setRoomInfo] = useState(null);
  const [editorValue, setEditorValue] = useState('');
  const [chatMessage, setChatMessage] = useState('');
  const [showChat, setShowChat] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  
  const { 
    isConnected, 
    participants, 
    messages, 
    code: remoteCode, 
    sendMessage, 
    sendCodeUpdate 
  } = useWebSocket(roomId);

  const editorRef = useRef(null);

  useEffect(() => {
    fetchRoomInfo();
  }, [roomId]);

  useEffect(() => {
    if (remoteCode !== undefined && remoteCode !== editorValue) {
      setEditorValue(remoteCode);
    }
  }, [remoteCode]);

  const fetchRoomInfo = async () => {
    try {
      const res = await api.get(`/rooms/${roomId}`);
      setRoomInfo(res.data);
      setEditorValue(res.data.currentCode || '');
    } catch (err) {
      toast.error("Room not found");
      navigate('/dashboard');
    }
  };

  const handleEditorChange = (value) => {
    if (value === undefined) return;
    setEditorValue(value);
    sendCodeUpdate(value);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    sendMessage(chatMessage);
    setChatMessage('');
  };

  const handleSaveCode = async () => {
    setIsSaving(true);
    try {
      await api.put(`/rooms/${roomId}/code`, { code: editorValue });
      setLastSaved(new Date());
      toast.success("Progress saved");
    } catch (err) {
      toast.error("Failed to save code");
    } finally {
      setIsSaving(false);
    }
  };

  const copyRoomId = () => {
    navigator.clipboard.writeText(roomId);
    toast.success("Room ID copied to clipboard");
  };

  const leaveRoom = async () => {
    try {
      await api.post(`/rooms/${roomId}/leave`);
      navigate('/dashboard');
    } catch (err) {
      navigate('/dashboard');
    }
  };

  if (!roomInfo) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="animate-spin text-primary w-12 h-12 mx-auto mb-4" />
          <p className="text-gray-400">Loading room...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background text-white overflow-hidden">
      {/* Header */}
      <header className="h-16 border-b border-white/10 px-6 flex items-center justify-between bg-surface/50 backdrop-blur-md z-10">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
            <ChevronLeft size={20} className="text-gray-400" />
          </button>
          <div className="h-8 w-[1px] bg-white/10" />
          <div>
            <h1 className="text-sm font-bold flex items-center gap-2">
              <Code size={16} className="text-primary" />
              {roomInfo.name}
            </h1>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[10px] text-gray-500 uppercase tracking-widest">{roomInfo.language}</span>
              <span className="text-[10px] text-gray-700">•</span>
              <div className="flex items-center gap-1.5">
                {isConnected ? (
                  <>
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-[10px] text-green-500/80 font-medium">LIVE</span>
                  </>
                ) : (
                  <>
                    <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                    <span className="text-[10px] text-red-500/80 font-medium">DISCONNECTED</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/5">
            <Users size={14} className="text-gray-400" />
            <span className="text-xs font-medium">{participants.length} online</span>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={copyRoomId}
              className="p-2 hover:bg-white/5 rounded-lg transition-colors text-gray-400 group relative"
              title="Copy Room ID"
            >
              <Copy size={18} />
            </button>
            <button 
              onClick={handleSaveCode}
              disabled={isSaving}
              className="secondary-button py-1.5 px-4 text-xs flex items-center gap-2"
            >
              {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              Save
            </button>
            <button 
              onClick={leaveRoom}
              className="bg-red-500/10 hover:bg-red-500/20 text-red-500 px-4 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-2"
            >
              <LogOut size={14} /> Leave
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Editor Section */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 relative">
            <Editor
              height="100%"
              theme="vs-dark"
              language={roomInfo.language.toLowerCase()}
              value={editorValue}
              onChange={handleEditorChange}
              options={{
                fontSize: 14,
                fontFamily: "'Fira Code', monospace",
                minimap: { enabled: true },
                scrollbar: { vertical: 'hidden', horizontal: 'hidden' },
                padding: { top: 20 },
                lineNumbers: 'on',
                roundedSelection: true,
                scrollBeyondLastLine: false,
                readOnly: false,
                automaticLayout: true,
                cursorSmoothCaretAnimation: 'on',
                cursorBlinking: 'smooth',
                renderLineHighlight: 'all',
                contextmenu: true,
              }}
              onMount={(editor) => {
                editorRef.current = editor;
              }}
            />
          </div>
          
          {/* Footer Info */}
          <div className="h-8 bg-surface border-t border-white/5 px-4 flex items-center justify-between text-[10px] text-gray-500 font-mono">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1"><Terminal size={10} /> {roomInfo.language}</span>
              <span>UTF-8</span>
            </div>
            <div className="flex items-center gap-4">
              {lastSaved && <span>Last saved: {lastSaved.toLocaleTimeString()}</span>}
              <span className="text-primary font-bold">CodeSync v1.0</span>
            </div>
          </div>
        </div>

        {/* Sidebar (Chat & Participants) */}
        <aside 
          className={`border-l border-white/10 bg-surface/30 backdrop-blur-xl transition-all duration-300 flex flex-col ${showChat ? 'w-80' : 'w-0'}`}
        >
          <div className="flex flex-col h-full overflow-hidden">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <h2 className="text-sm font-bold flex items-center gap-2">
                <MessageSquare size={16} className="text-secondary" />
                Live Chat
              </h2>
              <button 
                onClick={() => setShowChat(false)}
                className="p-1 hover:bg-white/5 rounded text-gray-500"
              >
                <ChevronLeft size={16} className="rotate-180" />
              </button>
            </div>

            {/* Participants List */}
            <div className="p-4 border-b border-white/10">
              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3">Online Participants</p>
              <div className="flex flex-wrap gap-2">
                {participants.map((p) => (
                  <div key={p} className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-white/5 border border-white/5 text-[10px] font-medium">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                    {p}
                  </div>
                ))}
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-20">
                  <MessageSquare size={48} className="mb-2" />
                  <p className="text-xs">No messages yet. <br /> Start the conversation!</p>
                </div>
              ) : (
                messages.map((msg, i) => (
                  <div key={i} className={`flex flex-col ${msg.senderUsername === user?.username ? 'items-end' : 'items-start'}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold text-gray-500">{msg.senderUsername}</span>
                      <span className="text-[8px] text-gray-700">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <div className={`px-3 py-2 rounded-2xl text-xs max-w-[90%] ${msg.senderUsername === user?.username ? 'bg-primary text-white rounded-tr-none' : 'bg-white/5 text-gray-300 rounded-tl-none border border-white/5'}`}>
                      {msg.content}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Chat Input */}
            <div className="p-4 border-t border-white/10">
              <form onSubmit={handleSendMessage} className="relative">
                <input 
                  type="text" 
                  placeholder="Type a message..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-4 pr-10 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                />
                <button 
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-primary hover:text-white transition-colors"
                >
                  <Send size={18} />
                </button>
              </form>
            </div>
          </div>
        </aside>

        {/* Chat Toggle (when closed) */}
        {!showChat && (
          <button 
            onClick={() => setShowChat(true)}
            className="absolute right-6 bottom-14 w-12 h-12 rounded-full bg-primary flex items-center justify-center shadow-lg shadow-primary/40 hover:scale-110 transition-transform z-20"
          >
            <MessageSquare className="text-white" />
          </button>
        )}
      </div>
    </div>
  );
};

export default CodingRoom;
