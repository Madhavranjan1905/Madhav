'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '@/lib/auth-context';
import Auth from '@/components/Auth';
import FanView from '@/components/FanView';
import OrganizerView from '@/components/OrganizerView';
import VolunteerView from '@/components/VolunteerView';
import { Map, Shield, Users, LogOut, LayoutDashboard } from 'lucide-react';

export default function Home() {
  return (
    <Auth>
      <Dashboard />
    </Auth>
  );
}

function Dashboard() {
  const { role, setRole, user } = useAuth();

  return (
    <div className="flex flex-col h-screen bg-slate-900 text-slate-200 overflow-hidden font-sans">
      {/* Header / Navigation Bar */}
      <nav className="h-16 border-b border-slate-700 bg-slate-900/50 backdrop-blur-md flex items-center justify-between px-6 shrink-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-white text-xl">W26</div>
          <span className="font-bold tracking-tight text-lg hidden sm:block">FIFA WC 2026 STADIUM OPS</span>
        </div>

        {/* Persona Toggle Bar */}
        <div className="bg-slate-800 p-1 rounded-full flex gap-1 border border-slate-700 shadow-inner">
          <NavButton 
            active={role === 'fan'} 
            onClick={() => setRole('fan')} 
            label="Fan View" 
          />
          <NavButton 
            active={role === 'organizer'} 
            onClick={() => setRole('organizer')} 
            label="Organizer" 
          />
          <NavButton 
            active={role === 'volunteer'} 
            onClick={() => setRole('volunteer')} 
            label="Volunteer" 
          />
        </div>

        <div className="flex items-center gap-4">
          <div className="flex flex-col items-end hidden md:flex">
            <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">User Session</span>
            <span className="text-xs font-semibold">{user?.email?.split('@')[0]}</span>
          </div>
          <button 
            onClick={() => window.location.reload()} 
            className="p-2 hover:bg-slate-800 rounded-full text-slate-400 transition-colors border border-transparent hover:border-slate-700"
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </nav>

      <main className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          {role === 'fan' && (
            <motion.div
              key="fan"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="h-full"
            >
              <FanView />
            </motion.div>
          )}
          {role === 'organizer' && (
            <motion.div
              key="organizer"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="h-full"
            >
              <OrganizerView />
            </motion.div>
          )}
          {role === 'volunteer' && (
            <motion.div
              key="volunteer"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="h-full"
            >
              <VolunteerView />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Status Bar */}
      <footer className="h-10 bg-slate-950 border-t border-slate-800 px-6 flex items-center justify-between text-[10px] text-slate-500 shrink-0">
        <div className="flex gap-6 uppercase tracking-wider font-bold">
          <span className="hidden sm:inline">Session ID: {user?.uid.slice(0,8).toUpperCase()}</span>
          <span>Firestore: <span className="text-emerald-500">CONNECTED</span></span>
          <span>Alerts: <span className="text-red-500">SYSTEM NORMAL</span></span>
        </div>
        <div className="flex gap-2 items-center">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="uppercase tracking-widest font-bold">Stadium Ops Active</span>
        </div>
      </footer>
    </div>
  );
}

function NavButton({ active, onClick, label }: any) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
        active 
          ? 'bg-indigo-600 text-white shadow-lg' 
          : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
      }`}
    >
      <span>{label}</span>
    </button>
  );
}
