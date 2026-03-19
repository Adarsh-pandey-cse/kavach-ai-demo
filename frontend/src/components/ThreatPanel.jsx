import React from 'react';
import { Target, Activity, Users } from 'lucide-react';

export default function ThreatPanel({ threats }) {
  return (
    <div className="flex flex-col h-full bg-panel">
      <div className="h-14 border-b border-border flex items-center px-4">
        <Target className="text-warning w-5 h-5 mr-3" />
        <h2 className="text-lg font-semibold tracking-wide">Threat Analysis</h2>
      </div>
      
      <div className="p-4 flex-1 overflow-y-auto">
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-background border border-border p-3 rounded flex flex-col items-center justify-center">
             <span className="text-xs text-slate-400 mb-1">TOTAL DETECTED</span>
             <span className="text-2xl font-bold">{Object.keys(threats).length}</span>
          </div>
          <div className="bg-background border border-border p-3 rounded flex flex-col items-center justify-center">
             <span className="text-xs text-slate-400 mb-1">HIGH THREATS</span>
             <span className="text-2xl font-bold text-danger">
               {Object.values(threats).filter(t => t.level === 'HIGH').length}
             </span>
          </div>
        </div>

        <h3 className="text-sm font-semibold text-slate-400 mb-3 flex items-center">
          <Users className="w-4 h-4 mr-2" />
          ACTIVE TARGETS
        </h3>
        
        <div className="space-y-3">
          {Object.entries(threats).length === 0 ? (
            <div className="text-sm text-slate-500 text-center py-4 bg-background border border-border border-dashed rounded">
              No active targets detected
            </div>
          ) : (
            Object.entries(threats).map(([id, data]) => (
              <div key={id} className="bg-background border border-border p-3 rounded relative overflow-hidden group">
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${
                  data.level === 'HIGH' ? 'bg-danger' : 
                  data.level === 'SUSPICIOUS' ? 'bg-warning' : 'bg-success'
                }`}></div>
                <div className="flex justify-between items-start mb-2 pl-2">
                  <span className="font-mono text-sm">ID: {id}</span>
                  <span className={`text-xs px-2 py-0.5 rounded font-semibold ${
                    data.level === 'HIGH' ? 'bg-danger/20 text-danger' : 
                    data.level === 'SUSPICIOUS' ? 'bg-warning/20 text-warning' : 'bg-success/20 text-success'
                  }`}>
                    {data.level}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm text-slate-400 pl-2">
                  <span className="flex items-center">
                    <Activity className="w-3 h-3 mr-1" /> Score:
                  </span>
                  <span className="font-mono">{data.score}</span>
                </div>
                <div className="flex justify-between items-center text-xs text-slate-500 pl-2 mt-1">
                  <span>Session Max:</span>
                  <span className="font-mono">{data.sessionMax}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
