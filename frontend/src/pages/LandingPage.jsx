import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Code2, Users2, Zap, Shield, Globe, Terminal } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-0 left-0 w-full h-full -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 blur-[120px] rounded-full" />
        <div className="absolute bottom-[10%] right-[-5%] w-[30%] h-[30%] bg-secondary/20 blur-[120px] rounded-full" />
      </div>

      {/* Navigation */}
      <nav className="flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
            <Code2 className="text-white w-6 h-6" />
          </div>
          <span className="text-2xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            CodeSync
          </span>
        </div>
        <div className="flex items-center gap-6">
          <Link to="/login" className="text-gray-400 hover:text-white transition-colors">Login</Link>
          <Link to="/register" className="primary-button py-2">Get Started</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-20 pb-32 px-8 max-w-7xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-primary mb-8">
            <Zap size={16} />
            <span>Real-time collaboration is here</span>
          </div>
          <h1 className="text-6xl md:text-8xl font-bold mb-8 leading-tight tracking-tight">
            Code together, <br />
            <span className="bg-gradient-to-r from-primary via-secondary to-primary bg-[length:200%_auto] animate-gradient bg-clip-text text-transparent">
              build faster.
            </span>
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-12 leading-relaxed">
            The modern collaborative coding platform for distributed teams. 
            Experience zero-latency synchronization, integrated chat, and premium developer experience.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="primary-button text-lg px-8">
              Start Coding for Free
            </Link>
            <button className="secondary-button text-lg px-8 flex items-center gap-2">
              <Terminal size={20} />
              View Demo
            </button>
          </div>
        </motion.div>

        {/* Floating UI Elements / Preview */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-24 relative"
        >
          <div className="glass-card p-4 max-w-5xl mx-auto shadow-2xl shadow-black/50">
            <div className="flex items-center gap-2 mb-4 px-2">
              <div className="w-3 h-3 rounded-full bg-red-500/50" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
              <div className="w-3 h-3 rounded-full bg-green-500/50" />
              <div className="ml-4 px-3 py-1 rounded-md bg-white/5 text-xs text-gray-500 border border-white/5">
                App.js — CodeSync
              </div>
            </div>
            <div className="h-[400px] rounded-xl bg-[#0d1117] border border-white/5 flex items-center justify-center text-gray-600 font-mono">
              <div className="text-left space-y-2 opacity-50">
                <div><span className="text-blue-400">import</span> React <span className="text-blue-400">from</span> <span className="text-green-400">'react'</span>;</div>
                <div><span className="text-purple-400">const</span> <span className="text-yellow-400">CodeSync</span> = () =&gt; &#123;</div>
                <div className="pl-4">  <span className="text-blue-400">return</span> (</div>
                <div className="pl-8">    &lt;<span className="text-red-400">div</span>&gt;Collaborative Coding&lt;/<span className="text-red-400">div</span>&gt;</div>
                <div className="pl-4">  );</div>
                <div>&#125;;</div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="py-32 px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <FeatureCard 
            icon={<Users2 className="text-primary" />}
            title="Real-time Sync"
            description="Experience seamless code synchronization across multiple users with sub-millisecond latency."
          />
          <FeatureCard 
            icon={<Shield className="text-secondary" />}
            title="Secure by Design"
            description="End-to-end encryption, JWT authentication, and OTP verification to keep your code safe."
          />
          <FeatureCard 
            icon={<Globe className="text-blue-400" />}
            title="Anywhere, Anytime"
            description="Access your coding rooms and snippets from any device with our fully responsive platform."
          />
        </div>
      </section>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }) => (
  <div className="glass-card p-8 hover:bg-white/[0.07] transition-colors group">
    <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
      {icon}
    </div>
    <h3 className="text-xl font-bold mb-4">{title}</h3>
    <p className="text-gray-400 leading-relaxed">{description}</p>
  </div>
);

export default LandingPage;
