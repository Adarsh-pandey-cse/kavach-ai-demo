import React, { useState, useRef, useEffect } from 'react';
import { Camera, Activity, VideoOff, Maximize, Minimize, Crosshair, Map, Camera as CameraIcon } from 'lucide-react';

export default function CameraFeed({ isConnected, fps, avgFps, systemActive, threats }) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [heatmapOpacity, setHeatmapOpacity] = useState(0.5);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [panOrigin, setPanOrigin] = useState({ x: 0, y: 0 }); // translation in pixels
  const [trackingId, setTrackingId] = useState(null);
  
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  // Mouse wheel zoom
  const handleWheel = (e) => {
    if (!systemActive || !isConnected) return;
    const delta = e.deltaY * -0.001;
    setZoomLevel(prev => Math.min(Math.max(1, prev + delta), 4));
  };

  // Fullscreen support
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Tracking Logic (center on bounding box)
  useEffect(() => {
    if (!trackingId || !threats || !threats[trackingId] || !containerRef.current) return;
    
    const [x1, y1, x2, y2] = threats[trackingId].bbox;
    const cx = (x1 + x2) / 2;
    const cy = (y1 + y2) / 2;
    
    // Relative position (0 to 1) mapped to 640x480 source
    const relX = cx / 640;
    const relY = cy / 480;

    // Pan so the center of the bounding box is at the center of the container
    setPanOrigin({
       x: (0.5 - relX) * 100, 
       y: (0.5 - relY) * 100
    });
  }, [threats, trackingId]);

  // Handle manual click to track
  const handleFeedClick = (e) => {
    if (!systemActive || !isConnected || !threats) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Click coords in relative space (0 to 1) within the visual frame
    const clickRelX = x / rect.width;
    const clickRelY = y / rect.height;
    
    // Convert back to 640x480 source space mapping
    // But since we are scaled/zoomed, we have to inverse compute.
    // For simplicity, click-to-track here relies on the base unzoomed state.
    // If zoom is 1, let's map:
    let targetX = clickRelX * 640;
    let targetY = clickRelY * 480;

    // Advanced mapping for zoomed clicks is complex; if zoomed out, just reset first:
    if (zoomLevel > 1 && !trackingId) {
        setZoomLevel(1);
        setPanOrigin({x:0, y:0});
        return;
    }

    let foundId = null;
    for (const [id, data] of Object.entries(threats)) {
        if (!data.bbox) continue;
        const [x1, y1, x2, y2] = data.bbox;
        if (targetX >= x1 && targetX <= x2 && targetY >= y1 && targetY <= y2) {
            foundId = id;
            break;
        }
    }

    if (foundId) {
        setTrackingId(foundId);
        setZoomLevel(1.5); // Auto zoom in
    } else {
        setTrackingId(null);
        setPanOrigin({ x: 0, y: 0 });
        setZoomLevel(1);
    }
  };

  // Heatmap rendering
  useEffect(() => {
    if (!showHeatmap || !canvasRef.current || !threats) return;
    const ctx = canvasRef.current.getContext('2d');
    
    // Create a fading effect to accumulate heat (ghost trails)
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, 0, 640, 480);

    for (const [id, data] of Object.entries(threats)) {
        if (!data.bbox) continue;
        const [x1, y1, x2, y2] = data.bbox;
        const cx = (x1 + x2) / 2;
        const cy = (y1 + y2) / 2;
        
        ctx.beginPath();
        // Base radius on object width
        const radius = Math.max(20, (x2 - x1) * 0.4);
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        
        const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        
        ctx.fillStyle = gradient;
        ctx.fill();
    }
  }, [threats, showHeatmap]);

  const toggleHeatmap = () => {
     setShowHeatmap(!showHeatmap);
     if (!showHeatmap && canvasRef.current) {
         const ctx = canvasRef.current.getContext('2d');
         ctx.clearRect(0, 0, 640, 480);
     }
  };

  const handleSnapshot = async () => {
    try {
        await fetch('http://localhost:5000/api/snapshot', { method: 'POST' });
    } catch(err) {
        console.error("Snapshot failed", err);
    }
  };

  return (
    <div 
      ref={containerRef}
      className={`relative flex flex-col items-center justify-center overflow-hidden ${isFullscreen ? 'fixed inset-0 z-50 w-screen h-screen bg-[#050505] p-0' : 'w-full h-auto'}`}
    >
      {/* 16:9 Streaming Container */}
      <div 
         className={`relative w-full aspect-video bg-black shadow-2xl overflow-hidden border transition-all ${(systemActive && isConnected) ? 'border-red-500/40 shadow-[0_0_20px_rgba(239,68,68,0.2)]' : 'border-white/5'}`}
      >
        {/* Stream */}
        <div 
            className="absolute inset-0 transition-transform duration-300 origin-center cursor-crosshair"
            style={{ transform: `scale(${zoomLevel}) translate(${panOrigin.x}%, ${panOrigin.y}%)` }}
            onClick={handleFeedClick}
            onWheel={handleWheel}
        >
          {systemActive && isConnected ? (
            <img 
              src="http://localhost:5000/video_feed" 
              alt="Camera Stream" 
              draggable="false"
              className="w-full h-full object-contain pointer-events-none select-none"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500 bg-black z-10 select-none">
               <VideoOff className="w-16 h-16 mb-4 opacity-30" />
               <p className="text-lg font-bold tracking-widest uppercase mb-1">System Offline</p>
               <p className="text-sm opacity-60">Start Surveillance to active camera input</p>
            </div>
          )}
          
          {/* Heatmap Layer */}
          <canvas 
             ref={canvasRef}
             width={640}
             height={480}
             className={`absolute inset-0 w-full h-full object-contain pointer-events-none mix-blend-screen transition-opacity duration-300 ${showHeatmap ? 'opacity-100' : 'opacity-0'}`}
             style={{ opacity: showHeatmap ? heatmapOpacity : 0 }}
             onClick={() => {}} // dummy to satisfy react
          />

           {/* Tracking Highlight Layer */}
          {trackingId && threats && threats[trackingId] && threats[trackingId].bbox && (
            <div className="absolute inset-0 w-full h-full object-contain pointer-events-none">
               <div 
                  className="absolute border-2 border-green-400 bg-green-400/10 shadow-[0_0_20px_rgba(74,222,128,0.5)] transition-all duration-75 pointer-events-none"
                  style={{
                      left: `${(threats[trackingId].bbox[0] / 640) * 100}%`,
                      top: `${(threats[trackingId].bbox[1] / 360) * 100}%`,
                      width: `${((threats[trackingId].bbox[2] - threats[trackingId].bbox[0]) / 640) * 100}%`,
                      height: `${((threats[trackingId].bbox[3] - threats[trackingId].bbox[1]) / 360) * 100}%`
                  }}
               >
                  <span className="absolute -top-6 left-0 bg-green-500 text-black text-[10px] uppercase font-bold px-2 py-0.5 whitespace-nowrap tracking-wider shadow">
                     TARGET LOCKED
                  </span>
               </div>
            </div>
          )}
        </div>

        {/* Top left overlay (Status Bar) */}
        <div className="absolute top-6 left-6 flex flex-col gap-3 z-20 pointer-events-none">
          <div className="flex items-center space-x-3 bg-black/80 px-4 py-2.5 rounded shadow-xl border border-white/10 backdrop-blur-md">
             {systemActive && isConnected ? (
               <>
                 <span className="flex items-center justify-center w-3 h-3 relative mr-1">
                   <span className="absolute inline-flex w-full h-full rounded-full bg-red-500 opacity-75 animate-ping"></span>
                   <span className="relative inline-flex rounded-full w-2 h-2 bg-red-500"></span>
                 </span>
                 <span className="text-sm font-black tracking-widest text-red-500">LIVE</span>
                 <span className="text-white/30 px-1">|</span>
                 <span className="text-sm font-bold tracking-widest text-white">CAM-01</span>
                 <span className="text-white/30 px-1">|</span>
                 <span className="text-xs font-mono text-green-400 flex items-center gap-1">
                   <Activity className="w-3 h-3" /> FPS: {fps}
                 </span>
               </>
             ) : (
               <>
                 <span className="w-2 h-2 rounded-full bg-gray-600 mr-2"></span>
                 <span className="text-sm font-bold tracking-widest text-gray-400">CAM-01 - OFFLINE</span>
               </>
             )}
          </div>
        </div>

        {/* Top Right Status Overlay */}
        <div className="absolute top-4 right-4 z-20 pointer-events-none">
          {systemActive ? (
            <span className="flex items-center text-xs font-bold tracking-widest text-green-400 bg-black/80 px-3 py-1.5 rounded shadow-lg border border-green-500/30 backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.8)]"></span>
              ONLINE
            </span>
          ) : (
            <span className="flex items-center text-xs font-bold tracking-widest text-red-500 bg-black/80 px-3 py-1.5 rounded shadow-lg border border-red-900/50 backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-red-500 mr-2 shadow-[0_0_10px_rgba(239,68,68,0.8)]"></span>
              OFFLINE
            </span>
          )}
        </div>

        {/* Smart Control Bar (Floating Bottom) */}
        {systemActive && isConnected && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center bg-black/80 backdrop-blur-xl border border-white/10 rounded-full px-4 py-2 space-x-4 z-30 shadow-[0_0_30px_rgba(0,0,0,0.8)] hover:bg-[#111] transition-colors">
                <button 
                   onClick={(e) => { e.stopPropagation(); setZoomLevel(1); setTrackingId(null); setPanOrigin({x:0, y:0}); }}
                   className={`p-2 rounded-full transition-all hover:bg-white/10 ${zoomLevel > 1 ? 'text-green-400 bg-green-500/10' : 'text-gray-400 hover:text-white'}`}
                   title="Reset Zoom & Tracking"
                >
                   <Crosshair className="w-5 h-5" />
                </button>
                
                <div className="w-px h-6 bg-white/10"></div>
                
                <div className="flex items-center space-x-2">
                   <button 
                      onClick={(e) => { e.stopPropagation(); toggleHeatmap(); }}
                      className={`p-2 rounded-full transition-all hover:bg-white/10 ${showHeatmap ? 'text-white bg-white/10' : 'text-gray-400 hover:text-white'}`}
                      title="Toggle Activity Heatmap"
                   >
                      <Map className="w-5 h-5" />
                   </button>
                   
                   {showHeatmap && (
                       <input 
                         type="range" min="0.1" max="1" step="0.1" 
                         value={heatmapOpacity} 
                         onChange={(e) => setHeatmapOpacity(parseFloat(e.target.value))}
                         className="w-16 accent-white mx-2 cursor-pointer"
                         title="Heatmap Opacity"
                         onClick={e => e.stopPropagation()}
                       />
                   )}
                </div>

                <div className="w-px h-6 bg-white/10"></div>

                <button 
                   onClick={(e) => { e.stopPropagation(); handleSnapshot(); }}
                   className="p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-all active:scale-95"
                   title="Capture Manual Snapshot"
                >
                   <CameraIcon className="w-5 h-5" />
                </button>
                
                <div className="w-px h-6 bg-white/10"></div>
                
                <button 
                   onClick={(e) => { e.stopPropagation(); toggleFullscreen(); }}
                   className="p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-all"
                   title="Toggle Fullscreen"
                >
                   {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
                </button>
            </div>
        )}

      </div>
    </div>
  );
}
