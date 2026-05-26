import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Users, Code, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import RoomCard from '../components/RoomCard';
import SearchInput from '../components/SearchInput';
import JoinRoomModal from '../components/JoinRoomModal';

const Dashboard = () => {
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [newRoom, setNewRoom] = useState({ name: '', description: '', language: 'javascript' });
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const res = await api.get('/rooms');
      
      if (!user?.id) {
        console.warn("User ID not available for room filtering");
        setRooms(res.data); // Fallback to showing all if ID is missing
        return;
      }

      // Show ONLY rooms created by the current user in Overview
      const ownedRooms = res.data.filter((room) => room.creatorId === user.id);
      setRooms(ownedRooms);
    } catch (err) {
      toast.error("Failed to fetch rooms");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/rooms', newRoom);
      toast.success("Room created!");
      setShowCreateModal(false);
      navigate(`/room/${res.data.id}`);
    } catch (err) {
      toast.error("Failed to create room");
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
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <motion.h1 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent"
            >
              Welcome back, {user?.username}
            </motion.h1>
            <p className="text-gray-500">Pick up where you left off or start something new.</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setShowJoinModal(true)}
              className="secondary-button py-2.5 px-5 text-sm flex items-center gap-2 hover:bg-white/10 transition-all"
            >
              <Users size={18} /> Join Room
            </button>
            <button 
              onClick={() => setShowCreateModal(true)}
              className="primary-button py-2.5 px-5 text-sm flex items-center gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all"
            >
              <Plus size={18} /> Create Room
            </button>
          </div>
        </header>

        {/* Search Bar */}
        <div className="mb-10 max-w-2xl">
          <SearchInput 
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by name, description, or language..."
          />
        </div>

        {/* Recent Rooms */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold flex items-center gap-2">
              Recent Rooms
              <span className="text-[10px] bg-white/5 border border-white/10 px-2 py-0.5 rounded-full text-gray-500">
                {filteredRooms.length}
              </span>
            </h2>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
              <Loader2 className="animate-spin text-primary w-10 h-10" />
              <p className="text-sm text-gray-500 animate-pulse">Fetching your workspaces...</p>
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
              <div className="w-20 h-20 bg-primary/5 rounded-2xl flex items-center justify-center mx-auto mb-6 text-primary/40 border border-primary/10">
                <Code size={40} />
              </div>
              <h3 className="text-xl font-bold mb-2">
                {searchQuery ? "No matching rooms found" : "No rooms found"}
              </h3>
              <p className="text-gray-500 mb-8 max-w-xs mx-auto">
                {searchQuery 
                  ? `We couldn't find any rooms matching "${searchQuery}".` 
                  : "You haven't created or joined any rooms yet. Start collaborating now!"}
              </p>
              {!searchQuery && (
                <button 
                  onClick={() => setShowCreateModal(true)}
                  className="primary-button inline-flex items-center gap-2 px-8 py-3"
                >
                  <Plus size={18} /> Create your first room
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
        </section>
      </div>

      {/* Create Room Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="glass-card w-full max-w-lg p-8 border-white/10"
            >
              <h2 className="text-2xl font-bold mb-6">Create New Room</h2>
              <form onSubmit={handleCreateRoom} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm text-gray-400 font-medium">Room Name</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Frontend Project"
                    className="input-field py-3"
                    value={newRoom.name}
                    onChange={(e) => setNewRoom({...newRoom, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-gray-400 font-medium">Description (optional)</label>
                  <textarea 
                    placeholder="What's this room about?"
                    className="input-field min-h-[120px] py-3"
                    value={newRoom.description}
                    onChange={(e) => setNewRoom({...newRoom, description: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-gray-400 font-medium">Language</label>
                  <select 
                    className="input-field bg-[#1f2937] py-3 cursor-pointer"
                    value={newRoom.language}
                    onChange={(e) => setNewRoom({...newRoom, language: e.target.value})}
                  >
                    <option value="javascript">JavaScript</option>
                    <option value="typescript">TypeScript</option>
                    <option value="python">Python</option>
                    <option value="java">Java</option>
                    <option value="cpp">C++</option>
                    <option value="go">Go</option>
                  </select>
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <button type="button" onClick={() => setShowCreateModal(false)} className="secondary-button px-6">Cancel</button>
                  <button type="submit" className="primary-button px-6 shadow-lg shadow-primary/20">Create Room</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <JoinRoomModal 
        isOpen={showJoinModal} 
        onClose={() => setShowJoinModal(false)} 
      />
    </DashboardLayout>
  );
};

export default Dashboard;
