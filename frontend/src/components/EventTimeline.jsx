import React, { useState } from 'react';
import { ShieldAlert, AlertTriangle, Eye, X, Camera, MapPin, Clock } from 'lucide-react';

export default function EventTimeline({ events }) {
  const [selectedEvent, setSelectedEvent] = useState(null);

  const getTypeStyle = (type) => {
    switch (type) {
      case 'conflict': return 'bg-danger/20 text-danger border-danger/30';
      case 'abandoned': return 'bg-warning/20 text-warning border-warning/30';
      default: return 'bg-slate-800 text-slate-300 border-border';
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-panel border-t border-border mt-4 shrink-0 overflow-hidden">
      <div className="h-10 border-b border-border flex items-center px-4 bg-slate-900/50">
        <h2 className="text-sm font-semibold tracking-wider uppercase text-slate-300">Incident Log</h2>
        <span className="ml-3 px-2 py-0.5 rounded-full bg-slate-800 text-[10px] font-mono text-slate-400">
          {events.length} Records
        </span>
      </div>

      {/* Table Container */}
      <div className="flex-1 overflow-auto rounded-b relative">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-400 uppercase bg-slate-800/50 sticky top-0 z-10">
            <tr>
              <th className="px-4 py-3 font-medium">Date & Time</th>
              <th className="px-4 py-3 font-medium">Event Type</th>
              <th className="px-4 py-3 font-medium">Camera ID</th>
              <th className="px-4 py-3 font-medium">Location</th>
              <th className="px-4 py-3 font-medium">Threat Level</th>
              <th className="px-4 py-3 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {events.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-4 py-8 text-center text-slate-500">
                  <div className="flex flex-col items-center justify-center">
                    <ShieldAlert className="w-8 h-8 opacity-20 mb-2" />
                    <span>No incidents recorded in this session.</span>
                  </div>
                </td>
              </tr>
            ) : (
              events.map((evt, idx) => {
                const dateObj = new Date(evt.timestamp);
                const isConflict = evt.type === 'conflict';
                return (
                  <tr key={idx} 
                      className="border-b border-border/50 hover:bg-slate-800/50 transition-colors cursor-pointer group"
                      onClick={() => setSelectedEvent(evt)}>
                    <td className="px-4 py-3">
                      <div className="flex flex-col">
                        <span className="text-slate-300">{dateObj.toLocaleDateString()}</span>
                        <span className="text-xs text-slate-500 font-mono">{dateObj.toLocaleTimeString()}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium">
                      <span className="flex items-center space-x-2">
                        {isConflict && <AlertTriangle className="w-4 h-4 text-danger animate-pulse" />}
                        <span className={isConflict ? 'text-danger' : 'text-warning'}>
                          {evt.message || evt.type.toUpperCase()}
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-400">Camera 01</td>
                    <td className="px-4 py-3 text-slate-400">Surveillance Zone A</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs border ${getTypeStyle(evt.type)}`}>
                        {isConflict ? 'CRITICAL' : 'HIGH'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button className="text-primary hover:text-white transition-colors flex items-center justify-end w-full group-hover:underline text-xs">
                        <Eye className="w-4 h-4 mr-1" /> View Details
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Threat Details Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-panel border border-border w-full max-w-4xl rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-screen">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-4 border-b border-border bg-slate-900">
              <div className="flex items-center space-x-3">
                <ShieldAlert className="w-6 h-6 text-danger" />
                <h3 className="text-lg font-bold text-white tracking-widest uppercase">Threat Inspection Record</h3>
              </div>
              <button onClick={() => setSelectedEvent(null)} className="text-slate-400 hover:text-white transition-colors bg-slate-800 rounded p-1">
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex flex-col md:flex-row p-6 gap-6 overflow-y-auto">
              {/* Image Preview */}
              <div className="w-full md:w-2/3 bg-black rounded-lg border border-border overflow-hidden relative group">
                {selectedEvent.imageUrl ? (
                  <img 
                    src={`http://localhost:5000/${selectedEvent.imageUrl}`} 
                    alt="Incident Evidence" 
                    className="w-full h-auto max-h-[60vh] object-contain"
                  />
                ) : (
                  <div className="w-full h-64 flex items-center justify-center text-slate-500">
                    No image available
                  </div>
                )}
                <div className="absolute top-4 left-4 bg-danger text-white text-xs px-2 py-1 font-bold tracking-widest uppercase rounded shadow">
                  EVIDENCE LOGGED
                </div>
              </div>

              {/* Metadata Panel */}
              <div className="w-full md:w-1/3 flex flex-col space-y-6">
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Detection Details</h4>
                  <div className="bg-slate-900 border border-border rounded-lg p-4 space-y-3">
                    <div className="flex justify-between items-center border-b border-border pb-2">
                       <span className="text-slate-400 text-sm">Threat Level</span>
                       <span className={`px-2 py-0.5 rounded text-xs border ${getTypeStyle(selectedEvent.type)}`}>
                         {selectedEvent.type === 'conflict' ? 'CRITICAL' : 'HIGH'}
                       </span>
                    </div>
                    <div className="flex justify-between items-center border-b border-border pb-2">
                       <span className="text-slate-400 text-sm">Event Type</span>
                       <span className="text-sm font-medium text-white">{selectedEvent.message}</span>
                    </div>
                    <div className="flex justify-between items-center">
                       <span className="text-slate-400 text-sm">AI Confidence</span>
                       <span className="text-sm font-mono text-warning">94.2%</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">System Metadata</h4>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-start space-x-3">
                       <Camera className="w-5 h-5 text-slate-400 mt-0.5 shrink-0" />
                       <div>
                         <p className="text-slate-300 font-medium">Camera 01</p>
                         <p className="text-slate-500 text-xs">IP: 192.168.1.105 (Local)</p>
                       </div>
                    </div>
                    <div className="flex items-start space-x-3">
                       <MapPin className="w-5 h-5 text-slate-400 mt-0.5 shrink-0" />
                       <div>
                         <p className="text-slate-300 font-medium">Surveillance Zone A</p>
                         <p className="text-slate-500 text-xs">Sector 4, Main Entrance</p>
                       </div>
                    </div>
                    <div className="flex items-start space-x-3">
                       <Clock className="w-5 h-5 text-slate-400 mt-0.5 shrink-0" />
                       <div>
                         <p className="text-slate-300 font-medium">{new Date(selectedEvent.timestamp).toLocaleDateString()}</p>
                         <p className="text-slate-500 text-xs font-mono">{new Date(selectedEvent.timestamp).toLocaleTimeString()}</p>
                       </div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 mt-auto">
                    <button className="w-full bg-slate-800 hover:bg-slate-700 text-white font-medium py-2 rounded transition-colors border border-border">
                      Export Incident Report
                    </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
