import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  User, Mail, Calendar, Hash, Code, 
  Settings, LogOut, Shield, ChevronRight,
  Loader2, Camera, Edit3
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';

const Profile = () => {
  const { user, logout, updateUser } = useAuth();
  const [stats, setStats] = useState({ rooms: 0, snippets: 0 });
  const [loading, setLoading] = useState(true);
  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [newUsername, setNewUsername] = useState(user?.username || '');
  const [updatingUsername, setUpdatingUsername] = useState(false);
  
  // Preferences state
  const [preferences, setPreferences] = useState(() => {
    const saved = localStorage.getItem('user_preferences');
    return saved ? JSON.parse(saved) : {
      defaultLanguage: 'JavaScript',
      emailNotifications: true
    };
  });

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    localStorage.setItem('user_preferences', JSON.stringify(preferences));
  }, [preferences]);

  const fetchStats = async () => {
    try {
      const [roomsRes, snippetsRes] = await Promise.all([
        api.get('/rooms'),
        api.get('/rooms/snippets')
      ]);
      setStats({
        rooms: roomsRes.data.length,
        snippets: snippetsRes.data.length
      });
    } catch (err) {
      console.error("Failed to fetch stats");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUsername = async () => {
    const trimmedUsername = newUsername.trim();
    if (!trimmedUsername) return toast.error("Username cannot be empty");
    if (trimmedUsername === user?.username) return setIsEditingUsername(false);
    
    // Simple validation
    if (trimmedUsername.length < 3) return toast.error("Username too short");
    if (trimmedUsername.length > 20) return toast.error("Username too long");

    setUpdatingUsername(true);
    try {
      const res = await api.put('/users/profile/username', { username: trimmedUsername });
      
      if (user) {
        updateUser({ ...user, username: trimmedUsername });
      }
      
      toast.success(res.data.message);
      setIsEditingUsername(false);
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to update username");
    } finally {
      setUpdatingUsername(false);
    }
  };

  const languages = ['JavaScript', 'TypeScript', 'Java', 'Python', 'C++', 'Go'];

  return (
    <DashboardLayout>
      <div className="p-4 md:p-8 max-w-5xl mx-auto">
        <header className="mb-10">
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent"
          >
            My Profile
          </motion.h1>
          <p className="text-gray-500">Manage your account and preferences.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: User Card */}
          <div className="lg:col-span-1 space-y-6">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-8 text-center relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-br from-primary/20 to-secondary/20" />
              
              <div className="relative mt-8">
                <div className="w-24 h-24 rounded-full bg-background border-4 border-white/10 flex items-center justify-center mx-auto text-4xl font-bold text-primary relative group shadow-2xl">
                  {user?.username?.[0]?.toUpperCase()}
                </div>
              </div>

              <div className="mt-6">
                <h2 className="text-xl font-bold text-white">{user?.username}</h2>
                <p className="text-sm text-gray-500 font-medium">{user?.email}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-8 pt-8 border-t border-white/5">
                <div className="p-3 rounded-2xl bg-white/[0.02] border border-white/5">
                  <p className="text-2xl font-bold text-white">{stats.rooms}</p>
                  <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Rooms</p>
                </div>
                <div className="p-3 rounded-2xl bg-white/[0.02] border border-white/5">
                  <p className="text-2xl font-bold text-white">{stats.snippets}</p>
                  <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Snippets</p>
                </div>
              </div>

              <button 
                onClick={logout}
                className="w-full mt-8 py-3 rounded-xl border border-red-500/20 text-red-500 text-sm font-bold hover:bg-red-500/10 transition-all flex items-center justify-center gap-2 group"
              >
                <LogOut size={16} className="group-hover:-translate-x-1 transition-transform" /> Log out
              </button>
            </motion.div>
          </div>

          {/* Right Column: Details & Settings */}
          <div className="lg:col-span-2 space-y-6">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-8"
            >
              <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                <User size={18} className="text-primary" />
                Account Details
              </h3>
              <div className="space-y-8">
                {/* Display Name Section */}
                <div className="flex items-start gap-4 group">
                  <div className="mt-1 p-2 bg-white/5 rounded-lg">
                    <User className="text-gray-400" size={18} />
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-1">Display Name</p>
                    {isEditingUsername ? (
                      <div className="flex gap-2 mt-2">
                        <input 
                          type="text"
                          autoFocus
                          className="input-field py-1.5 px-3 text-sm"
                          value={newUsername}
                          onChange={(e) => setNewUsername(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleUpdateUsername()}
                          disabled={updatingUsername}
                        />
                        <button 
                          onClick={handleUpdateUsername}
                          disabled={updatingUsername}
                          className="px-4 py-1.5 bg-primary rounded-lg text-xs font-bold disabled:opacity-50"
                        >
                          {updatingUsername ? <Loader2 size={14} className="animate-spin" /> : 'Save'}
                        </button>
                        <button 
                          onClick={() => {
                            setIsEditingUsername(false);
                            setNewUsername(user?.username || '');
                          }}
                          disabled={updatingUsername}
                          className="px-4 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-bold"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-white">{user?.username || "N/A"}</p>
                        <button 
                          onClick={() => setIsEditingUsername(true)}
                          className="text-[10px] font-bold text-primary hover:underline uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          Edit
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <DetailItem 
                  icon={<Mail size={18} />} 
                  label="Email Address" 
                  value={user?.email || "N/A"} 
                />
                
                <DetailItem 
                  icon={<Calendar size={18} />} 
                  label="Member Since" 
                  value="May 2026" 
                />
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-card p-8"
            >
              <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                <Settings size={18} className="text-secondary" />
                Preferences
              </h3>
              <div className="space-y-8">
                <div className="flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg text-primary group-hover:scale-110 transition-transform">
                      <Code size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-bold">Default Language</p>
                      <p className="text-xs text-gray-500">Auto-select for new rooms</p>
                    </div>
                  </div>
                  <select 
                    value={preferences.defaultLanguage}
                    onChange={(e) => {
                      setPreferences({...preferences, defaultLanguage: e.target.value});
                      toast.success(`Language set to ${e.target.value}`);
                    }}
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer hover:bg-white/[0.08] transition-all"
                  >
                    {languages.map(lang => (
                      <option key={lang} value={lang} className="bg-[#1f2937]">{lang}</option>
                    ))}
                  </select>
                </div>
                
                <div className="flex items-center justify-between border-t border-white/5 pt-8 group">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-secondary/10 rounded-lg text-secondary group-hover:scale-110 transition-transform">
                      <Mail size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-bold">Email Notifications</p>
                      <p className="text-xs text-gray-500">Updates about shared rooms</p>
                    </div>
                  </div>
                  <div 
                    onClick={() => {
                      const newValue = !preferences.emailNotifications;
                      setPreferences({...preferences, emailNotifications: newValue});
                      toast.success(newValue ? "Notifications enabled" : "Notifications disabled");
                    }}
                    className={`w-12 h-6 rounded-full relative cursor-pointer transition-all duration-300 shadow-inner ${preferences.emailNotifications ? 'bg-primary' : 'bg-white/10'}`}
                  >
                    <motion.div 
                      animate={{ x: preferences.emailNotifications ? 24 : 4 }}
                      className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-lg"
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

const DetailItem = ({ icon, label, value }) => (
  <div className="flex items-start gap-4">
    <div className="mt-1 p-2 bg-white/5 rounded-lg text-gray-400">
      {icon}
    </div>
    <div className="flex-1">
      <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-1">{label}</p>
      <p className="text-sm font-medium text-white/80">{value}</p>
    </div>
  </div>
);

export default Profile;
