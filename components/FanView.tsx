'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { MapPin, Navigation, MessageSquare, Send, Globe, Info } from 'lucide-react';

export default function FanView() {
  const [messages, setMessages] = useState([
    { role: 'model', content: 'Welcome to MetLife Stadium! How can I assist you with transit or stadium info today?' }
  ]);
  const [input, setInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);

  const handleSendMessage = async () => {
    if (!input.trim()) return;
    
    const newMessages = [...messages, { role: 'user', content: input }];
    setMessages(newMessages);
    setInput('');
    setIsChatLoading(true);

    try {
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages }),
      });
      const data = await response.json();
      setMessages([...newMessages, { role: 'model', content: data.text }]);
    } catch (error) {
      console.error("Chat error:", error);
    } finally {
      setIsChatLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 h-full bg-slate-900 p-6 gap-6 overflow-hidden">
      {/* Map Section */}
      <div className="lg:col-span-2 relative bg-slate-800 rounded-3xl border border-slate-700 overflow-hidden shadow-2xl group">
        <div className="absolute inset-0 bg-[url('https://picsum.photos/seed/stadium-map/1920/1080')] bg-cover bg-center opacity-40 mix-blend-overlay transition-transform duration-1000 group-hover:scale-105"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent"></div>
        
        {/* Map Overlays */}
        <div className="absolute top-6 left-6 flex flex-col gap-3">
          <div className="bg-slate-900/80 backdrop-blur-xl border border-white/10 p-5 rounded-2xl shadow-2xl max-w-sm">
            <h2 className="font-black text-xs uppercase tracking-[0.2em] flex items-center gap-2 mb-4 text-slate-400">
              <MapPin className="w-4 h-4 text-indigo-500" />
              Live Stadium Hub
            </h2>
            <div className="space-y-2">
              <Badge label="Gate A: Smooth Entry" color="bg-emerald-500/20 text-emerald-400 border-emerald-500/30" />
              <Badge label="North Stand: High Density" color="bg-orange-500/20 text-orange-400 border-orange-500/30" />
              <Badge label="Metro: 12m Departure" color="bg-indigo-500/20 text-indigo-400 border-indigo-500/30" />
            </div>
          </div>
        </div>

        {/* Routing Options */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-4">
          <button className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl shadow-indigo-600/40 transition-all hover:-translate-y-1 active:scale-95">
            <Navigation className="w-5 h-5" />
            Get Directions
          </button>
          <button className="flex items-center gap-2 bg-slate-900/80 backdrop-blur-md hover:bg-slate-800 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl border border-white/10 transition-all hover:-translate-y-1 active:scale-95">
            <Info className="w-5 h-5" />
            Facilities
          </button>
        </div>
      </div>

      {/* Chat Section */}
      <div className="flex flex-col h-full bg-slate-800 rounded-3xl border border-slate-700 overflow-hidden shadow-2xl">
        <div className="p-5 border-b border-slate-700 bg-slate-900/30 flex items-center justify-between">
          <h2 className="font-black text-xs uppercase tracking-[0.2em] flex items-center gap-2 text-slate-400">
            <MessageSquare className="w-4 h-4 text-indigo-500" />
            AI Global Support
          </h2>
          <Globe className="w-4 h-4 text-slate-600" />
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 scrollbar-hide bg-slate-900/20">
          {messages.map((msg, i) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={i}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[85%] p-4 rounded-2xl ${
                msg.role === 'user' 
                  ? 'bg-indigo-600 text-white rounded-br-none shadow-lg shadow-indigo-600/20' 
                  : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'
              }`}>
                <p className="text-xs font-medium leading-relaxed">{msg.content}</p>
              </div>
            </motion.div>
          ))}
          {isChatLoading && (
            <div className="flex justify-start">
              <div className="bg-slate-800 p-4 rounded-2xl rounded-bl-none border border-slate-700">
                <motion.div 
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="flex gap-1.5"
                >
                  <div className="w-1.5 h-1.5 bg-slate-500 rounded-full" />
                  <div className="w-1.5 h-1.5 bg-slate-500 rounded-full" />
                  <div className="w-1.5 h-1.5 bg-slate-500 rounded-full" />
                </motion.div>
              </div>
            </div>
          )}
        </div>

        <div className="p-5 bg-slate-900/50 border-t border-slate-700">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Type in any language..."
              className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
            />
            <button 
              onClick={handleSendMessage}
              disabled={isChatLoading}
              className="bg-indigo-600 hover:bg-indigo-500 text-white p-3 rounded-xl disabled:opacity-50 transition-all shadow-lg shadow-indigo-600/20"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
          <p className="text-[9px] text-slate-600 mt-3 text-center font-bold uppercase tracking-widest">Powered by Gemini Real-Time Translation</p>
        </div>
      </div>
    </div>
  );
}

function Badge({ label, color }: { label: string, color: string }) {
  return (
    <div className={`text-[10px] font-black px-3 py-1.5 rounded-xl flex items-center gap-2 border ${color} uppercase tracking-wider`}>
      <span className="w-1.5 h-1.5 bg-current rounded-full animate-pulse"></span>
      {label}
    </div>
  );
}
