import React from 'react';
import { AlertTriangle, Bell } from 'lucide-react';

export default function AlertPanel({ alerts }) {
  return (
    <div className="flex flex-col h-full bg-panel">
      <div className="h-14 border-b border-border flex items-center px-4 bg-danger/10">
        <AlertTriangle className="text-danger w-5 h-5 mr-3 animate-pulse" />
        <h2 className="text-lg font-semibold tracking-wide text-danger">Active Alerts</h2>
      </div>
      
      <div className="p-4 flex-1 overflow-y-auto">
        {alerts.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 pb-12">
            <Bell className="w-12 h-12 mb-3 bg-background p-3 rounded-full border border-border opacity-50" />
            <p>No active alerts</p>
            <p className="text-xs mt-1">System monitoring normally</p>
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.map((alert, idx) => (
              <div key={idx} className="bg-danger/5 border border-danger/30 p-3 rounded-lg shadow-[0_0_15px_rgba(239,68,68,0.1)]">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-danger flex items-center">
                    <span className="w-2 h-2 rounded-full bg-danger animate-pulse mr-2"></span>
                    {alert.type.toUpperCase()}
                  </h3>
                  <span className="text-xs text-slate-400 font-mono">
                    {new Date(alert.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <p className="text-sm text-slate-300">{alert.message}</p>
                {alert.imageUrl && (
                  <div className="mt-3 relative rounded overflow-hidden border border-danger/20">
                    <img src={`http://localhost:5000/${alert.imageUrl}`} alt="Incident Snapshot" className="w-full h-auto" />
                  </div>
                )}
                <div className="mt-3 flex justify-end gap-2">
                   <button className="text-xs bg-background hover:bg-slate-800 border border-border px-3 py-1 rounded transition-colors">
                     Acknowledge
                   </button>
                   <button className="text-xs bg-danger/20 hover:bg-danger/30 text-danger border border-danger/30 px-3 py-1 rounded transition-colors">
                     View Details
                   </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
