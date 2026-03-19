import React from 'react';
import { CameraOff, Settings2, Cable, ShieldAlert } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';

export default function PlaceholderView() {
  const { id } = useParams();
  const navigate = useNavigate();

  return (
    <div className="h-full w-full flex items-center justify-center p-6 bg-[#050505] relative overflow-hidden">
      {/* Decorative background grid */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.03)_1px,transparent_1px)] bg-[size:50px_50px] pointer-events-none"></div>
      
      <div className="max-w-xl w-full bg-[#111] border border-white/10 rounded-xl p-8 lg:p-12 text-center relative z-10 shadow-2xl flex flex-col items-center">
        
        <div className="w-24 h-24 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-6">
           <CameraOff className="w-12 h-12 text-gray-600" />
        </div>
        
        <h2 className="text-2xl font-bold tracking-widest text-white uppercase mb-2">
          Camera {id} Offline
        </h2>
        
        <p className="text-gray-400 mb-8 max-w-sm">
          No camera source detected. Please attach a valid input source or configure the streaming protocol.
        </p>
        
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 text-left mb-8">
           <button className="bg-white/5 border border-white/10 hover:border-white/30 hover:bg-white/10 p-4 rounded-lg flex items-start transition-all group">
             <Cable className="w-5 h-5 text-gray-400 mr-3 mt-0.5 group-hover:text-white" />
             <div>
               <h4 className="text-sm font-semibold text-white tracking-wider">USB / Local Device</h4>
               <p className="text-xs text-gray-500 mt-1">Configure local hardware</p>
             </div>
           </button>
           
           <button className="bg-white/5 border border-white/10 hover:border-white/30 hover:bg-white/10 p-4 rounded-lg flex items-start transition-all group">
             <Settings2 className="w-5 h-5 text-gray-400 mr-3 mt-0.5 group-hover:text-white" />
             <div>
               <h4 className="text-sm font-semibold text-white tracking-wider">RTSP / IP Stream</h4>
               <p className="text-xs text-gray-500 mt-1">Configure network camera</p>
             </div>
           </button>
        </div>

        <button 
          onClick={() => navigate('/')}
          className="text-sm font-semibold text-gray-400 hover:text-white transition-colors tracking-widest uppercase flex items-center"
        >
          Return to Command Hub
        </button>
      </div>
      
      {/* Corner accents */}
      <div className="absolute top-8 left-8 w-16 h-16 border-t border-l border-white/10 opacity-50"></div>
      <div className="absolute bottom-8 right-8 w-16 h-16 border-b border-r border-white/10 opacity-50"></div>
    </div>
  );
}
