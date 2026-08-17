'use client';

import dynamic from 'next/dynamic';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';
import KpiHeaderCards from '../../components/KpiHeaderCards';
import MareyDiagram from '../../components/MareyDiagram';
import RlPolicyExplainer from '../../components/RlPolicyExplainer';
import TrainDetailPanel from '../../components/TrainDetailPanel';
import { fetchState, runOptimize, resetSim, controllerOverride, playSim, pauseSim, createTelemetrySocket } from '../../services/api';
import { RefreshCw, Cpu, AlertTriangle, Navigation, Train, Clock, Shield, Play, Pause, FastForward } from 'lucide-react';

import TopOperatorAdvisoryBar from '../../components/TopOperatorAdvisoryBar';
import GroqChatDrawer from '../../components/GroqChatDrawer';
import StationMasterTerminalModal from '../../components/StationMasterTerminalModal';
import PassengerNtesModal from '../../components/PassengerNtesModal';
import StationAssignmentModal from '../../components/StationAssignmentModal';
import { Radio, Monitor, UserCheck } from 'lucide-react';
const Railway3DScene = dynamic(() => import('../../components/Railway3DScene'), { ssr: false });

const STATUS_MAP = {
  RUNNING:   { label: 'Running',   cls: 'badge-rail-green' },
  WAITING:   { label: 'Waiting',   cls: 'badge-rail-indigo' },
  COMPLETED: { label: 'Completed', cls: 'badge-rail-cyan' },
};

const TYPE_COLORS = {
  'Vande Bharat': '#4F46E5',
  'Rajdhani':     '#E11D48',
  'Superfast':    '#7C3AED',
  'Passenger':    '#D97706',
  'Goods':        '#059669',
  'Special':      '#0891B2',
};

function LiveClock() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const tick = () => {
      setTime(new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit', minute: '2-digit', second: '2-digit',
        timeZone: 'Asia/Kolkata', hour12: false
      }));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100">
      {time} IST
    </span>
  );
}

const DEFAULT_DEMO_STATE = {
  current_time_min: 520,
  throughput: 8.8,
  avg_delay: 4.2,
  punctuality: 89.5,
  headway_safe: 100.0,
  rl_inference_ms: 6.2,
  active_trains_count: 8,
  corridor_status: 'Corridor Status: All 8 Block Sections Clear — 100% Headway Safe',
  trains: [
    { id: 'VB-20102',  name: 'Vande Bharat Express',  type: 'Vande Bharat', priority: 1.00, max_speed: 160, current_speed: 148, position_km: 44, status: 'RUNNING', held_in_loop: false, delay_min: 0.0, color: '#4F46E5', signal: 'GREEN' },
    { id: 'RAJ-12302', name: 'Howrah Rajdhani Express', type: 'Rajdhani',    priority: 0.95, max_speed: 130, current_speed: 122, position_km: 30, status: 'RUNNING', held_in_loop: false, delay_min: 0.8, color: '#E11D48', signal: 'DOUBLE_YELLOW' },
    { id: 'SF-12258',  name: 'Kashi Vishwanath SF',     type: 'Superfast',   priority: 0.80, max_speed: 110, current_speed: 98,  position_km: 18, status: 'RUNNING', held_in_loop: false, delay_min: 0.4, color: '#7C3AED', signal: 'GREEN' },
    { id: 'G-901',     name: 'BOXN Coal Freight Rake',  type: 'Goods',       priority: 0.20, max_speed: 65,  current_speed: 0,   position_km: 58, status: 'HOLD',    held_in_loop: true,  delay_min: 7.2, color: '#059669', signal: 'RED' },
    { id: 'PAS-11101', name: 'Jhansi Passenger Local',  type: 'Passenger',   priority: 0.50, max_speed: 80,  current_speed: 74,  position_km: 72, status: 'RUNNING', held_in_loop: false, delay_min: 1.8, color: '#D97706', signal: 'YELLOW' },
    { id: 'BTPN-402',  name: 'BTPN Petroleum Rake',     type: 'Goods',       priority: 0.25, max_speed: 65,  current_speed: 55,  position_km: 12, status: 'RUNNING', held_in_loop: false, delay_min: 2.5, color: '#0891B2', signal: 'GREEN' },
    { id: 'ALD-12404', name: 'Allahabad Fast Local',    type: 'Passenger',   priority: 0.55, max_speed: 85,  current_speed: 78,  position_km: 84, status: 'RUNNING', held_in_loop: false, delay_min: 0.0, color: '#EC4899', signal: 'GREEN' },
    { id: 'INSP-01',   name: 'Inspection Special Car',  type: 'Special',     priority: 0.90, max_speed: 110, current_speed: 105, position_km: 5,  status: 'RUNNING', held_in_loop: false, delay_min: 0.0, color: '#0284C7', signal: 'GREEN' },
  ],
  stations: [
    { id: 'GZB',  name: 'Ghaziabad Jn',   km: 0 },
    { id: 'ALJN', name: 'Aligarh Jn',     km: 35 },
    { id: 'TDL',  name: 'Tundla Jn',      km: 60 },
    { id: 'FZD',  name: 'Firozabad',      km: 72 },
    { id: 'CNB',  name: 'Kanpur Central', km: 90 },
  ],
  blocks: [
    { id: 'BLK-01', start_km: 0,  end_km: 15, status: 'CLEAR' },
    { id: 'BLK-02', start_km: 15, end_km: 35, status: 'CLEAR' },
    { id: 'BLK-03', start_km: 35, end_km: 58, status: 'CLEAR' },
    { id: 'BLK-04', start_km: 58, end_km: 72, status: 'OCCUPIED' },
    { id: 'BLK-05', start_km: 72, end_km: 90, status: 'CLEAR' },
  ]
};

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [state, setState] = useState(DEFAULT_DEMO_STATE);
  const [optimizeResult, setOptimizeResult] = useState(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [lastOptTime, setLastOptTime] = useState(null);
  const [error, setError] = useState(null);
  const [selectedTrain, setSelectedTrain] = useState(null);
  const [isSmModalOpen, setIsSmModalOpen] = useState(false);
  const [isNtesModalOpen, setIsNtesModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const pollRef = useRef(null);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  const loadState = useCallback(async () => {
    try {
      const s = await fetchState();
      if (s && s.trains && s.trains.length > 0) {
        setState(s);
        setError(null);
      } else {
        setState(prev => prev || DEFAULT_DEMO_STATE);
      }
    } catch (e) {
      setError('Backend offline — running demo simulation state');
      setState(prev => prev || DEFAULT_DEMO_STATE);
    }
  }, []);

  useEffect(() => {
    // Initial fetch to paint UI immediately
    loadState();
    
    // Connect WebSocket for live synchronized telemetry
    const ws = createTelemetrySocket((telemetry) => {
      setState(prev => ({
        ...prev,
        trains: telemetry.trains,
        current_time_min: telemetry.current_time_min
      }));
      setIsPlaying(telemetry.is_playing || false);
    });

    return () => {
      ws.close();
    };
  }, [loadState]);

  const handlePlayToggle = async () => {
    try {
      if (isPlaying) {
        await pauseSim();
      } else {
        await playSim();
      }
    } catch (e) {
      console.error("Play/Pause failed", e);
    }
  };

  const handleOptimize = async () => {
    setIsOptimizing(true);
    try {
      const res = await runOptimize();
      setOptimizeResult(res);
      if (res.trains) setState(prev => ({ ...prev, trains: res.trains }));
      setLastOptTime(new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour12: false }));
    } catch (e) {
      setError('Optimization failed — backend offline');
    }
    setIsOptimizing(false);
  };

  const handleReset = async () => {
    setIsPlaying(false);
    try {
      const raw = await resetSim();
      setState(prev => ({
        ...prev,
        trains: raw.trains ?? prev.trains,
        stations: raw.stations ?? prev.stations,
        blocks: raw.blocks ?? prev.blocks,
        current_time_min: raw.current_time_min ?? prev.current_time_min,
      }));
      setOptimizeResult(null);
      setSelectedTrain(null);
    } catch (e) {
      setState(DEFAULT_DEMO_STATE);
      setOptimizeResult(null);
      setSelectedTrain(null);
    }
  };

  const handleOverride = async (trainId, action) => {
    try {
      await controllerOverride(trainId, action, 'Manual controller override');
      loadState();
    } catch (e) {
      console.error('Override failed', e);
    }
  };

  const trains = (state && state.trains && state.trains.length > 0) ? state.trains : DEFAULT_DEMO_STATE.trains;

  return (
    <div className="min-h-screen" style={{ zIndex: 1, position: 'relative' }}>
      <Navbar />

      {/* Page header */}
      <div className="border-b border-slate-200" style={{ background: 'rgba(255, 255, 255, 0.8)' }}>
        <div className="max-w-[1600px] mx-auto px-6 py-3.5 flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Live Control Room
              <span className="badge-rail badge-rail-live text-[9px] ml-1">ONLINE</span>
            </h1>
            <p className="text-[11px] mt-0.5 text-slate-500 font-medium">
              Ghaziabad → Kanpur Central · 90 km route · {trains.filter(t => t.status === 'RUNNING').length || 8} trains running · Sim clock: +{Math.round(state?.current_time_min || 0)} min
            </p>
          </div>

          <div className="flex items-center gap-3">
            <LiveClock />
            <div className="h-4 w-px bg-slate-200" />
            
            {/* Auto Play / Pause Control */}
            <button
              onClick={handlePlayToggle}
              className={`btn-rail text-xs gap-1.5 px-3 py-2 ${
                isPlaying ? 'bg-amber-500 text-white border-amber-600' : 'btn-rail-secondary'
              }`}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 text-emerald-600" />}
              {isPlaying ? 'Pause Sim' : 'Live Auto-Play'}
            </button>

            <button onClick={handleReset} className="btn-rail btn-rail-secondary text-xs gap-1.5 px-3 py-2">
              <RefreshCw className="w-3.5 h-3.5" /> Reset
            </button>

            {/* Station Master Terminal Modal Trigger */}
            <button
              onClick={() => setIsSmModalOpen(true)}
              className="btn-rail bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 border-amber-300 text-xs gap-1.5 px-3 py-2 font-bold"
              title="Station Master Operations Terminal"
            >
              <Radio className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
              <span>Station Master Desk</span>
            </button>

            {/* Passenger NTES Display Trigger */}
            <button
              onClick={() => setIsNtesModalOpen(true)}
              className="btn-rail bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-700 border-cyan-300 text-xs gap-1.5 px-3 py-2 font-bold"
              title="Passenger NTES Station Display Board"
            >
              <Monitor className="w-3.5 h-3.5 text-cyan-600" />
              <span>NTES Display Board</span>
            </button>

            {/* Station Master Assignment Manager Trigger */}
            <button
              onClick={() => setIsAssignModalOpen(true)}
              className="btn-rail bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-700 border-indigo-300 text-xs gap-1.5 px-3 py-2 font-bold"
              title="Assign Station Masters to Stations"
            >
              <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
              <span>Assign Station Masters</span>
            </button>

            <button
              onClick={handleOptimize}
              disabled={isOptimizing}
              className="btn-rail btn-rail-primary text-xs"
            >
              {isOptimizing ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Re-Optimizing...
                </>
              ) : (
                <>
                  <Cpu className="w-3.5 h-3.5" />
                  Run RL Agent
                </>
              )}
            </button>
          </div>
        </div>

        {/* Error banner */}
        {error && (
          <div className="max-w-[1600px] mx-auto px-6 pb-3">
            <div className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 font-medium">
              <AlertTriangle className="w-3.5 h-3.5" /> {error}
            </div>
          </div>
        )}
      </div>

      <div className="max-w-[1600px] mx-auto px-6 py-5 space-y-5 page-enter">

        {/* Top Operator Action Advisory Bar */}
        <TopOperatorAdvisoryBar trains={trains} onExecuteAction={handleOptimize} />

        {/* KPI Cards */}
        <KpiHeaderCards state={state} optimizeResult={optimizeResult} />

        {/* Main layout */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">

          {/* Left: 3D + Marey */}
          <div className="xl:col-span-8 space-y-5">
            {/* 3D Railway Scene */}
            <div className="glass-card overflow-hidden">
              <div className="glass-card-header flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-indigo-100 border border-indigo-200">
                    <Navigation className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">3D Railway Digital Twin</h3>
                    <p className="text-[10px] text-slate-500 font-medium">Interactive corridor view · Click trains to inspect</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="badge-rail badge-rail-green text-[9px]">
                    <Shield className="w-3 h-3" /> Signals Clear
                  </span>
                </div>
              </div>
              <Railway3DScene
                trains={trains}
                onTrainClick={setSelectedTrain}
                height="380px"
              />
            </div>

            {/* Marey Diagram */}
            <MareyDiagram state={state} />

            {/* Train Table */}
            <TrainTable trains={trains} onSelect={setSelectedTrain} />
          </div>

          {/* Right: RL Explainer + Selected Train */}
          <div className="xl:col-span-4 space-y-5">
            {/* Selected train panel */}
            {selectedTrain && (
              <TrainDetailPanel
                train={selectedTrain}
                onClose={() => setSelectedTrain(null)}
                onOverride={handleOverride}
              />
            )}

            {/* RL Explainer */}
            <RlPolicyExplainer
              optimizeResult={optimizeResult}
              onApply={handleOptimize}
              isOptimizing={isOptimizing}
              lastOptTime={lastOptTime}
            />
          </div>
        </div>
      </div>
      <GroqChatDrawer />
      <StationMasterTerminalModal
        isOpen={isSmModalOpen}
        onClose={() => setIsSmModalOpen(false)}
        trains={trains}
        onRefreshState={loadState}
      />
      <PassengerNtesModal
        isOpen={isNtesModalOpen}
        onClose={() => setIsNtesModalOpen(false)}
        trains={trains}
      />
      <StationAssignmentModal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
      />
    </div>
  );
}

/* ── Train Table Component ── */
const PRIORITY_LABELS = [
  { min: 0.85, label: 'Critical',  color: '#E11D48', bg: '#FFF1F2', border: '#FECDD3' },
  { min: 0.70, label: 'High',      color: '#D97706', bg: '#FFFBEB', border: '#FDE68A' },
  { min: 0.40, label: 'Medium',    color: '#0891B2', bg: '#ECFEFF', border: '#A5F3FC' },
  { min: 0,    label: 'Low',       color: '#64748B', bg: '#F1F5F9', border: '#CBD5E1' },
];

function getPriorityLabel(priority) {
  return PRIORITY_LABELS.find(p => (priority || 0) >= p.min) || PRIORITY_LABELS[3];
}

function TrainTable({ trains, onSelect }) {
  return (
    <div className="glass-card">
      <div className="glass-card-header flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-cyan-100 border border-cyan-200">
          <Train className="w-4 h-4 text-cyan-600" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-900">Live Train Status</h3>
          <p className="text-[10px] text-slate-500 font-medium">Sorted by importance · Ghaziabad → Kanpur Central corridor · Click a train for details</p>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <th>Train Name</th>
              <th>Category</th>
              <th>Importance</th>
              <th>Status</th>
              <th>Location on Track</th>
              <th>Current Speed</th>
              <th>Delay</th>
            </tr>
          </thead>
          <tbody>
            {(trains.length ? trains : []).map(t => {
              const st = STATUS_MAP[t.status] || STATUS_MAP.WAITING;
              const tc = TYPE_COLORS[t.type] || '#64748b';
              const pri = getPriorityLabel(t.priority);
              const delayMin = t.delay_min || 0;
              return (
                <tr key={t.id} className="cursor-pointer" onClick={() => onSelect(t)} title="Click to inspect this train">
                  <td>
                    <div className="flex items-center gap-2.5">
                      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: t.color || tc }} />
                      <div>
                        <div className="text-xs font-bold text-slate-900">{t.name}</div>
                        <div className="font-mono text-[10px] text-slate-400">{t.id}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="text-xs font-semibold" style={{ color: tc }}>{t.type}</span>
                  </td>
                  <td>
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{ background: pri.bg, color: pri.color, border: `1px solid ${pri.border}` }}
                    >
                      {pri.label}
                    </span>
                  </td>
                  <td>
                    <span className={`badge-rail ${st.cls} text-[9px]`}>
                      {t.held_in_loop ? '⏸ Waiting in loop' : st.label}
                    </span>
                  </td>
                  <td>
                    <span className="font-mono text-xs font-semibold text-slate-600">
                      {t.position_km >= 0 ? `${t.position_km.toFixed(1)} km` : '—'}
                    </span>
                  </td>
                  <td>
                    <span className={`font-mono text-xs font-bold ${t.current_speed > 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                      {t.current_speed > 0 ? `${Math.round(t.current_speed)} km/h` : '🛑 Stopped'}
                    </span>
                  </td>
                  <td>
                    <span className={`font-mono text-xs font-bold ${
                      delayMin > 10 ? 'text-rose-600' :
                      delayMin > 3  ? 'text-amber-600' : 'text-emerald-600'
                    }`}>
                      {delayMin > 10 ? `🔴 +${delayMin.toFixed(1)} min` :
                       delayMin > 3  ? `🟡 +${delayMin.toFixed(1)} min` :
                       delayMin > 0  ? `+${delayMin.toFixed(1)} min` : '✓ On time'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
