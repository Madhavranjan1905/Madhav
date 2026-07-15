'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '@/lib/auth-context';
import { auth } from '@/lib/firebase';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { LogIn, UserCircle, ShieldCheck, ClipboardCheck } from 'lucide-react';

export default function Auth({ children }: { children: React.ReactNode }) {
  const { user, role, loading, setRole } = useAuth();
  const [isSigningIn, setIsSigningIn] = useState(false);

  const handleSignIn = async (selectedRole: 'fan' | 'organizer' | 'volunteer') => {
    setIsSigningIn(true);
    try {
      if (!user) {
        const provider = new GoogleAuthProvider();
        await signInWithPopup(auth, provider);
      }
      // Wait for user to be available from the provider (usually immediate after popup)
      await setRole(selectedRole);
    } catch (error) {
      console.error("Sign in failed:", error);
    } finally {
      setIsSigningIn(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900 text-white">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!role) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 p-6 font-sans">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md bg-slate-900 rounded-3xl p-8 border border-slate-700 shadow-[0_0_50px_-12px_rgba(79,70,229,0.3)]"
        >
          <div className="text-center mb-10">
            <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center font-black text-white text-3xl mx-auto mb-6 shadow-xl shadow-indigo-500/20">W26</div>
            <h1 className="text-3xl font-black text-white mb-2 tracking-tight">STADIUM OPS 2026</h1>
            <p className="text-slate-500 text-sm font-medium uppercase tracking-widest">Command Center Access</p>
          </div>

          <div className="space-y-3">
            <PersonaButton
              onClick={() => handleSignIn('fan')}
              icon={<UserCircle className="w-6 h-6" />}
              title="Fan Experience"
              description="Maps, transit & AI support"
              color="border-slate-800 hover:border-indigo-500 group"
              activeColor="bg-indigo-600"
              disabled={isSigningIn}
            />
            <PersonaButton
              onClick={() => handleSignIn('organizer')}
              icon={<ShieldCheck className="w-6 h-6" />}
              title="Operations Manager"
              description="Command & CCTV monitoring"
              color="border-slate-800 hover:border-indigo-500 group"
              activeColor="bg-indigo-600"
              disabled={isSigningIn}
            />
            <PersonaButton
              onClick={() => handleSignIn('volunteer')}
              icon={<ClipboardCheck className="w-6 h-6" />}
              title="Field Volunteer"
              description="Task management & tools"
              color="border-slate-800 hover:border-indigo-500 group"
              activeColor="bg-indigo-600"
              disabled={isSigningIn}
            />
          </div>
          
          <div className="mt-8 text-center">
            <p className="text-[10px] text-slate-600 font-bold uppercase tracking-[0.2em]">Authorized Personnel Only</p>
          </div>
        </motion.div>
      </div>
    );
  }

  return <>{children}</>;
}

function PersonaButton({ onClick, icon, title, description, color, disabled }: any) {
  return (
    <motion.button
      whileHover={{ x: 4 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      disabled={disabled}
      className={`w-full flex items-center p-4 rounded-2xl border bg-slate-800/40 transition-all text-left ${color} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <div className="mr-4 text-slate-400 bg-slate-900 p-3 rounded-xl border border-slate-700 group-hover:text-indigo-400 group-hover:border-indigo-500/50 transition-colors">
        {icon}
      </div>
      <div>
        <h3 className="font-bold text-slate-200 group-hover:text-white transition-colors">{title}</h3>
        <p className="text-xs text-slate-500 group-hover:text-slate-400 transition-colors">{description}</p>
      </div>
    </motion.button>
  );
}
