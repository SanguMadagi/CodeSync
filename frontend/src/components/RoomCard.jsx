import React from 'react';
import { Code, Users, ChevronRight } from 'lucide-react';

const RoomCard = ({ room, onClick }) => (
  <div 
    onClick={onClick} 
    className="glass-card p-6 hover:bg-white/[0.07] transition-all cursor-pointer group border-white/5 hover:border-primary/50"
  >
    <div className="flex items-start justify-between mb-4">
      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
        <Code size={20} />
      </div>
      <span className="text-[10px] uppercase tracking-wider px-2 py-1 rounded bg-white/5 text-gray-500 font-bold border border-white/5 group-hover:text-primary transition-colors">
        {room.language}
      </span>
    </div>
    <h3 className="text-lg font-bold mb-1 group-hover:text-primary transition-colors truncate">{room.name}</h3>
    <p className="text-sm text-gray-500 line-clamp-2 mb-6 h-10">{room.description || "No description provided."}</p>
    <div className="flex items-center justify-between pt-4 border-t border-white/5">
      <div className="flex items-center gap-2 text-xs text-gray-500">
        <Users size={14} className="group-hover:text-primary transition-colors" />
        <span className="group-hover:text-gray-300 transition-colors">{room.participantIds?.length || 0} participants</span>
      </div>
      <ChevronRight size={18} className="text-gray-700 group-hover:text-primary group-hover:translate-x-1 transition-all" />
    </div>
  </div>
);

export default RoomCard;
