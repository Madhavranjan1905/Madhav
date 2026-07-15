'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot, updateDoc, doc, setDoc, getDocs } from 'firebase/firestore';
import { useAuth } from '@/lib/auth-context';
import { ClipboardCheck, CheckCircle2, Circle, Globe, Languages, AlertCircle, ChevronRight, MapPin } from 'lucide-react';

export default function VolunteerView() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<any[]>([]);
  const [targetLang, setTargetLang] = useState('English');
  const [isTranslating, setIsTranslating] = useState(false);
  const [translatedTasks, setTranslatedTasks] = useState<Record<string, { title: string, description: string }>>({});

  useEffect(() => {
    const q = query(collection(db, 'active_tasks'));
    
    // Improved seeding logic: check if tasks exist, if not seed with fixed IDs to prevent duplicates
    const unsubscribe = onSnapshot(q, async (snapshot) => {
      if (snapshot.empty) {
        const initialTasks: Record<string, any> = {
          'task_gate_c': { title: "Direct fans to Gate C", description: "Crowd flow is heavy at Gate A, redirect to Gate C.", status: "Pending", location: "Plaza North" },
          'task_water': { title: "Water distribution at Section 104", description: "Deliver 2 crates of water to the first aid station.", status: "Pending", location: "Section 104" },
          'task_vip': { title: "Check ID for VIP Lounge", description: "Verify all entrants have Gold-tier badges.", status: "Pending", location: "Lounge 1" }
        };
        
        try {
          for (const [id, task] of Object.entries(initialTasks)) {
            await setDoc(doc(db, 'active_tasks', id), task);
          }
        } catch (e) {
          console.error("Seeding tasks failed:", e);
        }
      } else {
        // If there are duplicates (likely from previous failed seeding), we filter them in the UI for immediate relief
        // and deduplicate by title for the demo experience
        const seen = new Set();
        const uniqueTasks = snapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() } as any))
          .filter(task => {
            if (seen.has(task.title)) return false;
            seen.add(task.title);
            return true;
          });
        setTasks(uniqueTasks);
      }
    }, (error) => {
      console.error("onSnapshot active_tasks error:", error);
    });

    return () => unsubscribe();
  }, []);

  const toggleTask = async (taskId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'Completed' ? 'Pending' : 'Completed';
    await updateDoc(doc(db, 'active_tasks', taskId), { status: newStatus });
  };

  const handleTranslate = async () => {
    setIsTranslating(true);
    const newTranslations: any = {};
    
    try {
      for (const task of tasks) {
        if (targetLang === 'English') {
          newTranslations[task.id] = { title: task.title, description: task.description };
          continue;
        }

        const res = await fetch('/api/gemini/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            text: `${task.title} | ${task.description}`, 
            targetLanguage: targetLang 
          }),
        });
        const data = await res.json();
        const [title, description] = data.translatedText.split(' | ');
        newTranslations[task.id] = { title, description };
      }
      setTranslatedTasks(newTranslations);
    } catch (error) {
      console.error("Translation failed:", error);
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <div className="flex-1 p-6 h-full bg-slate-900 overflow-y-auto scrollbar-hide font-sans">
      <div className="max-w-4xl mx-auto flex flex-col h-full">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-10">
          <div>
            <h2 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
              <ClipboardCheck className="w-8 h-8 text-indigo-500" />
              FIELD MISSIONS
            </h2>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Live Operational Directives</p>
          </div>

          <div className="flex items-center gap-2 bg-slate-800 p-1.5 rounded-2xl border border-slate-700 shadow-xl">
            <div className="flex items-center gap-2 px-3 border-r border-slate-700">
              <Globe className="w-4 h-4 text-indigo-500" />
              <select 
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                className="bg-transparent text-[10px] font-black uppercase tracking-widest focus:outline-none text-slate-300 cursor-pointer"
              >
                <option value="English">English</option>
                <option value="Spanish">Spanish</option>
                <option value="French">French</option>
                <option value="German">German</option>
                <option value="Arabic">Arabic</option>
              </select>
            </div>
            <button 
              onClick={handleTranslate}
              disabled={isTranslating}
              className="flex items-center gap-2 text-[10px] font-black bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl disabled:opacity-50 transition-all uppercase tracking-widest shadow-lg shadow-indigo-500/20"
            >
              {isTranslating ? '...' : <><Languages className="w-3 h-3" /> Auto-Translate</>}
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-4">
          <AnimatePresence mode="popLayout">
            {tasks.map((task) => {
              const displayTitle = translatedTasks[task.id]?.title || task.title;
              const displayDesc = translatedTasks[task.id]?.description || task.description;
              const isCompleted = task.status === 'Completed';

              return (
                <motion.div
                  layout
                  key={task.id}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className={`p-6 rounded-3xl border transition-all duration-300 ${
                    isCompleted 
                      ? 'bg-slate-900/50 border-slate-800 opacity-50 grayscale' 
                      : 'bg-slate-800 border-slate-700 shadow-2xl hover:border-indigo-500/50 group'
                  }`}
                >
                  <div className="flex items-start gap-5">
                    <button 
                      onClick={() => toggleTask(task.id, task.status)}
                      className={`mt-1 transition-all duration-300 ${isCompleted ? 'text-emerald-500 scale-110' : 'text-slate-600 hover:text-indigo-400'}`}
                    >
                      {isCompleted ? <CheckCircle2 className="w-7 h-7" /> : <Circle className="w-7 h-7" />}
                    </button>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-4 mb-2">
                        <h3 className={`text-sm font-black uppercase tracking-tight transition-all ${isCompleted ? 'line-through text-slate-500' : 'text-white'}`}>
                          {displayTitle}
                        </h3>
                        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/50 border border-white/5 text-[9px] font-black uppercase tracking-widest text-indigo-400">
                          <MapPin className="w-3 h-3" />
                          {task.location}
                        </div>
                      </div>
                      <p className={`text-xs font-medium leading-relaxed ${isCompleted ? 'text-slate-600' : 'text-slate-400 group-hover:text-slate-300 transition-colors'}`}>
                        {displayDesc}
                      </p>
                    </div>
                    <ChevronRight className={`w-5 h-5 transition-transform hidden sm:block ${isCompleted ? 'text-slate-800' : 'text-slate-700 group-hover:translate-x-1 group-hover:text-indigo-500'}`} />
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        <div className="mt-10 p-6 bg-indigo-900/10 border border-indigo-500/20 rounded-3xl flex items-start gap-4 shadow-xl">
          <div className="p-2 bg-indigo-500/20 rounded-xl border border-indigo-500/30">
            <AlertCircle className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Safety Protocol</h4>
            <p className="text-xs text-slate-400 leading-relaxed font-medium">
              Maintain active communication with your sector lead. Report any suspicious activity via the Incident Feed in the Organizer portal if radio contact is lost.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
