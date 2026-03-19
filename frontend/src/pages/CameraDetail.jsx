import React from 'react';
import { Camera, AlertTriangle, ShieldCheck } from 'lucide-react';
import CameraFeed from '../components/CameraFeed';
import ThreatPanel from '../components/ThreatPanel';
import AlertPanel from '../components/AlertPanel';
import EventTimeline from '../components/EventTimeline';

export default function CameraDetail({ systemActive, isConnected, fps, avgFps, threats, alerts, events }) {
  return (
    <div className="flex flex-col lg:flex-row min-h-screen w-full bg-[#050505] p-4 lg:p-6 gap-6 overflow-y-auto overflow-x-hidden">
      {/* Left Column: Camera Feed & Timeline */}
      <div className="w-full lg:w-[75%] xl:w-[80%] flex flex-col h-auto bg-[#111] rounded-xl border border-white/5 shadow-2xl overflow-hidden shrink-0 flex-grow">
        
        {/* Stream Banner */}
        <div className="h-12 border-b border-white/5 bg-[#0a0a0a] flex items-center justify-between px-4 shrink-0">
          <div className="flex items-center space-x-3 text-white">
             <Camera className="w-5 h-5 text-green-500" />
             <h2 className="text-sm font-bold tracking-widest uppercase">Cam 01 - Main Desk</h2>
          </div>
          
          <div className="flex items-center space-x-4">
            {!systemActive && (
               <span className="text-[10px] text-red-500 bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20 uppercase tracking-widest flex items-center">
                 <AlertTriangle className="w-3 h-3 mr-1" /> Start Surveillance to Activate
               </span>
            )}
            {systemActive && isConnected && (
               <span className="text-[10px] text-green-400 bg-green-500/10 px-2 py-0.5 rounded border border-green-500/20 uppercase tracking-widest flex items-center">
                 <ShieldCheck className="w-3 h-3 mr-1" /> Detection Active
               </span>
            )}
          </div>
        </div>

        {/* Video Region */}
        <div className="flex-1 min-h-0 relative bg-black flex items-center justify-center overflow-hidden">
          <CameraFeed 
            isConnected={isConnected} 
            fps={fps} 
            avgFps={avgFps} 
            systemActive={systemActive} 
            threats={threats}
          />
        </div>
        
        {/* Bottom Timeline */}
        <div className="h-1/3 shrink-0 bg-[#0a0a0a] border-t border-white/5 relative z-10">
          <EventTimeline events={events} />
        </div>
      </div>

      {/* Right Sidebar: Threats & System Status (Scrollable stack) */}
      <div className="w-full lg:w-[25%] xl:w-[20%] flex flex-col gap-5 min-w-[300px] shrink-0 h-auto">
        <div className="bg-[#111] border border-white/5 rounded-xl shadow-lg overflow-hidden flex flex-col min-h-[300px]">
          <AlertPanel alerts={alerts} />
        </div>
        
        <div className="bg-[#111] border border-white/5 rounded-xl shadow-lg overflow-hidden flex flex-col min-h-[400px]">
          <ThreatPanel threats={threats} />
        </div>
        
        <div className="bg-[#111] border border-white/5 rounded-xl shadow-lg overflow-hidden flex flex-col p-5">
           <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-4">System Details</h3>
           <div className="text-xs text-gray-500 space-y-2">
              <p>Model: YOLOv8 Tracker</p>
              <p>Live FPS: {fps} (Avg: {avgFps})</p>
              <p>Network Status: {isConnected ? 'Stable' : 'Offline'}</p>
           </div>
        </div>
      </div>
    </div>
  );
}
