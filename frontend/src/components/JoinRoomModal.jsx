import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';

const JoinRoomModal = ({ isOpen, onClose }) => {
  const [joinRoomId, setJoinRoomId] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleJoinRoom = async (e) => {
    e.preventDefault();
    if (!joinRoomId.trim()) return;

    setLoading(true);
    try {
      const res = await api.post(`/rooms/${joinRoomId}/join`);
      toast.success("Joined room!");
      onClose();
      navigate(`/room/${res.data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || "Room not found or invalid ID");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
          onKeyDown={(e) => e.key === 'Escape' && onClose()}
        >
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="glass-card w-full max-w-md p-8 border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-bold mb-6">Join Room</h2>
            <p className="text-sm text-gray-500 mb-6">Enter the room ID provided by the host to start collaborating.</p>
            
            <form onSubmit={handleJoinRoom} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm text-gray-400 font-medium">Room ID</label>
                <input 
                  type="text" 
                  required
                  autoFocus
                  placeholder="Paste room ID here..."
                  className="input-field py-3 focus:ring-2 focus:ring-primary/50 outline-none"
                  value={joinRoomId}
                  onChange={(e) => setJoinRoomId(e.target.value)}
                  disabled={loading}
                />
              </div>
              
              <div className="flex justify-end gap-3 pt-4">
                <button 
                  type="button" 
                  onClick={onClose} 
                  className="secondary-button px-6"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="primary-button px-6 shadow-lg shadow-primary/20 flex items-center gap-2"
                  disabled={loading}
                >
                  {loading ? "Joining..." : "Join Room"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default JoinRoomModal;
