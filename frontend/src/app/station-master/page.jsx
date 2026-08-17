'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';
import { Radio, ArrowRightLeft, Activity, Lock, Train, ShieldAlert, RefreshCw, LogOut } from 'lucide-react';
import { fetchState, controllerOverride, createTelemetrySocket } from '../../services/api';

const STATIONS = [
  { id: 'GZB', name: 'Ghaziabad Junction', km: 0.0, loops: 2, platforms: 4 },
  { id: 'ALJN', name: 'Aligarh Junction', km: 35.0, loops: 2, platforms: 3 },
  { id: 'TDL', name: 'Tundla Junction', km: 60.0, loops: 3, platforms: 4 },
  { id: 'FZD', name: 'Firozabad', km: 72.0, loops: 1, platforms: 2 },
  { id: 'CNB', name: 'Kanpur Central', km: 90.0, loops: 4, platforms: 5 },
];

export default function StationMasterPage() {
  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth();
  const [stationState, setStationState] = useState(null);
  const [selectedStation, setSelectedStation] = useState(user?.assigned_station || 'ALJN');
  const [pointsPosition, setPointsPosition] = useState('REVERSE');
  const [signalAspect, setSignalAspect] = useState('YELLOW');
  const [acknowledged, setAcknowledged] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user?.assigned_station) {
      setSelectedStation(user.assigned_station);
    }
  }, [user]);

  const loadData = async () => {
    try {
      const data = await fetchState();
      setStationState(data);
    } catch (e) {
      console.error('[Station Master Page] Fetch error:', e);
    }
  };

  useEffect(() => {
    loadData();
    const ws = createTelemetrySocket((telemetry) => {
      setStationState(prev => ({
        ...prev,
        trains: telemetry.trains,
        current_time_min: telemetry.current_time_min
      }));
    });
    return () => ws.close();
  }, []);

  const stInfo = STATIONS.find(s => s.id === selectedStation) || STATIONS[1];
  const trains = stationState?.trains || [];
  const stationTrains = trains.filter(t => Math.abs((t.position_km || 0) - stInfo.km) < 20);
  const targetTrain = stationTrains[0] || trains[0] || { id: 'PAS-11101', name: 'Jhansi Passenger Local', type: 'Passenger' };

  const handleAcknowledge = async () => {
    setLoading(true);
    try {
      await controllerOverride(targetTrain.id, 'HOLD', `Station Master ${stInfo.id} set Points ${pointsPosition} & Signal ${signalAspect}`);
      setAcknowledged(true);
      loadData();
      setTimeout(() => setAcknowledged(false), 5000);
    } catch (err) {
      console.error('[Station Master Page] Action error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-950 font-sans selection:bg-indigo-600 selection:text-white">
      <Navbar />

      {/* Header Info */}
      <div className="bg-white/90 border-b border-slate-200/80 backdrop-blur-2xl px-8 py-4 flex flex-wrap justify-between items-center gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl border border-amber-200 shadow-sm">
            <Radio className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              Station Master Dedicated Workspace — {stInfo.name} ({stInfo.id})
            </h1>
            <p className="text-xs text-slate-500 font-mono">
              Logged in as: <strong className="text-amber-700 font-bold">{user?.full_name || 'Station Master'}</strong> ({user?.email || 'sm@railways.gov.in'})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {(!user?.assigned_station || user?.role === 'SECTION_CONTROLLER') && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-600">Switch Station View:</span>
              <select
                value={selectedStation}
                onChange={(e) => setSelectedStation(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-amber-700 font-bold text-xs rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              >
                {STATIONS.map(s => <option key={s.id} value={s.id}>{s.id} — {s.name}</option>)}
              </select>
            </div>
          )}

          <button onClick={loadData} className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
          <button onClick={handleLogout} className="px-3.5 py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition">
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>
      </div>

      {/* Main Content Workspace */}
      <div className="max-w-7xl mx-auto px-8 py-8 space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-md shadow-slate-900/5">
            <div className="text-xs text-slate-500 font-mono uppercase tracking-wider font-semibold">Assigned Station Code</div>
            <div className="text-3xl font-black text-amber-600 mt-1">{stInfo.id}</div>
            <div className="text-xs text-slate-500 mt-1 font-medium">{stInfo.name}</div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-md shadow-slate-900/5">
            <div className="text-xs text-slate-500 font-mono uppercase tracking-wider font-semibold">Platform Bays</div>
            <div className="text-3xl font-black text-emerald-600 mt-1">{stInfo.platforms} Bays Active</div>
            <div className="text-xs text-emerald-700 mt-1 font-medium">Interlocked Track Ready</div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-md shadow-slate-900/5">
            <div className="text-xs text-slate-500 font-mono uppercase tracking-wider font-semibold">Loop Lines Available</div>
            <div className="text-3xl font-black text-indigo-600 mt-1">{stInfo.loops} Loop Lines</div>
            <div className="text-xs text-indigo-700 mt-1 font-medium">Precedence Capable</div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-md shadow-slate-900/5">
            <div className="text-xs text-slate-500 font-mono uppercase tracking-wider font-semibold">Approach Rakes</div>
            <div className="text-3xl font-black text-cyan-600 mt-1">{stationTrains.length} Rakes</div>
            <div className="text-xs text-cyan-700 mt-1 font-medium">Within ±20km Range</div>
          </div>
        </div>

        {/* Live Controller Order Panel */}
        <div className="bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-white border border-amber-200/90 rounded-2xl p-6 space-y-3 shadow-md shadow-amber-500/5">
          <div className="flex justify-between items-center">
            <h3 className="text-amber-800 font-black text-base flex items-center gap-2 tracking-tight">
              <ShieldAlert className="w-5 h-5 text-amber-600" />
              Incoming Controller Direct Dispatch Order (Ghaziabad-Kanpur Controller AI)
            </h3>
            <span className="px-3 py-1 bg-amber-100 text-amber-800 border border-amber-300 rounded-full text-xs font-mono font-extrabold">
              PRIORITY HIGH
            </span>
          </div>

          <p className="text-sm text-slate-800 leading-relaxed font-mono bg-white/90 p-4 rounded-xl border border-amber-200/80 shadow-inner">
            "Station Master {stInfo.id}: Divert train <strong className="text-amber-700 font-bold">{targetTrain.name} ({targetTrain.id})</strong> to Loop Line 1. Set Track Points #4A to REVERSE. Lock Signal #S12 aspect to YELLOW to yield Main Line for high-priority express precedence."
          </p>
        </div>

        {/* Active Trains Table */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-md shadow-slate-900/5 space-y-4">
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-2 tracking-tight">
            <Train className="w-4 h-4 text-amber-600" />
            Active Trains in {stInfo.id} Approach Zone
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="text-slate-400 border-b border-slate-100 pb-3 uppercase text-[11px]">
                  <th className="pb-3">Train ID & Name</th>
                  <th className="pb-3">Category</th>
                  <th className="pb-3">Speed</th>
                  <th className="pb-3">Distance to {stInfo.id}</th>
                  <th className="pb-3 text-right">Track Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stationTrains.map(t => (
                  <tr key={t.id} className="hover:bg-slate-50 text-slate-800 transition-colors">
                    <td className="py-3.5 font-bold text-amber-800">{t.id} — {t.name}</td>
                    <td className="py-3.5 text-slate-500 font-medium">{t.type}</td>
                    <td className="py-3.5 text-emerald-600 font-bold">{t.current_speed || t.max_speed} km/h</td>
                    <td className="py-3.5 text-indigo-600 font-bold">{Math.abs((t.position_km || 0) - stInfo.km).toFixed(1)} km</td>
                    <td className="py-3.5 text-right">
                      {t.held_in_loop ? (
                        <span className="px-2.5 py-1 bg-amber-100 text-amber-800 border border-amber-300 rounded font-bold text-[11px]">HELD IN LOOP</span>
                      ) : (
                        <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded font-bold text-[11px]">MAIN LINE GREEN</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Levers & Execution Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Point Switch Lever */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-md shadow-slate-900/5 space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ArrowRightLeft className="w-4 h-4 text-indigo-600" />
                Track Point #4A Switch Control
              </span>
              <span className="text-xs font-mono text-indigo-700 font-bold bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-200">{pointsPosition}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setPointsPosition('NORMAL')}
                className={`py-3.5 rounded-xl text-xs font-black transition-all ${pointsPosition === 'NORMAL' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'}`}
              >
                NORMAL (Main Line)
              </button>
              <button
                onClick={() => setPointsPosition('REVERSE')}
                className={`py-3.5 rounded-xl text-xs font-black transition-all ${pointsPosition === 'REVERSE' ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'}`}
              >
                REVERSE (Loop Line 1)
              </button>
            </div>
          </div>

          {/* Signal Aspect Lever */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-md shadow-slate-900/5 space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-600" />
                Home Signal #S12 Aspect Control
              </span>
              <span className="text-xs font-mono text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">{signalAspect}</span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => setSignalAspect('GREEN')}
                className={`py-3.5 rounded-xl text-xs font-black transition-all ${signalAspect === 'GREEN' ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'}`}
              >
                GREEN
              </button>
              <button
                onClick={() => setSignalAspect('YELLOW')}
                className={`py-3.5 rounded-xl text-xs font-black transition-all ${signalAspect === 'YELLOW' ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'}`}
              >
                YELLOW
              </button>
              <button
                onClick={() => setSignalAspect('RED')}
                className={`py-3.5 rounded-xl text-xs font-black transition-all ${signalAspect === 'RED' ? 'bg-red-600 text-white shadow-md shadow-red-600/20' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'}`}
              >
                RED
              </button>
            </div>
          </div>
        </div>

        {/* Action Execute Bar */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-md shadow-slate-900/5 flex justify-between items-center">
          <div className="text-xs text-slate-500 font-mono">
            Relay Interlocking Telemetry: <span className="text-emerald-600 font-bold">100% ONLINE</span>
          </div>
          <button
            onClick={handleAcknowledge}
            disabled={loading}
            className="px-8 py-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-black text-sm rounded-2xl shadow-xl shadow-amber-500/20 flex items-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50"
          >
            <Lock className="w-4 h-4" />
            {loading ? 'Transmitting to Relay...' : (acknowledged ? '✓ Order Executed & Points Locked!' : 'Acknowledge Order & Lock Points')}
          </button>
        </div>
      </div>
    </div>
  );
}
