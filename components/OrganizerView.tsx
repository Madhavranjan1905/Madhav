'use client';

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { Shield, AlertTriangle, Video, MapPin, Activity, Clock, Plus, Users } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function OrganizerView() {
  const [incidents, setIncidents] = useState<any[]>([]);
  const [isAddingIncident, setIsAddingIncident] = useState(false);
  const [newIncident, setNewIncident] = useState({ title: '', severity: 'Medium', location: '' });

  const mockMarkers = useState(() => [...Array(12)].map(() => ({
    top: 20 + Math.random() * 60,
    left: 10 + Math.random() * 80,
    duration: 2 + Math.random() * 2
  })))[0];

  useEffect(() => {
    const q = query(collection(db, 'live_incident_feed'), orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setIncidents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      console.error("onSnapshot live_incident_feed error:", error);
    });
    return () => unsubscribe();
  }, []);

  const handleAddIncident = async () => {
    if (!newIncident.title) return;
    await addDoc(collection(db, 'live_incident_feed'), {
      ...newIncident,
      status: 'Active',
      timestamp: serverTimestamp(),
      type: 'Manual Alert'
    });
    setIsAddingIncident(false);
    setNewIncident({ title: '', severity: 'Medium', location: '' });
  };

  return (
    <div className="flex-1 p-6 grid grid-cols-12 grid-rows-6 gap-4 h-full bg-slate-900 overflow-y-auto scrollbar-hide">
      {/* CCTV Feed Card (Main Bento Item) */}
      <div className="col-span-12 lg:col-span-8 row-span-4 bg-slate-800 rounded-3xl border border-slate-700 relative overflow-hidden group shadow-2xl">
        <div className="absolute top-4 left-4 z-10 flex gap-2">
          <span className="bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded-sm tracking-wider animate-pulse">LIVE</span>
          <span className="bg-black/60 backdrop-blur-md text-white text-[10px] font-mono px-2 py-0.5 rounded-sm border border-white/10">GATE_7_NORTH_ENTRY</span>
        </div>
        
        <div className="w-full h-full flex flex-col bg-slate-950">
          <div className="flex-1 grid grid-cols-2 md:grid-cols-3 gap-1 p-1">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="bg-slate-900 relative group/cam overflow-hidden">
                <div className="absolute inset-0 bg-slate-950 opacity-20"></div>
                <div className="absolute top-2 left-2 bg-black/60 backdrop-blur px-2 py-0.5 rounded text-[8px] font-mono flex items-center gap-1 border border-white/5">
                  <span className="w-1 h-1 bg-red-500 rounded-full animate-pulse"></span>
                  CAM_{String(i).padStart(3, '0')}
                </div>
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/cam:opacity-100 transition-opacity bg-black/40">
                  <Video className="w-6 h-6 text-white/50" />
                </div>
              </div>
            ))}
          </div>
          
          <div className="h-16 bg-gradient-to-t from-black/80 to-transparent p-4 flex justify-between items-end">
            <div className="flex gap-4">
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">FLOW: <span className="text-emerald-400">STABLE</span></div>
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">WAIT: <span className="text-indigo-400">12 MIN</span></div>
            </div>
            <button className="bg-white/10 hover:bg-white/20 px-3 py-1 rounded text-[10px] font-bold backdrop-blur-sm transition-colors border border-white/5 uppercase tracking-widest">Toggle Grid</button>
          </div>
        </div>
      </div>

      {/* Real-time Incident Feed */}
      <div className="col-span-12 lg:col-span-4 row-span-3 bg-slate-800 rounded-3xl border border-slate-700 p-5 flex flex-col shadow-xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Incident Pipeline</h3>
          <div className="flex items-center gap-2">
            <span className="text-[10px] bg-red-900/30 text-red-400 px-2 py-0.5 rounded border border-red-800 font-black">{incidents.length} ACTIVE</span>
            <button 
              onClick={() => setIsAddingIncident(!isAddingIncident)}
              className="p-1.5 hover:bg-slate-700 rounded-lg text-slate-400 border border-slate-700 transition-colors"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto scrollbar-hide pr-1">
          {isAddingIncident && (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-slate-900 p-4 rounded-2xl border border-indigo-500/50 space-y-3 shadow-2xl mb-4"
            >
              <input 
                placeholder="Alert Title"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-indigo-500 outline-none"
                value={newIncident.title}
                onChange={e => setNewIncident({...newIncident, title: e.target.value})}
              />
              <select 
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs outline-none"
                value={newIncident.severity}
                onChange={e => setNewIncident({...newIncident, severity: e.target.value})}
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
                <option>Critical</option>
              </select>
              <div className="flex gap-2">
                <button 
                  onClick={handleAddIncident}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black py-2 rounded-xl uppercase tracking-widest shadow-lg shadow-indigo-500/20"
                >
                  DISPATCH
                </button>
                <button 
                  onClick={() => setIsAddingIncident(false)}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white text-[10px] font-black py-2 rounded-xl uppercase tracking-widest"
                >
                  CANCEL
                </button>
              </div>
            </motion.div>
          )}

          {incidents.map((incident) => (
            <motion.div 
              layout
              key={incident.id}
              className={`p-3 rounded-2xl border transition-all ${
                incident.severity === 'Critical' ? 'bg-red-950/20 border-red-900/50 shadow-lg shadow-red-500/5' : 
                incident.severity === 'High' ? 'bg-orange-950/20 border-orange-900/50' :
                'bg-slate-700/30 border-slate-700/50'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-black text-xs uppercase tracking-tight text-slate-100">{incident.title}</h3>
                <span className="text-[8px] text-slate-500 font-bold uppercase tracking-widest">
                  {incident.timestamp ? formatDistanceToNow(incident.timestamp.toDate(), { addSuffix: true }) : 'Just now'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
                  <MapPin className="w-3 h-3 text-indigo-500" />
                  {incident.location}
                </div>
                <span className={`text-[9px] px-2 py-0.5 rounded-full font-black tracking-widest border ${
                  incident.severity === 'Critical' ? 'bg-red-900/50 text-red-200 border-red-700' :
                  incident.severity === 'High' ? 'bg-orange-900/50 text-orange-200 border-orange-700' :
                  'bg-slate-600/50 text-slate-300 border-slate-500'
                }`}>
                  {incident.severity.toUpperCase()}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Volunteer Tracking */}
      <div className="col-span-12 lg:col-span-4 row-span-3 bg-slate-800 rounded-3xl border border-slate-700 p-5 flex flex-col shadow-xl">
        <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 mb-6">Volunteer Map</h3>
        <div className="flex-1 bg-slate-900 rounded-2xl relative overflow-hidden flex items-center justify-center border border-slate-700/50 group">
          <svg className="w-full h-full opacity-10 absolute inset-0 p-8" viewBox="0 0 100 100">
            <path d="M10,10 L90,10 L90,90 L10,90 Z" fill="none" stroke="white" strokeWidth="0.5" />
            <circle cx="50" cy="50" r="25" fill="none" stroke="white" strokeWidth="0.5" />
            <path d="M10,50 L90,50 M50,10 L50,90" stroke="white" strokeWidth="0.2" />
          </svg>
          
          {mockMarkers.map((marker, i) => (
            <motion.div
              key={i}
              animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.7, 0.4] }}
              transition={{ duration: marker.duration, repeat: Infinity }}
              className="absolute w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-slate-950 shadow-[0_0_10px_rgba(16,185,129,0.4)]"
              style={{ top: `${marker.top}%`, left: `${marker.left}%` }}
            />
          ))}
          
          <div className="absolute inset-0 p-4 flex flex-col justify-end pointer-events-none">
            <div className="bg-slate-800/80 backdrop-blur-md p-3 rounded-xl border border-white/10 w-fit shadow-2xl">
              <div className="flex items-center gap-3 mb-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[10px] font-black text-white uppercase">48 On-Post</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                <span className="text-[10px] font-black text-slate-400 uppercase">12 On-Break</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Card 1: Occupancy */}
      <div className="col-span-12 lg:col-span-4 row-span-2 bg-indigo-600 rounded-3xl border border-indigo-500 p-6 flex flex-col justify-between shadow-2xl shadow-indigo-600/20">
        <span className="text-[10px] font-black text-indigo-200 uppercase tracking-[0.2em]">Live Occupancy</span>
        <div className="flex items-baseline gap-2">
          <h2 className="text-5xl font-black text-white tracking-tighter">64,281</h2>
          <span className="text-indigo-200 font-black text-sm uppercase">/ 70K</span>
        </div>
        <div className="w-full bg-indigo-800/50 h-2.5 rounded-full mt-4 overflow-hidden border border-white/5">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: '91%' }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="bg-white h-full rounded-full shadow-[0_0_15px_rgba(255,255,255,0.4)]"
          />
        </div>
      </div>

      {/* Stats Card 2: Transit */}
      <div className="col-span-12 lg:col-span-4 row-span-2 bg-slate-800 rounded-3xl border border-slate-700 p-6 flex flex-col justify-between shadow-xl">
        <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Avg Transit Delay</span>
        <div className="flex items-baseline gap-3">
          <h2 className="text-5xl font-black text-slate-100 tracking-tighter">8.4<span className="text-2xl ml-1">m</span></h2>
          <div className="flex items-center gap-1 bg-emerald-900/30 text-emerald-400 px-2 py-0.5 rounded-lg border border-emerald-800/50">
            <span className="text-[10px] font-black uppercase">↓ 12%</span>
          </div>
        </div>
        <div className="flex gap-1.5 h-10 items-end mt-4">
          {[0.4, 0.6, 0.75, 1, 0.85, 0.6, 0.4].map((h, i) => (
            <motion.div 
              key={i}
              initial={{ height: 0 }}
              animate={{ height: `${h * 100}%` }}
              transition={{ delay: i * 0.1, duration: 0.8 }}
              className={`flex-1 rounded-t-lg ${i >= 3 ? 'bg-indigo-500' : 'bg-slate-700'}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function Stat({ icon, label, value }: any) {
  return (
    <div className="flex items-center gap-2">
      {icon}
      <div className="flex flex-col">
        <span className="text-[10px] text-slate-500 uppercase font-bold">{label}</span>
        <span className="text-sm font-bold">{value}</span>
      </div>
    </div>
  );
}
