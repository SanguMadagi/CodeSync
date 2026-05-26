import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Hash, Search, Loader2, Copy, Trash2, 
  ExternalLink, Calendar, Code2, Plus, Filter
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import SearchInput from '../components/SearchInput';

const Snippets = () => {
  const [snippets, setSnippets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    fetchSnippets();
  }, []);

  const fetchSnippets = async () => {
    try {
      const res = await api.get('/rooms/snippets');
      setSnippets(res.data);
    } catch (err) {
      toast.error("Failed to fetch snippets");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (content) => {
    navigator.clipboard.writeText(content);
    toast.success("Snippet copied to clipboard!");
  };

  const deleteSnippet = async (id) => {
    if (!window.confirm("Are you sure you want to delete this snippet?")) return;
    
    try {
      setSnippets(snippets.filter(s => s.id !== id));
      toast.success("Snippet deleted");
    } catch (err) {
      toast.error("Failed to delete snippet");
    }
  };

  const languages = useMemo(() => {
    const langs = new Set(snippets.map(s => s.language.toLowerCase()));
    return ['all', ...Array.from(langs)];
  }, [snippets]);

  const filteredSnippets = useMemo(() => {
    return snippets.filter(snippet => {
      const matchesSearch = 
        snippet.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        snippet.content.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesLang = 
        selectedLanguage === 'all' || 
        snippet.language.toLowerCase() === selectedLanguage;
      
      return matchesSearch && matchesLang;
    });
  }, [snippets, searchQuery, selectedLanguage]);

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
              My Snippets
            </motion.h1>
            <p className="text-gray-500">Your collection of reusable code fragments.</p>
          </div>
          <button 
            onClick={() => navigate('/dashboard')}
            className="primary-button py-2.5 px-6 text-sm flex items-center gap-2 shadow-lg shadow-primary/20"
          >
            <Plus size={18} /> New Snippet
          </button>
        </header>

        {/* Controls */}
        <div className="flex flex-col lg:flex-row gap-4 mb-10">
          <div className="flex-1 max-w-2xl">
            <SearchInput 
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search snippets by title or content..."
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0">
            <Filter size={16} className="text-gray-500 ml-2 shrink-0" />
            {languages.map(lang => (
              <button
                key={lang}
                onClick={() => setSelectedLanguage(lang)}
                className={`
                  px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap border
                  ${selectedLanguage === lang 
                    ? 'bg-primary/10 border-primary/50 text-primary' 
                    : 'bg-white/5 border-white/5 text-gray-500 hover:text-white hover:bg-white/10'}
                `}
              >
                {lang.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center h-64 gap-4">
            <Loader2 className="animate-spin text-primary w-10 h-10" />
            <p className="text-sm text-gray-500 animate-pulse">Loading your library...</p>
          </div>
        ) : filteredSnippets.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {filteredSnippets.map((snippet) => (
                <SnippetCard 
                  key={snippet.id} 
                  snippet={snippet} 
                  onCopy={() => copyToClipboard(snippet.content)}
                  onDelete={() => deleteSnippet(snippet.id)}
                />
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-16 text-center border-dashed border-white/10 bg-white/[0.02]"
          >
            <div className="w-20 h-20 bg-primary/5 rounded-2xl flex items-center justify-center mx-auto mb-6 text-primary/40 border border-primary/10">
              <Hash size={40} />
            </div>
            <h3 className="text-xl font-bold mb-2">
              {searchQuery || selectedLanguage !== 'all' ? "No matching snippets" : "No snippets yet"}
            </h3>
            <p className="text-gray-500 mb-8 max-w-xs mx-auto">
              {searchQuery || selectedLanguage !== 'all'
                ? "Try adjusting your search filters to find what you're looking for." 
                : "Save your favorite code blocks to access them anytime, anywhere."}
            </p>
            <button 
              onClick={() => navigate('/dashboard')}
              className="secondary-button inline-flex items-center gap-2 px-8 py-3"
            >
              {searchQuery || selectedLanguage !== 'all' ? "Clear filters" : "Start Coding"}
            </button>
          </motion.div>
        )}
      </div>
    </DashboardLayout>
  );
};

const SnippetCard = ({ 
  snippet, onCopy, onDelete 
}) => (
  <motion.div 
    layout
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.9 }}
    className="glass-card p-6 flex flex-col group hover:border-primary/30 transition-all border-white/5"
  >
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
          <Code2 size={16} />
        </div>
        <div>
          <h3 className="text-sm font-bold truncate max-w-[150px]">{snippet.title}</h3>
          <span className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">{snippet.language}</span>
        </div>
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button 
          onClick={onCopy}
          className="p-1.5 hover:bg-white/10 rounded-md text-gray-400 hover:text-white transition-colors"
          title="Copy"
        >
          <Copy size={14} />
        </button>
        <button 
          onClick={onDelete}
          className="p-1.5 hover:bg-red-500/10 rounded-md text-gray-400 hover:text-red-500 transition-colors"
          title="Delete"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>

    <div className="flex-1 bg-black/40 rounded-lg p-3 mb-4 font-mono text-[11px] text-gray-400 overflow-hidden relative">
      <div className="line-clamp-6 leading-relaxed whitespace-pre">
        {snippet.content}
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
    </div>

    <div className="flex items-center justify-between text-[10px] text-gray-500 border-t border-white/5 pt-4">
      <div className="flex items-center gap-1.5">
        <Calendar size={12} />
        <span>{new Date(snippet.createdAt).toLocaleDateString()}</span>
      </div>
      <button className="flex items-center gap-1 hover:text-primary transition-colors font-bold uppercase tracking-wider">
        View full <ExternalLink size={10} />
      </button>
    </div>
  </motion.div>
);

export default Snippets;
