'use client';
import { useState } from 'react';
import { ShieldAlert, CheckCircle2, AlertTriangle, Radio, Train, Activity, ArrowRightLeft, Lock, Volume2 } from 'lucide-react';
import { controllerOverride } from '../services/api';

const STATIONS = [
  { id: 'GZB', name: 'Ghaziabad Junction', km: 0.0, loops: 2, platforms: 4 },
  { id: 'ALJN', name: 'Aligarh Junction', km: 35.0, loops: 2, platforms: 3 },
  { id: 'TDL', name: 'Tundla Junction', km: 60.0, loops: 3, platforms: 4 },
  { id: 'FZD', name: 'Firozabad', km: 72.0, loops: 1, platforms: 2 },
  { id: 'CNB', name: 'Kanpur Central', km: 90.0, loops: 4, platforms: 5 },
];

export default function StationMasterTerminalModal({ isOpen, onClose, trains = [], onRefreshState }) {
  const [selectedStation, setSelectedStation] = useState('ALJN');
  const [pointsPosition, setPointsPosition] = useState('REVERSE');
  const [signalAspect, setSignalAspect] = useState('YELLOW');
  const [acknowledged, setAcknowledged] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const stInfo = STATIONS.find(s => s.id === selectedStation) || STATIONS[1];
  const stationTrains = trains.filter(t => Math.abs((t.position_km || 0) - stInfo.km) < 20);
  const targetTrain = stationTrains[0] || trains[0] || { id: 'PAS-11101', name: 'Jhansi Passenger Local', type: 'Passenger' };

  const handleAcknowledge = async () => {
    setLoading(true);
    try {
      await controllerOverride(targetTrain.id, 'HOLD', `Station Master ${stInfo.id} set Points ${pointsPosition} & Signal ${signalAspect}`);
      setAcknowledged(true);
      if (onRefreshState) onRefreshState();
      setTimeout(() => setAcknowledged(false), 5000);
    } catch (err) {
      console.error('[Station Master Terminal] Override error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white/95 border border-slate-200/90 rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl shadow-slate-900/10 font-sans">
        {/* Header */}
        <div className="bg-amber-50/80 border-b border-amber-200/80 p-5 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-100 text-amber-700 rounded-xl border border-amber-300">
              <Radio className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Station Master Operations Terminal</h2>
              <p className="text-xs text-amber-800 font-mono font-medium">Field Execution & Local Signal Control Desk</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={selectedStation}
              onChange={(e) => setSelectedStation(e.target.value)}
              className="bg-white border border-slate-200 text-amber-800 text-xs font-bold rounded-xl px-3 py-2 focus:outline-none"
            >
              {STATIONS.map(s => (
                <option key={s.id} value={s.id}>{s.id} — {s.name}</option>
              ))}
            </select>
            <button onClick={onClose} className="text-slate-600 hover:text-slate-900 px-3.5 py-1.5 text-xs font-bold rounded-xl bg-slate-100 hover:bg-slate-200">Close</button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto font-sans">
          {/* Station Status Summary */}
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
              <div className="text-xs text-slate-500 font-mono">Station Code</div>
              <div className="text-2xl font-black text-amber-600 mt-1">{stInfo.id}</div>
              <div className="text-xs text-slate-500 font-medium">{stInfo.name}</div>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
              <div className="text-xs text-slate-500 font-mono">Main Platforms</div>
              <div className="text-2xl font-black text-emerald-600 mt-1">{stInfo.platforms} Bays</div>
              <div className="text-xs text-emerald-700 font-medium">Active & Signal Ready</div>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
              <div className="text-xs text-slate-500 font-mono">Loop Line Capacity</div>
              <div className="text-2xl font-black text-indigo-600 mt-1">{stInfo.loops} Loops</div>
              <div className="text-xs text-indigo-700 font-medium">Divert Capable</div>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
              <div className="text-xs text-slate-500 font-mono">Nearby Rakes</div>
              <div className="text-2xl font-black text-cyan-600 mt-1">{stationTrains.length} Rakes</div>
              <div className="text-xs text-cyan-700 font-medium">Within ±20km Range</div>
            </div>
          </div>

          {/* Incoming Controller AI Order */}
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/90 rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between text-amber-900 font-bold text-sm">
              <span className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-600" />
                Live Control Direct Dispatch Order (Ghaziabad-Kanpur Controller AI)
              </span>
              <span className="text-xs font-mono bg-amber-200/80 text-amber-900 px-2.5 py-0.5 rounded-full font-black">PRIORITY HIGH</span>
            </div>
            <p className="text-sm text-slate-800 leading-relaxed font-mono bg-white p-3.5 rounded-xl border border-amber-200 shadow-inner">
              "Station Master {stInfo.id}: Divert train <strong className="text-amber-700 font-bold">{targetTrain.name} ({targetTrain.id})</strong> to Loop Line 1. Set Track Points #4A to REVERSE. Lock Signal #S12 aspect to YELLOW to yield Main Line for high-priority express precedence."
            </p>
          </div>

          {/* Station Rakes Table */}
          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200/80 space-y-3">
            <div className="text-sm font-black text-slate-900 flex items-center gap-2">
              <Train className="w-4 h-4 text-amber-600" />
              Active Trains in {stInfo.id} Approach Zone
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-200 pb-2 uppercase text-[11px]">
                    <th className="pb-2">Train ID & Name</th>
                    <th className="pb-2">Type</th>
                    <th className="pb-2">Speed</th>
                    <th className="pb-2">Distance to Station</th>
                    <th className="pb-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {stationTrains.map(t => (
                    <tr key={t.id} className="text-slate-800">
                      <td className="py-2.5 font-bold text-amber-700">{t.id} — {t.name}</td>
                      <td className="py-2.5 text-slate-500">{t.type}</td>
                      <td className="py-2.5 text-emerald-600 font-bold">{t.current_speed || t.max_speed} km/h</td>
                      <td className="py-2.5 text-indigo-600 font-bold">{Math.abs((t.position_km || 0) - stInfo.km).toFixed(1)} km</td>
                      <td className="py-2.5">
                        {t.held_in_loop ? (
                          <span className="px-2 py-0.5 bg-amber-100 text-amber-800 border border-amber-300 rounded font-bold text-[10px]">HELD IN LOOP</span>
                        ) : (
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded font-bold text-[10px]">MAIN LINE GREEN</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Physical Lever Controls */}
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200/80 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <ArrowRightLeft className="w-4 h-4 text-indigo-600" />
                  Track Point #4A Switch Position
                </span>
                <span className="text-xs font-mono text-indigo-700 font-bold">{pointsPosition}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setPointsPosition('NORMAL')}
                  className={`py-3 rounded-xl text-xs font-black transition-all ${pointsPosition === 'NORMAL' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'}`}
                >
                  NORMAL (Main Line)
                </button>
                <button
                  onClick={() => setPointsPosition('REVERSE')}
                  className={`py-3 rounded-xl text-xs font-black transition-all ${pointsPosition === 'REVERSE' ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'}`}
                >
                  REVERSE (Loop Line 1)
                </button>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200/80 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-600" />
                  Home Signal #S12 Aspect Lever
                </span>
                <span className="text-xs font-mono text-emerald-700 font-bold">{signalAspect}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setSignalAspect('GREEN')}
                  className={`py-3 rounded-xl text-xs font-black transition-all ${signalAspect === 'GREEN' ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'}`}
                >
                  GREEN
                </button>
                <button
                  onClick={() => setSignalAspect('YELLOW')}
                  className={`py-3 rounded-xl text-xs font-black transition-all ${signalAspect === 'YELLOW' ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'}`}
                >
                  YELLOW
                </button>
                <button
                  onClick={() => setSignalAspect('RED')}
                  className={`py-3 rounded-xl text-xs font-black transition-all ${signalAspect === 'RED' ? 'bg-red-600 text-white shadow-md shadow-red-600/20' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'}`}
                >
                  RED
                </button>
              </div>
            </div>
          </div>

          {/* Action Acknowledge Button */}
          <div className="flex justify-between items-center bg-slate-50 p-5 rounded-2xl border border-slate-200/80">
            <div className="text-xs text-slate-500">
              Station Master ID: <span className="text-slate-900 font-mono font-bold">SM-{stInfo.id}-9042</span> | Signal Relay State: <span className="text-emerald-700 font-mono font-bold">ONLINE</span>
            </div>
            <button
              onClick={handleAcknowledge}
              disabled={loading}
              className="px-6 py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-black text-sm rounded-xl shadow-lg shadow-amber-500/20 flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50"
            >
              <Lock className="w-4 h-4" />
              {loading ? 'Transmitting to Relay...' : (acknowledged ? '✓ Order Executed & Points Locked!' : 'Acknowledge Order & Lock Points')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
