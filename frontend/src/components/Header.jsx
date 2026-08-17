'use client';

import React, { useState, useEffect } from 'react';
import { 
  Activity, ShieldAlert, Cpu, Database, Volume2, VolumeX, 
  RefreshCw, Award, Network, Clock, Zap
} from 'lucide-react';

export default function Header({ 
  onReset, 
  onOptimize, 
  onOpenAudit, 
  onOpenSystem,
  onOpenStationMaster,
  onOpenNtes,
  isOptimizing,
  rlInferenceMs
}) {
  const [timeStr, setTimeStr] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString('en-IN', { hour12: false }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="glass-panel px-6 py-4 mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-cyan-500/20">
      {/* Brand & Identity */}
      <div className="flex items-center gap-4">
        <div className="relative flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/30">
          <Activity className="w-7 h-7 text-slate-950 stroke-[2.5]" />
          <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500"></span>
          </span>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              RAIL-OPT <span className="text-cyan-400 font-extrabold glow-cyan">AI</span>
            </h1>
            <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 flex items-center gap-1">
              <Award className="w-3 h-3" /> SIH Ministry of Railways
            </span>
          </div>
          <p className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
            <span>Section: Ghaziabad (GZB) - Kanpur Central (CNB)</span>
            <span className="text-slate-600">•</span>
            <span className="text-emerald-400 font-mono">90.0 KM Quad-Track</span>
          </p>
        </div>
      </div>

      {/* Live Engine Statuses */}
      <div className="hidden lg:flex items-center gap-4 px-4 py-2 rounded-lg bg-slate-900/60 border border-slate-800">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-cyan-400" />
          <div className="text-xs">
            <div className="text-slate-400">Deep RL Agent</div>
            <div className="text-cyan-400 font-mono font-semibold flex items-center gap-1">
              <span>PyTorch PPO</span>
              {rlInferenceMs && <span className="text-[10px] bg-cyan-950 px-1.5 py-0.2 rounded text-cyan-300 border border-cyan-500/30">{rlInferenceMs}ms</span>}
            </div>
          </div>
        </div>
        <div className="h-8 w-px bg-slate-800"></div>
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-purple-400" />
          <div className="text-xs">
            <div className="text-slate-400">OR-Tools Baseline</div>
            <div className="text-purple-400 font-mono font-semibold">Google CP-SAT</div>
          </div>
        </div>
        <div className="h-8 w-px bg-slate-800"></div>
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-amber-400" />
          <div className="text-xs">
            <div className="text-slate-400">Control Room IST</div>
            <div className="text-amber-300 font-mono font-semibold">{timeStr || '21:28:00'}</div>
          </div>
        </div>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOptimize}
          disabled={isOptimizing}
          className="btn-primary"
        >
          <Zap className={`w-4 h-4 ${isOptimizing ? 'animate-spin' : ''}`} />
          <span>{isOptimizing ? 'Optimizing Section...' : 'Run Deep RL Agent'}</span>
        </button>

        {/* Station Master Terminal Trigger Button */}
        {onOpenStationMaster && (
          <button
            onClick={onOpenStationMaster}
            className="px-3 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md"
            title="Station Master Operations Terminal"
          >
            <Radio className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span>Station Master Desk</span>
          </button>
        )}

        {/* Passenger NTES Display Trigger Button */}
        {onOpenNtes && (
          <button
            onClick={onOpenNtes}
            className="px-3 py-2 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md"
            title="Passenger NTES Station Display"
          >
            <Network className="w-3.5 h-3.5 text-cyan-400" />
            <span>NTES Display Board</span>
          </button>
        )}

        <button
          onClick={onReset}
          className="btn-secondary text-xs"
          title="Reset Simulation"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>

        <button
          onClick={onOpenSystem}
          className="btn-secondary text-xs"
          title="FOIS / TMS API Status"
        >
          <Network className="w-3.5 h-3.5 text-cyan-400" />
          <span className="hidden sm:inline">API Stream</span>
        </button>

        <button
          onClick={onOpenAudit}
          className="btn-secondary text-xs"
          title="Audit Trail Log"
        >
          <ShieldAlert className="w-3.5 h-3.5 text-purple-400" />
          <span className="hidden sm:inline">Audit Trail</span>
        </button>

        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition"
          title="Toggle Control Room Audio"
        >
          {soundEnabled ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
        </button>
      </div>
    </header>
  );
}

