import React from 'react';
import { motion } from 'framer-motion';
import { 
  Globe, Users, Hash, Settings, LogOut, Code, User, Menu, X 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

const Sidebar = ({ isOpen, setIsOpen }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const links = [
    { icon: <Globe size={20} />, label: "Overview", path: "/dashboard" },
    { icon: <Users size={20} />, label: "Shared with me", path: "/shared" },
    { icon: <Hash size={20} />, label: "Snippets", path: "/snippets" },
    { icon: <User size={20} />, label: "Profile", path: "/profile" },
  ];

  const handleNavigate = (path) => {
    navigate(path);
    setIsOpen(false);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-50
        w-64 border-r border-white/10 bg-background
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        flex flex-col
      `}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-10">
            <div 
              className="flex items-center gap-2 cursor-pointer" 
              onClick={() => handleNavigate('/dashboard')}
            >
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
                <Code className="text-white w-5 h-5" />
              </div>
              <span className="text-xl font-bold tracking-tight">CodeSync</span>
            </div>
            <button className="md:hidden text-gray-400" onClick={() => setIsOpen(false)}>
              <X size={20} />
            </button>
          </div>

          <nav className="space-y-2">
            {links.map((link) => (
              <SidebarLink 
                key={link.path}
                icon={link.icon}
                label={link.label}
                active={location.pathname === link.path}
                onClick={() => handleNavigate(link.path)}
              />
            ))}
          </nav>
        </div>

        <div className="flex-1" />

        <div className="p-6 border-t border-white/10">
          <div 
            className="flex items-center gap-3 mb-6 p-2 rounded-xl hover:bg-white/5 cursor-pointer transition-colors group"
            onClick={() => handleNavigate('/profile')}
          >
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold border border-primary/20 group-hover:border-primary/50 transition-colors">
              {user?.username?.[0]?.toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">{user?.username}</p>
              <p className="text-[10px] text-gray-500 truncate uppercase tracking-wider">{user?.email}</p>
            </div>
          </div>
          <button 
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-500 hover:bg-red-500/10 hover:text-red-500 transition-all text-sm font-medium"
          >
            <LogOut size={18} />
            Log out
          </button>
        </div>
      </aside>
    </>
  );
};

const SidebarLink = ({ 
  icon, label, active = false, onClick 
}) => (
  <button 
    onClick={onClick}
    className={`
      w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all relative group
      ${active ? 'bg-primary/10 text-primary' : 'text-gray-400 hover:bg-white/5 hover:text-white'}
    `}
  >
    {active && (
      <motion.div 
        layoutId="active-pill"
        className="absolute left-0 w-1 h-6 bg-primary rounded-r-full"
      />
    )}
    <span className={`transition-transform duration-200 group-hover:scale-110 ${active ? 'text-primary' : ''}`}>
      {icon}
    </span>
    <span className="font-medium text-sm">{label}</span>
  </button>
);

export default Sidebar;
