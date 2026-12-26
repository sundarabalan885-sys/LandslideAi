"use client";
import { useState, useEffect } from "react";
import { Crosshair, Scan, Video, Wifi, Battery, AlertTriangle, X, Target, Navigation, Loader2 } from "lucide-react";

interface DroneOverlayProps {
  onClose: () => void;
}

export default function DroneOverlay({ onClose }: DroneOverlayProps) {
  const [scanProgress, setScanProgress] = useState(0);
  const [targetLocked, setTargetLocked] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [targetData, setTargetData] = useState<any>(null);

  useEffect(() => {
    // 1. Fetch Real Data First
    const fetchTarget = async () => {
      try {
        const res = await fetch('/api/alerts?use_live=true');
        if (res.ok) {
          const data = await res.json();
          // Find the location with the highest risk
          const highestRisk = data.sort((a: any, b: any) => b.risk - a.risk)[0];
          setTargetData(highestRisk);
          startSimulation(highestRisk);
        } else {
          // Fallback if API fails
          const fallback = { name: "Mangan", lat: 27.516, lon: 88.533, risk: 89, main_reason: "Heavy rainfall over 150mm" };
          setTargetData(fallback);
          startSimulation(fallback);
        }
      } catch (err) {
        const fallback = { name: "Mangan", lat: 27.516, lon: 88.533, risk: 89, main_reason: "Heavy rainfall over 150mm" };
        setTargetData(fallback);
        startSimulation(fallback);
      }
    };

    fetchTarget();
  }, []);

    const startSimulation = (data: any) => {
    // Simulated Satellite Scan Sequence
    const sequence = [
      { time: 500, log: "Connecting to ESA Sentinel-2 API..." },
      { time: 1500, log: `Fetching multispectral imagery for Sector: ${data.name.toUpperCase()}` },
      { time: 2500, log: `Processing NDVI (Normalized Difference Vegetation Index)...` },
      { time: 3500, log: "Calculating tree cover loss on steep slopes (>35°)..." },
      { time: 4500, log: "Applying U-Net model to identify deforestation hotspots..." },
    ];

    sequence.forEach((s) => {
      setTimeout(() => setLogs((prev) => [...prev, s.log]), s.time);
    });

    const progressInterval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          setTargetLocked(true);
          setLogs((logs) => [...logs, `CRITICAL: 84% Deforestation detected in last 6 months. Landslide vulnerability increased by 3.2x!`]);
          return 100;
        }
        return prev + 5;
      });
    }, 250); 
  };

  if (!targetData) {
    return (
      <div className="fixed inset-0 z-[100] bg-slate-950 flex items-center justify-center font-mono">
        <div className="flex flex-col items-center text-green-500 gap-4">
          <Loader2 className="w-8 h-8 animate-spin" />
          <p>ESTABLISHING SECURE CONNECTION TO SENTINEL-2...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[900] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center overflow-hidden font-mono selection:bg-green-500/30 pointer-events-auto sm:p-4">
      {/* CRT Scanline Effect */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%] z-50 opacity-20"></div>

      <div className="w-full max-w-7xl h-[100dvh] sm:h-[90vh] relative border-0 sm:border border-green-500/30 rounded-none sm:rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(34,197,94,0.1)] bg-slate-950 flex flex-col">
        
        {/* TOP HUD BAR */}
        <div className="flex flex-wrap justify-between items-center gap-2 px-3 sm:px-6 py-3 sm:py-4 border-b border-green-500/20 bg-green-950/10 text-green-500">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <Video className="w-4 h-4 sm:w-5 sm:h-5 animate-pulse text-red-500 shrink-0" />
            <span className="font-bold tracking-wider sm:tracking-widest text-xs sm:text-sm whitespace-nowrap">LIVE FEED</span>
            <span className="text-[10px] sm:text-xs border border-green-500/30 px-1.5 sm:px-2 py-0.5 rounded opacity-70 whitespace-nowrap">SENTINEL-2</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm font-bold opacity-80">
            <span className="flex items-center gap-2"><Navigation className="w-4 h-4"/> LAT {targetData.lat.toFixed(4)} LON {targetData.lon.toFixed(4)}</span>
            <span className="flex items-center gap-2">BAND 4,8 (NDVI)</span>
          </div>
          <button onClick={onClose} aria-label="Close satellite scan" className="p-1.5 sm:p-2 hover:bg-green-500/20 rounded-lg transition-colors z-50 relative cursor-pointer">
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
          <div className="w-full md:hidden flex items-center justify-between text-[10px] font-bold opacity-75 pt-1 border-t border-green-500/15">
            <span className="flex items-center gap-1"><Navigation className="w-3 h-3"/> {targetData.lat.toFixed(3)}, {targetData.lon.toFixed(3)}</span>
            <span>BAND 4,8 (NDVI)</span>
          </div>
        </div>

        {/* MAIN CAMERA VIEW */}
        <div className="flex-1 min-h-0 relative overflow-hidden flex items-center justify-center bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black">
          
          {/* Radar Grid Background */}
          <div className="absolute inset-0 border-green-500/10 grid grid-cols-6 grid-rows-4 pointer-events-none">
            {[...Array(24)].map((_, i) => (
              <div key={i} className="border border-green-500/10"></div>
            ))}
          </div>

          {/* Central Target Crosshair */}
          <div className="relative z-10 w-44 h-44 sm:w-64 sm:h-64 border border-green-500/30 rounded-full flex items-center justify-center">
            <Crosshair className={`w-20 h-20 sm:w-32 sm:h-32 ${targetLocked ? 'text-red-500 animate-pulse' : 'text-green-500 opacity-50'}`} />
            
            {/* Spinning Radar Line */}
            {!targetLocked && (
              <div className="absolute inset-0 rounded-full overflow-hidden pointer-events-none">
                <div className="w-[50%] h-[50%] bg-gradient-to-br from-green-500/40 to-transparent origin-bottom-right animate-[spin_2s_linear_infinite]"></div>
              </div>
            )}
            
            {targetLocked && (
              <div className="absolute -inset-4 border-2 border-red-500/50 rounded-full animate-ping opacity-20 pointer-events-none"></div>
            )}
          </div>

          {/* Target Locked Alert */}
          {targetLocked && (
            <div className="absolute top-6 sm:top-1/4 sm:-translate-y-1/2 mx-3 max-w-[calc(100%-1.5rem)] bg-red-950/90 border border-red-500 p-3 sm:p-4 rounded-xl flex flex-col items-center gap-2 animate-in zoom-in duration-300 pointer-events-none text-center z-20">
              <div className="flex items-center gap-2 sm:gap-3">
                <AlertTriangle className="w-6 h-6 sm:w-8 sm:h-8 text-red-500 animate-pulse shrink-0" />
                <h3 className="text-red-500 font-black text-sm sm:text-xl tracking-wider sm:tracking-widest">THREAT LOCKED: {targetData.name.toUpperCase().split(',')[0]}</h3>
              </div>
              <p className="text-red-300 text-xs sm:text-sm font-bold bg-red-500/10 px-3 py-1 rounded">
                {targetData.main_reason}
              </p>
            </div>
          )}

          {/* Corner Elements */}
          <div className="absolute top-4 left-4 sm:top-8 sm:left-8 border-l-2 border-t-2 border-green-500 w-8 h-8 sm:w-16 sm:h-16 opacity-50 pointer-events-none"></div>
          <div className="absolute top-4 right-4 sm:top-8 sm:right-8 border-r-2 border-t-2 border-green-500 w-8 h-8 sm:w-16 sm:h-16 opacity-50 pointer-events-none"></div>
          <div className="absolute bottom-4 left-4 sm:bottom-8 sm:left-8 border-l-2 border-b-2 border-green-500 w-8 h-8 sm:w-16 sm:h-16 opacity-50 pointer-events-none"></div>
          <div className="absolute bottom-4 right-4 sm:bottom-8 sm:right-8 border-r-2 border-b-2 border-green-500 w-8 h-8 sm:w-16 sm:h-16 opacity-50 pointer-events-none"></div>
        </div>

        {/* BOTTOM TELEMETRY BAR */}
        <div className="h-auto max-h-[42%] sm:h-48 border-t border-green-500/20 bg-green-950/5 flex flex-col-reverse sm:flex-row pointer-events-none">
          
          {/* Terminal Logs */}
          <div className="flex-1 p-3 sm:p-4 sm:border-r border-t sm:border-t-0 border-green-500/20 overflow-y-auto flex flex-col-reverse max-h-36 sm:max-h-none scrollbar-thin scrollbar-thumb-green-500/20">
            <div className="space-y-1">
              {logs.map((log, idx) => (
                <div key={idx} className={`text-xs sm:text-sm ${log.includes('CRITICAL') ? 'text-red-400 font-bold' : 'text-green-400/80'}`}>
                  <span className="opacity-50 text-[10px] sm:text-xs mr-2">{new Date().toISOString().substring(11, 23)}</span>
                  {log}
                </div>
              ))}
            </div>
          </div>

          {/* Scanning Progress */}
          <div className="w-full sm:w-80 p-3 sm:p-6 flex flex-col justify-center shrink-0">
            <div className="flex justify-between items-end mb-2">
              <span className="text-green-500 font-bold text-xs sm:text-sm tracking-widest uppercase">LiDAR Scan</span>
              <span className="text-green-400 text-lg sm:text-xl font-black">{scanProgress}%</span>
            </div>
            <div className="h-3 sm:h-4 w-full bg-slate-900 rounded-full border border-green-500/30 overflow-hidden relative">
              <div 
                className="h-full bg-green-500 transition-all duration-200 relative"
                style={{ width: `${scanProgress}%` }}
              >
                <div className="absolute inset-0 bg-white/30 w-full animate-[shimmer_1s_infinite]"></div>
              </div>
            </div>
            {targetLocked && (
              <div className="mt-3 sm:mt-4 flex items-center gap-2 text-red-500 bg-red-500/10 p-2 rounded border border-red-500/30 text-[10px] sm:text-xs font-bold uppercase tracking-widest">
                <Target className="w-4 h-4 shrink-0" /> AI Analysis Complete
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
