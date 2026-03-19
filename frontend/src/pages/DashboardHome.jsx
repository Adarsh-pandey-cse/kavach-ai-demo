import React, { useState } from 'react';
import { 
  Camera, AlertCircle, ShieldAlert, Activity, Users, 
  Brain, BarChart, Server, Clock, AlertTriangle, ShieldCheck,
  Video, Play, Square, ChevronRight, Target
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import EventTimeline from '../components/EventTimeline';

// Minimalist Camera Card
const CameraCard = ({ id, isAvailable, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className={`
        flex flex-col p-4 border rounded-xl bg-[#0a0a0a] transition-all duration-300 cursor-pointer relative overflow-hidden group
        ${isAvailable 
          ? 'border-green-500/30 hover:border-green-400/60 hover:bg-[#111] shadow-[0_4px_20px_rgba(0,0,0,0.5)]' 
          : 'border-white/5 hover:border-white/10 opacity-70'
        }
      `}
    >
      <div className="flex items-start justify-between mb-3 relative z-10">
        <div className={`p-2 rounded-lg ${isAvailable ? 'bg-green-500/10 text-green-400 group-hover:scale-110 transition-transform' : 'bg-white/5 text-gray-500'}`}>
           <Camera className="w-5 h-5" />
        </div>
        <div className={`w-2 h-2 rounded-full mt-1 ${isAvailable ? 'bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-gray-600'}`}></div>
      </div>
      
      <div className="relative z-10">
        <span className="text-xs font-bold tracking-widest text-gray-300 uppercase block mb-1">
          CAM {id.toString().padStart(2, '0')}
        </span>
        <span className={`text-[9px] uppercase tracking-wider font-semibold ${isAvailable ? 'text-green-500' : 'text-gray-500'}`}>
          {isAvailable ? 'Online / Ready' : 'Offline'}
        </span>
      </div>

      {isAvailable && (
        <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-green-500/5 rounded-full blur-xl group-hover:bg-green-500/10 transition-colors"></div>
      )}
    </div>
  );
};

export default function DashboardHome({ systemActive, isConnected, fps, avgFps, threats, alerts, events }) {
  const navigate = useNavigate();
  const [isStarting, setIsStarting] = useState(false);

  // Generate 20 cameras (Cam 1 available, rest offline)
  const cameras = Array.from({ length: 20 }, (_, i) => ({
    id: i + 1,
    isAvailable: i === 0 
  }));

  const handleCameraClick = (cam) => {
    navigate(`/camera/${cam.id.toString().padStart(2, '0')}`);
  };

  const activeThreatsCount = Object.keys(threats || {}).length;

  return (
    <div className="min-h-screen w-full p-6 lg:p-8 flex flex-col overflow-y-auto overflow-x-hidden bg-[#050505] text-white">
      
      {/* === MAIN LAYOUT (INTELLIGENCE FOCUSED) === */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* 1. AI Insights Panel (LEFT) */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <div className="flex items-center gap-2 mb-2">
            <Brain className="w-4 h-4 text-purple-400" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-gray-300">AI Insights</h2>
          </div>
          
          <div className="bg-[#111] border border-white/5 rounded-xl p-5 shadow-lg relative overflow-hidden group hover:border-white/10 transition-colors">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl -mr-10 -mt-10"></div>
            <div className="space-y-6 relative z-10">
               <div>
                 <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Most Active Camera</p>
                 <p className="text-sm font-bold text-white flex items-center gap-2">
                   <Video className="w-4 h-4 text-purple-400" /> CAM 01 (Main Desk)
                 </p>
               </div>
               <div>
                 <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Peak Activity Time</p>
                 <p className="text-sm font-bold text-white flex items-center gap-2">
                   <Clock className="w-4 h-4 text-blue-400" /> 14:00 - 16:30 hrs
                 </p>
               </div>
               <div>
                 <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Detection Accuracy</p>
                 <div className="flex justify-between items-end">
                    <p className="text-2xl font-light text-white">98.4<span className="text-sm text-gray-500">%</span></p>
                    <Target className="w-5 h-5 text-green-400 mb-1" />
                 </div>
               </div>
            </div>
          </div>
        </div>

        {/* 2. Active Threat Panel (CENTER - PRIMARY) */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          <div className="flex items-center justify-between mb-2">
             <div className="flex items-center gap-2">
               <AlertTriangle className={`w-4 h-4 ${activeThreatsCount > 0 ? 'text-red-500 animate-pulse' : 'text-gray-400'}`} />
               <h2 className="text-xs font-bold uppercase tracking-widest text-gray-300">Active Threats</h2>
             </div>
             {activeThreatsCount > 0 && (
               <span className="bg-red-500/20 text-red-500 text-[10px] px-2 py-0.5 rounded border border-red-500/30 animate-pulse">
                 LIVE ALERTS
               </span>
             )}
          </div>

          <div className={`
             flex-1 bg-[#111] border rounded-xl shadow-2xl overflow-hidden flex flex-col p-4 transition-all duration-500 min-h-[300px]
             ${activeThreatsCount > 0 ? 'border-red-500/40 shadow-[0_0_30px_rgba(239,68,68,0.15)] bg-gradient-to-b from-red-500/5 to-[#111]' : 'border-white/5'}
          `}>
             {activeThreatsCount === 0 ? (
               <div className="flex-1 flex flex-col items-center justify-center text-center opacity-60">
                 <ShieldCheck className="w-12 h-12 text-green-500 mb-4 opacity-50" />
                 <p className="text-sm text-gray-300 uppercase tracking-widest">No active threats</p>
                 <p className="text-xs text-gray-600 uppercase tracking-widest mt-2">System operating normally</p>
               </div>
             ) : (
               <div className="flex flex-col gap-3 overflow-y-auto">
                 {/* Map through high threats or alerts */}
                 {alerts.length > 0 ? alerts.map((alert, idx) => (
                    <div key={idx} className="bg-[#1a0505] border border-red-500/30 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group hover:bg-[#2a0808] transition-colors">
                       <div className="flex items-start gap-4">
                          <div className="w-2 h-2 rounded-full bg-red-500 mt-1.5 animate-pulse shadow-[0_0_10px_rgba(239,68,68,1)]"></div>
                          <div>
                            <h3 className="text-sm font-bold text-red-400 uppercase tracking-wide mb-1">{alert.type.replace('_', ' ')} Detected</h3>
                            <div className="flex flex-wrap items-center gap-3 text-[10px] text-gray-400 uppercase tracking-widest">
                               <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(alert.timestamp).toLocaleTimeString()}</span>
                               <span className="flex items-center gap-1"><Video className="w-3 h-3" /> CAM 01</span>
                               <span className="text-red-500 font-bold border border-red-500/30 px-1.5 rounded bg-red-500/10">HIGH RISK</span>
                            </div>
                          </div>
                       </div>
                       <button onClick={() => navigate('/camera/01')} className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-bold uppercase tracking-widest rounded transition-colors whitespace-nowrap">
                         View Details
                       </button>
                    </div>
                 )) : (
                    <div className="flex-1 flex items-center justify-center text-gray-500 text-xs uppercase tracking-widest">
                       Processing threat data...
                    </div>
                 )}
               </div>
             )}
          </div>
        </div>

        {/* 3. System Analytics (RIGHT) */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <div className="flex items-center gap-2 mb-2">
            <BarChart className="w-4 h-4 text-blue-400" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-gray-300">System Analytics</h2>
          </div>
          
          <div className="bg-[#111] border border-white/5 rounded-xl p-5 shadow-lg flex flex-col gap-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl -mr-10 -mt-10"></div>
            
            <div className="flex items-center justify-between border-b border-white/5 pb-4 relative z-10">
               <div>
                 <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Active Threats</p>
                 <p className="text-2xl font-light text-white">{activeThreatsCount}</p>
               </div>
               <ShieldAlert className={`w-6 h-6 ${activeThreatsCount > 0 ? 'text-red-500' : 'text-gray-600'}`} />
            </div>

            <div className="flex items-center justify-between border-b border-white/5 pb-4 relative z-10">
               <div>
                 <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Events Today</p>
                 <p className="text-2xl font-light text-white">{events.length}</p>
               </div>
               <Users className="w-6 h-6 text-blue-500/50" />
            </div>

            <div className="flex items-center justify-between border-b border-white/5 pb-4 relative z-10">
               <div>
                 <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Cameras Online</p>
                 <p className="text-2xl font-light text-white">{systemActive && isConnected ? '1' : '0'}<span className="text-sm text-gray-600">/20</span></p>
               </div>
               <Server className="w-6 h-6 text-green-500/50" />
            </div>

            <div className="flex items-center justify-between relative z-10">
               <div>
                 <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">System FPS</p>
                 <p className="text-sm font-bold text-white">{fps.toFixed(1)} <span className="text-[10px] text-gray-600">AVG: {avgFps.toFixed(1)}</span></p>
               </div>
               <Activity className={`w-5 h-5 ${fps > 10 ? 'text-green-500' : 'text-yellow-500'}`} />
            </div>
          </div>
        </div>

      </div>

      {/* === SECONDARY: CAMERA GRID === */}
      <div className="mt-8 shrink-0">
         <div className="flex items-center gap-2 mb-4">
            <Camera className="w-4 h-4 text-gray-500" /> 
            <h2 className="text-xs font-bold uppercase tracking-widest text-gray-300">Camera Network</h2>
         </div>
         <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-10 gap-2">
           {cameras.map(cam => (
             <CameraCard 
               key={cam.id} 
               id={cam.id} 
               isAvailable={cam.isAvailable} 
               onClick={() => handleCameraClick(cam)}
             />
           ))}
         </div>
      </div>

      {/* === BOTTOM: EVENT TIMELINE === */}
      <div className="mt-8 shrink-0 mb-8">
         <div className="flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-gray-500" /> 
            <h2 className="text-xs font-bold uppercase tracking-widest text-gray-300">Global Event Log</h2>
         </div>
         <div className="bg-[#111] border border-white/5 rounded-xl shadow-xl overflow-hidden h-[300px]">
            <EventTimeline events={events} />
         </div>
      </div>

    </div>
  );
}
