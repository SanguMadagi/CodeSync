import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Plus, Loader2, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import RoomCard from '../components/RoomCard';
import SearchInput from '../components/SearchInput';
import JoinRoomModal from '../components/JoinRoomModal';

const SharedRooms = () => {
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showJoinModal, setShowJoinModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const res = await api.get('/rooms');
      
      if (!user?.id) {
        console.warn("User ID not available for room filtering");
        setRooms([]); // Better to show empty than owned rooms
        return;
      }

      // Filter rooms where:
      // 1. Current user is NOT the creator
      // 2. Current user IS a participant (should already be true from API, but let's be safe)
      const sharedRooms = res.data.filter((room) => 
        room.creatorId !== user.id && 
        (room.participantIds?.includes(user.id) || room.sharedWith?.includes(user.email))
      );
      setRooms(sharedRooms);
    } catch (err) {
      toast.error("Failed to fetch shared rooms");
    } finally {
      setLoading(false);
    }
  };

  const filteredRooms = useMemo(() => {
    if (!searchQuery.trim()) return rooms;
    const query = searchQuery.toLowerCase();
    return rooms.filter(room => 
      room.name.toLowerCase().includes(query) || 
      room.description?.toLowerCase().includes(query) ||
      room.language.toLowerCase().includes(query)
    );
  }, [rooms, searchQuery]);

  return (
    <DashboardLayout>
      <div className="p-4 md:p-8 max-w-7xl mx-auto">
        <header className="mb-10">
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent"
          >
            Shared With Me
          </motion.h1>
          <p className="text-gray-500">Rooms where you are a collaborator.</p>
        </header>

        {/* Search Bar */}
        <div className="mb-10 max-w-2xl">
          <SearchInput 
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search shared rooms..."
          />
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center h-64 gap-4">
            <Loader2 className="animate-spin text-primary w-10 h-10" />
            <p className="text-sm text-gray-500 animate-pulse">Loading collaborations...</p>
          </div>
        ) : filteredRooms.length > 0 ? (
          <motion.div 
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence>
              {filteredRooms.map((room) => (
                <motion.div
                  key={room.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                >
                  <RoomCard room={room} onClick={() => navigate(`/room/${room.id}`)} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-16 text-center border-dashed border-white/10 bg-white/[0.02]"
          >
            <div className="w-20 h-20 bg-secondary/5 rounded-2xl flex items-center justify-center mx-auto mb-6 text-secondary/40 border border-secondary/10">
              <Users size={40} />
            </div>
            <h3 className="text-xl font-bold mb-2">
              {searchQuery ? "No matching shared rooms" : "No shared rooms yet"}
            </h3>
            <p className="text-gray-500 mb-8 max-w-xs mx-auto">
              {searchQuery 
                ? `We couldn't find any shared rooms matching "${searchQuery}".` 
                : "You haven't been invited to any rooms yet. Ask your teammates for a Room ID!"}
            </p>
            {!searchQuery && (
              <button 
                onClick={() => setShowJoinModal(true)}
                className="primary-button inline-flex items-center gap-2 px-8 py-3"
              >
                <Plus size={18} /> Join a new room
              </button>
            )}
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="secondary-button inline-flex items-center gap-2 px-8 py-3"
              >
                Clear search
              </button>
            )}
          </motion.div>
        )}
      </div>

      <JoinRoomModal 
        isOpen={showJoinModal} 
        onClose={() => setShowJoinModal(false)} 
      />
    </DashboardLayout>
  );
};

export default SharedRooms;
