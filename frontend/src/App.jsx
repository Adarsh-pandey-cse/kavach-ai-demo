import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import DashboardHome from './pages/DashboardHome';
import CameraDetail from './pages/CameraDetail';
import PlaceholderView from './pages/PlaceholderView';

function App() {
  const [isConnected, setIsConnected] = useState(false);
  const [systemActive, setSystemActive] = useState(false);
  const [fps, setFps] = useState(0);
  const [avgFps, setAvgFps] = useState(0);
  const [threats, setThreats] = useState({});
  const [alerts, setAlerts] = useState([]);
  const [events, setEvents] = useState([]);
  const lastStateRef = useRef(null);
  const evtSourceRef = useRef(null);

  useEffect(() => {
    // Poll the backend status to see if it's running
    fetch('http://localhost:5000/api/status')
      .then(res => res.json())
      .then(data => {
        setSystemActive(data.is_active);
      })
      .catch(() => {
        setIsConnected(false);
      });
      
    connectSSE();
    return () => {
      if (evtSourceRef.current) evtSourceRef.current.close();
    };
  }, []);

  const connectSSE = () => {
    const evtSource = new EventSource('http://localhost:5000/stream_data');
    evtSourceRef.current = evtSource;
    
    evtSource.onopen = () => setIsConnected(true);
    evtSource.onerror = () => {
        setIsConnected(false);
        evtSource.close();
        setTimeout(connectSSE, 3000); // Reconnect
    };
    
    evtSource.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        
        if (data.fps) {
          setFps(Math.round(data.fps));
          setAvgFps(Math.round(data.avg_fps));
        }
        
        if (data.threats) {
          setThreats(data.threats);
        }

        if (data.active_alert) {
          const newAlert = {
             type: data.active_alert,
             message: data.active_alert_msg || 'High threat behavior detected',
             timestamp: new Date().toISOString(),
             imageUrl: data.last_image,
          };
          
          if (!lastStateRef.current || lastStateRef.current !== data.active_alert) {
             setAlerts(prev => [newAlert, ...prev].slice(0, 50));
             setEvents(prev => [newAlert, ...prev].slice(0, 100)); // Log in timeline immediately
             lastStateRef.current = data.active_alert;
          }
        } else {
          lastStateRef.current = null;
        }

        if (data.new_events && data.new_events.length > 0) {
           data.new_events.forEach(ev => {
              setEvents(prev => [ev, ...prev].slice(0, 100));
           });
        }
      } catch (err) {
        console.error("Error parsing stream data:", err);
      }
    };
  };

  const handleStart = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/start', { method: 'POST' });
      if (res.ok) setSystemActive(true);
    } catch (err) {
      console.error("Failed to start:", err);
    }
  };

  const handleStop = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/stop', { method: 'POST' });
      if (res.ok) {
        setSystemActive(false);
        setFps(0);
        setAvgFps(0);
        setThreats({});
      }
    } catch (err) {
      console.error("Failed to stop:", err);
    }
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route element={
          <MainLayout 
            systemActive={systemActive} 
            isConnected={isConnected} 
            onStart={handleStart} 
            onStop={handleStop} 
          />
        }>
          <Route path="/" element={
            <DashboardHome 
               systemActive={systemActive}
               isConnected={isConnected}
               fps={fps}
               avgFps={avgFps}
               threats={threats}
               alerts={alerts}
               events={events}
            />
          } />
          <Route path="/camera/01" element={
            <CameraDetail 
               systemActive={systemActive}
               isConnected={isConnected}
               fps={fps}
               avgFps={avgFps}
               threats={threats}
               alerts={alerts}
               events={events}
            />
          } />
          {/* Dynamic route for all other offline cameras */}
          <Route path="/camera/:id" element={<PlaceholderView />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
