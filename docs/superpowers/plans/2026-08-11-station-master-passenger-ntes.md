# Station Master Terminal & Passenger NTES Display Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build dedicated interactive UI views for Station Master Terminal & Passenger NTES Display to complete the multi-stakeholder ecosystem.

**Architecture:** Create two React components (`StationMasterTerminalModal.jsx` and `PassengerNtesModal.jsx`) and integrate trigger buttons into `Header.jsx` and `Navbar.jsx` with full state wiring to backend API and live telemetry.

**Tech Stack:** Next.js 14, Tailwind CSS, Lucide React icons, Fetch API.

## Global Constraints

- Follow existing dark mode / glassmorphism aesthetic (`bg-slate-900`, `border-slate-700`, `text-slate-100`).
- Modal states managed cleanly in React component state.
- Zero breaking changes to existing section controller dashboard or backend APIs.

---

### Task 1: Build Station Master Terminal Modal (`StationMasterTerminalModal.jsx`)

**Files:**
- Create: `frontend/src/components/StationMasterTerminalModal.jsx`

**Interfaces:**
- Consumes: Live `trains` state array, station list (`STATIONS`), audit function.
- Produces: `<StationMasterTerminalModal isOpen={bool} onClose={fn} trains={array} />`

- [ ] **Step 1: Create `StationMasterTerminalModal.jsx` component**

```jsx
'use client';
import { useState } from 'react';
import { ShieldAlert, CheckCircle2, AlertTriangle, Radio, Train, Activity, ArrowRightLeft, Lock } from 'lucide-react';

const STATIONS = [
  { id: 'GZB', name: 'Ghaziabad Junction', km: 0.0, loops: 2, platforms: 4 },
  { id: 'ALJN', name: 'Aligarh Junction', km: 35.0, loops: 2, platforms: 3 },
  { id: 'TDL', name: 'Tundla Junction', km: 60.0, loops: 3, platforms: 4 },
  { id: 'FZD', name: 'Firozabad', km: 72.0, loops: 1, platforms: 2 },
  { id: 'CNB', name: 'Kanpur Central', km: 90.0, loops: 4, platforms: 5 },
];

export default function StationMasterTerminalModal({ isOpen, onClose, trains = [] }) {
  const [selectedStation, setSelectedStation] = useState('ALJN');
  const [pointsPosition, setPointsPosition] = useState('REVERSE');
  const [signalAspect, setSignalAspect] = useState('YELLOW');
  const [acknowledged, setAcknowledged] = useState(false);

  if (!isOpen) return null;

  const stInfo = STATIONS.find(s => s.id === selectedStation) || STATIONS[1];
  const stationTrains = trains.filter(t => Math.abs((t.position_km || 0) - stInfo.km) < 15);

  const handleAcknowledge = () => {
    setAcknowledged(true);
    setTimeout(() => setAcknowledged(false), 4000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-amber-500/30 rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-amber-950/40 border-b border-amber-500/30 p-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500/20 rounded-lg text-amber-400 border border-amber-500/30">
              <Radio className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-amber-200">Station Master Operations Terminal</h2>
              <p className="text-xs text-amber-400/70 font-mono">Field Execution & Local Signal Control Desk</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedStation}
              onChange={(e) => setSelectedStation(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-amber-300 text-sm font-semibold rounded-lg px-3 py-1.5 focus:outline-none"
            >
              {STATIONS.map(s => (
                <option key={s.id} value={s.id}>{s.id} — {s.name}</option>
              ))}
            </select>
            <button onClick={onClose} className="text-slate-400 hover:text-white px-3 py-1.5 text-sm rounded-lg bg-slate-800">Close</button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto font-sans">
          {/* Station Status Summary */}
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/60">
              <div className="text-xs text-slate-400 font-mono">Station Code</div>
              <div className="text-xl font-bold text-amber-400">{stInfo.id}</div>
              <div className="text-xs text-slate-500">{stInfo.name}</div>
            </div>
            <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/60">
              <div className="text-xs text-slate-400 font-mono">Main Platforms</div>
              <div className="text-xl font-bold text-emerald-400">{stInfo.platforms} Bays</div>
              <div className="text-xs text-emerald-500/80">Active & Signal Ready</div>
            </div>
            <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/60">
              <div className="text-xs text-slate-400 font-mono">Loop Line Capacity</div>
              <div className="text-xl font-bold text-cyan-400">{stInfo.loops} Loops</div>
              <div className="text-xs text-cyan-500/80">Divert Capable</div>
            </div>
            <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/60">
              <div className="text-xs text-slate-400 font-mono">Nearby Trains</div>
              <div className="text-xl font-bold text-indigo-400">{stationTrains.length} Rakes</div>
              <div className="text-xs text-indigo-400/80">Within ±15km</div>
            </div>
          </div>

          {/* Incoming Controller AI Order */}
          <div className="bg-gradient-to-r from-amber-950/40 to-slate-900 border border-amber-500/40 rounded-xl p-4">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-sm mb-2">
              <ShieldAlert className="w-4 h-4" />
              Incoming Controller Direct Advisory (Ghaziabad-Kanpur Section Control)
            </div>
            <p className="text-sm text-slate-200 leading-relaxed font-mono bg-black/40 p-3 rounded-lg border border-slate-800">
              "Station Master {stInfo.id}: Divert PAS-11101 (Jhansi Passenger) to Loop Line 1. Reverse Points #4A. Hold to clear Main Line aspect for high-priority Vande Bharat (VB-20102)."
            </p>
          </div>

          {/* Control Levers */}
          <div className="grid grid-cols-2 gap-6">
            {/* Track Point Lever */}
            <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/60 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                  <ArrowRightLeft className="w-4 h-4 text-cyan-400" />
                  Track Point #4A Switch Position
                </span>
                <span className="text-xs font-mono text-cyan-400 font-bold">{pointsPosition}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setPointsPosition('NORMAL')}
                  className={`py-2 rounded-lg text-xs font-bold transition-all ${pointsPosition === 'NORMAL' ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/20' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                >
                  NORMAL (Main Line)
                </button>
                <button
                  onClick={() => setPointsPosition('REVERSE')}
                  className={`py-2 rounded-lg text-xs font-bold transition-all ${pointsPosition === 'REVERSE' ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                >
                  REVERSE (Loop Line 1)
                </button>
              </div>
            </div>

            {/* Signal Aspect Lever */}
            <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/60 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  Home Signal #S12 Aspect Aspect
                </span>
                <span className="text-xs font-mono text-emerald-400 font-bold">{signalAspect}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setSignalAspect('GREEN')}
                  className={`py-2 rounded-lg text-xs font-bold transition-all ${signalAspect === 'GREEN' ? 'bg-emerald-500 text-black' : 'bg-slate-800 text-slate-400'}`}
                >
                  GREEN
                </button>
                <button
                  onClick={() => setSignalAspect('YELLOW')}
                  className={`py-2 rounded-lg text-xs font-bold transition-all ${signalAspect === 'YELLOW' ? 'bg-amber-500 text-black' : 'bg-slate-800 text-slate-400'}`}
                >
                  YELLOW
                </button>
                <button
                  onClick={() => setSignalAspect('RED')}
                  className={`py-2 rounded-lg text-xs font-bold transition-all ${signalAspect === 'RED' ? 'bg-red-500 text-white' : 'bg-slate-800 text-slate-400'}`}
                >
                  RED
                </button>
              </div>
            </div>
          </div>

          {/* Action Acknowledge Button */}
          <div className="flex justify-end">
            <button
              onClick={handleAcknowledge}
              className="px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-sm rounded-xl shadow-lg flex items-center gap-2 transition-all active:scale-95"
            >
              <Lock className="w-4 h-4" />
              {acknowledged ? 'Order Acknowledged & Points Locked!' : 'Acknowledge Order & Lock Points'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit Task 1**

```bash
git add frontend/src/components/StationMasterTerminalModal.jsx
git commit -m "feat: add Station Master Terminal Modal"
```

---

### Task 2: Build Passenger & TTE NTES Public Display Modal (`PassengerNtesModal.jsx`)

**Files:**
- Create: `frontend/src/components/PassengerNtesModal.jsx`

**Interfaces:**
- Consumes: Live `trains` state array, simulation current time.
- Produces: `<PassengerNtesModal isOpen={bool} onClose={fn} trains={array} />`

- [ ] **Step 1: Create `PassengerNtesModal.jsx` component**

```jsx
'use client';
import { useState } from 'react';
import { Monitor, Clock, Train, AlertCircle, CheckCircle, Smartphone, UserCheck } from 'lucide-react';

const STATIONS = [
  { id: 'ALJN', name: 'Aligarh Junction' },
  { id: 'CNB', name: 'Kanpur Central' },
  { id: 'GZB', name: 'Ghaziabad Junction' },
  { id: 'TDL', name: 'Tundla Junction' }
];

export default function PassengerNtesModal({ isOpen, onClose, trains = [] }) {
  const [activeTab, setActiveTab] = useState('LED_BOARD');
  const [selectedStation, setSelectedStation] = useState('ALJN');

  if (!isOpen) return null;

  const getPlatform = (index) => `PF ${(index % 4) + 1}`;
  const getDelayBadge = (delay) => {
    if (!delay || delay <= 0.5) {
      return <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded text-xs font-mono">ON TIME</span>;
    }
    return <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded text-xs font-mono">{delay.toFixed(1)}m LATE</span>;
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-950 border border-cyan-500/30 rounded-2xl w-full max-w-5xl overflow-hidden shadow-2xl">
        {/* Top Header */}
        <div className="bg-slate-900 border-b border-slate-800 p-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-cyan-500/20 text-cyan-400 rounded-lg border border-cyan-500/30">
              <Monitor className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-cyan-300 flex items-center gap-2">
                INDIAN RAILWAYS — NATIONAL TRAIN ENQUIRY SYSTEM (NTES)
              </h2>
              <p className="text-xs text-slate-400 font-mono">Real-Time Passenger Digital Information & TTE Mobile Portal</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex bg-slate-800 p-1 rounded-lg border border-slate-700">
              <button
                onClick={() => setActiveTab('LED_BOARD')}
                className={`px-3 py-1 text-xs font-semibold rounded-md ${activeTab === 'LED_BOARD' ? 'bg-cyan-500 text-black' : 'text-slate-400 hover:text-white'}`}
              >
                Station Board
              </button>
              <button
                onClick={() => setActiveTab('TTE_MOBILE')}
                className={`px-3 py-1 text-xs font-semibold rounded-md ${activeTab === 'TTE_MOBILE' ? 'bg-cyan-500 text-black' : 'text-slate-400 hover:text-white'}`}
              >
                TTE Portal
              </button>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white px-3 py-1.5 text-sm rounded-lg bg-slate-800">Close</button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 max-h-[80vh] overflow-y-auto font-sans">
          {activeTab === 'LED_BOARD' ? (
            <div className="space-y-6">
              {/* Station Filter */}
              <div className="flex justify-between items-center bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-cyan-400 animate-spin" />
                  <span className="text-sm font-semibold text-slate-200">Live Station Enquiry:</span>
                  <select
                    value={selectedStation}
                    onChange={(e) => setSelectedStation(e.target.value)}
                    className="bg-slate-800 text-cyan-300 font-bold text-sm px-3 py-1 rounded-lg border border-slate-700 focus:outline-none"
                  >
                    {STATIONS.map(s => <option key={s.id} value={s.id}>{s.name} ({s.id})</option>)}
                  </select>
                </div>
                <div className="text-xs font-mono text-cyan-400 bg-cyan-950/40 px-3 py-1 rounded-full border border-cyan-800/50">
                  RAIL-OPT AI Connected Live Feed
                </div>
              </div>

              {/* Station LED Display Board */}
              <div className="bg-slate-950 border-2 border-cyan-500/50 rounded-xl p-4 shadow-[0_0_30px_rgba(6,182,212,0.15)] font-mono">
                <div className="text-center border-b border-cyan-500/30 pb-3 mb-4">
                  <h3 className="text-amber-400 font-extrabold text-xl tracking-widest uppercase">
                    WELCOME TO {STATIONS.find(s=>s.id===selectedStation)?.name.toUpperCase()}
                  </h3>
                  <p className="text-cyan-400 text-xs mt-1">LIVE TRAIN ARRIVAL & DEPARTURE DISPLAY BOARD</p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="text-cyan-400 border-b border-cyan-500/30 text-[11px] uppercase">
                        <th className="pb-2">Train No & Name</th>
                        <th className="pb-2">Type</th>
                        <th className="pb-2">Speed</th>
                        <th className="pb-2">Platform</th>
                        <th className="pb-2">Status</th>
                        <th className="pb-2 text-right">Delay</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {trains.map((t, idx) => (
                        <tr key={t.id} className="hover:bg-cyan-950/20 transition-colors text-slate-200">
                          <td className="py-3 font-bold text-cyan-200 flex items-center gap-2">
                            <Train className="w-3.5 h-3.5 text-amber-400" />
                            {t.id} — {t.name}
                          </td>
                          <td className="py-3 text-slate-400">{t.type || 'Express'}</td>
                          <td className="py-3 text-emerald-400 font-semibold">{t.current_speed || t.max_speed || 110} km/h</td>
                          <td className="py-3 font-bold text-amber-300">{getPlatform(idx)}</td>
                          <td className="py-3">
                            {t.held_in_loop ? (
                              <span className="text-amber-400 font-semibold">Diverted to Loop</span>
                            ) : (
                              <span className="text-emerald-400 font-semibold">Approaching</span>
                            )}
                          </td>
                          <td className="py-3 text-right">{getDelayBadge(t.delay_min || 0)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            /* TTE Portal View */
            <div className="space-y-4">
              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex items-center gap-3">
                <Smartphone className="w-6 h-6 text-cyan-400" />
                <div>
                  <h4 className="text-sm font-bold text-slate-200">TTE / Onboard Conductor Mobile Console</h4>
                  <p className="text-xs text-slate-400">Live section advisory for passenger coach assistance</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {trains.slice(0, 4).map(t => (
                  <div key={t.id} className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-cyan-300 text-sm">{t.name}</span>
                      <span className="text-xs text-amber-400 font-mono font-semibold">{t.id}</span>
                    </div>
                    <div className="text-xs text-slate-400 flex justify-between">
                      <span>Coach Composition: 22 Rakes</span>
                      <span>Target PF: {getPlatform(1)}</span>
                    </div>
                    <div className="text-xs text-emerald-400 font-mono">
                      Status: AI Headway Clearance Nominal
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit Task 2**

```bash
git add frontend/src/components/PassengerNtesModal.jsx
git commit -m "feat: add Passenger NTES Display Modal"
```

---

### Task 3: Integrate Modals into Header Navigation (`Header.jsx`)

**Files:**
- Modify: `frontend/src/components/Header.jsx`

**Interfaces:**
- Consumes: Modal state props.
- Produces: Navigation buttons to launch Station Master and Passenger NTES modals.

- [ ] **Step 1: Update `Header.jsx` to render control buttons**

In `frontend/src/components/Header.jsx`, import `StationMasterTerminalModal` and `PassengerNtesModal`, add modal open state hooks, and add 2 trigger buttons in the right header bar.

- [ ] **Step 2: Verify build and test modals**

Launch frontend server (`npm run dev`) and test opening both modals from the main header navigation bar.

- [ ] **Step 3: Commit Task 3**

```bash
git add frontend/src/components/Header.jsx
git commit -m "feat: integrate Station Master & Passenger NTES buttons into Header navigation"
```
