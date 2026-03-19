import React from 'react';
import { Shield, Play, Square, Activity, Server, Wifi } from 'lucide-react';
import { Outlet, Link, useLocation } from 'react-router-dom';

export default function MainLayout({ systemActive, isConnected, onStart, onStop }) {
  const location = useLocation();

  return (
    <div className="h-screen w-full bg-black text-slate-100 flex flex-col font-sans overflow-hidden">
      {/* Top Navbar */}
      <nav className="h-16 bg-[#0a0a0a] border-b border-white/10 flex items-center justify-between px-6 shrink-0 shadow-2xl z-20">
        <Link to="/" className="flex items-center space-x-3 group">
          <div className="bg-white/5 p-2 rounded-lg border border-white/10 group-hover:border-white/30 transition-colors">
             <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-widest uppercase text-white leading-tight mt-0.5">KAVACH AI</h1>
            <p className="text-[10px] text-gray-400 tracking-widest uppercase leading-none mt-1">Intelligent Surveillance System</p>
          </div>
        </Link>
        
        {/* Master Control */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 bg-black p-1.5 rounded-lg border border-white/10 shadow-inner">
             <button 
               onClick={onStart} 
               disabled={systemActive}
               className={`flex items-center space-x-2 px-4 py-2 rounded text-sm font-semibold transition-all ${
                 systemActive 
                 ? 'bg-[#111] text-gray-600 cursor-not-allowed' 
                 : 'bg-white/10 text-white hover:bg-white hover:text-black shadow-sm'
               }`}
             >
               <Play className="w-4 h-4 ml-0.5 mr-1" />
               <span>Start Surveillance</span>
             </button>
             <button 
               onClick={onStop}
               disabled={!systemActive}
               className={`flex items-center space-x-2 px-4 py-2 rounded text-sm font-semibold transition-all ${
                 !systemActive
                 ? 'bg-[#111] text-gray-600 cursor-not-allowed'
                 : 'bg-red-900/40 text-red-500 hover:bg-red-500 hover:text-white shadow-sm'
               }`}
             >
               <Square className="w-4 h-4" fill="currentColor" />
               <span>Stop Surveillance</span>
             </button>
          </div>

          <div className="w-px h-8 bg-white/10 mx-2"></div>

          {/* Status Indicators */}
          <div className="flex items-center space-x-3">
             {systemActive ? (
               <div className="flex items-center space-x-2 bg-green-500/10 text-green-400 border border-green-500/30 px-3 py-1.5 rounded shadow-[0_0_15px_rgba(34,197,94,0.15)]">
                 <Activity className="w-4 h-4 animate-pulse" />
                 <span className="text-xs font-bold tracking-widest">SYSTEM ACTIVE</span>
               </div>
             ) : (
               <div className="flex items-center space-x-2 bg-red-500/10 text-red-500 border border-red-500/30 px-3 py-1.5 rounded">
                 <Server className="w-4 h-4" />
                 <span className="text-xs font-bold tracking-widest">SYSTEM OFFLINE</span>
               </div>
             )}
          </div>
        </div>
      </nav>

      {/* Dynamic Content Region */}
      <main className="flex-1 w-full h-full overflow-hidden bg-[#050505] relative shadow-inner">
        <Outlet />
      </main>
    </div>
  );
}
