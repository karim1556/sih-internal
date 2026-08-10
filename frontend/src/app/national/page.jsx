'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Navbar from '../../components/Navbar';
import NationalGridMap from '../../components/NationalGridMap';
import WhatIfSimulator from '../../components/WhatIfSimulator';
import Link from 'next/link';
import { Network, Zap, Train, Layers, Play, Pause, RefreshCw, FastForward, ShieldCheck, CheckCircle2, AlertTriangle, Truck } from 'lucide-react';
import {
  fetchNationalState,
  startNationalSim,
  pauseNationalSim,
  resetNationalSim,
  stepNationalSim,
  injectNationalDisruption,
  applyNationalRecoveryPlan
} from '../../services/api';

const SCALABILITY_STAGES = [
  {
    step: "01",
    title: "SECTION CONTROL",
    badge: "CORE — ORIGINAL PS",
    badgeCls: "bg-emerald-100 text-emerald-800 border-emerald-200",
    desc: "Train precedence · Crossings · Siding holds · Station platform allocation",
    link: "/dashboard",
    linkText: "View Built Section Control →"
  },
  {
    step: "02",
    title: "CORRIDOR COORDINATION",
    badge: "NETWORK EXTENSION",
    badgeCls: "bg-indigo-100 text-indigo-800 border-indigo-200",
    desc: "Coordinate traffic decisions seamlessly across connected rail sections"
  },
  {
    step: "03",
    title: "NETWORK DIGITAL TWIN",
    badge: "NETWORK EXTENSION",
    badgeCls: "bg-indigo-100 text-indigo-800 border-indigo-200",
    desc: "Visualize real-time decision propagation across interconnected routes",
    anchor: "#network-twin"
  },
  {
    step: "04",
    title: "PREDICTIVE CONTROL",
    badge: "NETWORK EXTENSION",
    badgeCls: "bg-indigo-100 text-indigo-800 border-indigo-200",
    desc: "Predict spatial-temporal conflicts 20–60 minutes before they occur",
    anchor: "#operational-sim"
  },
  {
    step: "05",
    title: "STRATEGIC SIMULATION",
    badge: "ADVANCED EXTENSION",
    badgeCls: "bg-purple-100 text-purple-800 border-purple-200",
    desc: "Quantify capacity impact of adding platforms, double-tracking, or bypasses",
    anchor: "#strategic-sim"
  }
];

export default function NationalDashboard() {
  const [state, setState] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [candidatePlans, setCandidatePlans] = useState([]);
  const [selectedSection, setSelectedSection] = useState(null);
  const pollRef = useRef(null);

  const loadState = useCallback(async () => {
    try {
      const s = await fetchNationalState();
      setState(s);
    } catch (e) {
      console.error("Failed to fetch national state", e);
    }
  }, []);

  useEffect(() => {
    loadState();
    pollRef.current = setInterval(loadState, 2000);
    return () => clearInterval(pollRef.current);
  }, [loadState]);

  // Auto-play clock handler
  useEffect(() => {
    let timer = null;
    if (isPlaying) {
      timer = setInterval(async () => {
        try {
          const s = await stepNationalSim(1);
          setState(s);
        } catch (e) {
          console.error(e);
        }
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isPlaying]);

  const handlePlayPause = async () => {
    if (isPlaying) {
      await pauseNationalSim();
      setIsPlaying(false);
    } else {
      await startNationalSim();
      setIsPlaying(true);
    }
  };

  const handleReset = async () => {
    setIsPlaying(false);
    const s = await resetNationalSim();
    setState(s.state || s);
    setCandidatePlans([]);
  };

  const handleStep = async () => {
    const s = await stepNationalSim(1);
    setState(s);
  };

  const handleDisrupt = async (type) => {
    const res = await injectNationalDisruption(type);
    if (res && res.state) setState(res.state);
    if (res && res.plans) setCandidatePlans(res.plans);
  };

  const handleApplyPlan = async (planId) => {
    const res = await applyNationalRecoveryPlan(planId);
    if (res && res.state) setState(res.state);
    setCandidatePlans([]);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-950">
      <Navbar />

      {/* Page Header Banner & Simulation Controls */}
      <div className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-14 z-40">
        <div className="max-w-[1600px] mx-auto px-6 py-4 flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 animate-pulse" />
              <span className="text-xs font-mono font-bold tracking-wider text-indigo-700 uppercase">Scalability Framework</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              From Section Control → Network Intelligence
            </h1>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Extending the original section-level traffic optimization engine across interconnected railway sections, future disruptions, and network-wide capacity.
            </p>
          </div>

          {/* REAL SIMULATION CONTROLS */}
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
              Clock: +{state ? Math.round(state.simulation_time_min) : 0} min
            </span>

            <button
              onClick={handlePlayPause}
              className={`btn-rail text-xs gap-1.5 px-3.5 py-2 ${
                isPlaying ? 'bg-amber-500 text-white border-amber-600' : 'btn-rail-secondary'
              }`}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 text-emerald-600" />}
              {isPlaying ? 'Pause Sim' : 'Start Sim'}
            </button>

            <button
              onClick={handleStep}
              className="btn-rail btn-rail-secondary text-xs gap-1.5 px-3 py-2"
              title="Advance simulation by 1 tick (+1 min)"
            >
              <FastForward className="w-3.5 h-3.5 text-indigo-600" /> +1 min
            </button>

            <button onClick={handleReset} className="btn-rail btn-rail-secondary text-xs gap-1.5 px-3 py-2">
              <RefreshCw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto px-6 py-6 space-y-8">

        {/* ── CANDIDATE AI RECOVERY PLANS PANEL ── */}
        {candidatePlans.length > 0 && (
          <div className="glass-card p-6 border-2 border-indigo-400 bg-indigo-50/50">
            <div className="flex items-center justify-between border-b border-indigo-200 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-indigo-600" />
                <h3 className="text-sm font-bold text-indigo-950">AI Recovery Strategies Generated (PPO + CP-SAT Validated)</h3>
              </div>
              <span className="text-xs font-mono font-bold text-indigo-700 bg-indigo-100 px-2.5 py-0.5 rounded">
                {candidatePlans.length} Candidate Strategies
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {candidatePlans.map((plan) => (
                <div key={plan.plan_id} className={`p-4 rounded-xl border bg-white flex flex-col justify-between ${plan.recommended ? 'border-emerald-400 shadow-md ring-2 ring-emerald-500/20' : 'border-slate-200'}`}>
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-bold text-xs text-slate-900">{plan.name}</span>
                      {plan.recommended && (
                        <span className="text-[9px] font-bold font-mono px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded">
                          RECOMMENDED (BEST ROI)
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mb-3">{plan.description}</p>
                    <p className="text-[11px] font-mono text-slate-500 bg-slate-50 p-2 rounded border border-slate-100 mb-4">{plan.reasoning}</p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    <button
                      onClick={() => handleApplyPlan(plan.plan_id)}
                      className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg transition-colors flex-1"
                    >
                      [APPLY PLAN]
                    </button>
                    <button
                      onClick={() => setCandidatePlans([])}
                      className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg transition-colors"
                    >
                      [REJECT]
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── NATURAL SCALING PROGRESSION STAGES ── */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600" />
              Scalability & Intelligence Progression
            </h3>
            <span className="text-xs text-slate-500 font-mono">Deriving network intelligence from original PS</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {SCALABILITY_STAGES.map((stg) => (
              <div
                key={stg.step}
                className="p-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono font-black text-indigo-600">{stg.step}</span>
                    <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border ${stg.badgeCls}`}>
                      {stg.badge}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-slate-900 mb-1">{stg.title}</h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed mb-3">{stg.desc}</p>
                </div>

                {stg.link ? (
                  <Link href={stg.link} className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1">
                    {stg.linkText}
                  </Link>
                ) : (
                  <span className="text-[10px] font-mono text-slate-400">Natural Extension ↓</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* ── LEVEL 3: NETWORK DIGITAL TWIN (THE HERO) ── */}
        <div id="network-twin">
          <NationalGridMap state={state} onSelectSection={setSelectedSection} />
        </div>

        {/* ── OPERATIONAL & STRATEGIC SIMULATORS ── */}
        <div id="operational-sim">
          <WhatIfSimulator state={state} onInjectDisruption={handleDisrupt} onApplyPlan={handleApplyPlan} />
        </div>

        {/* ── FUTURE EXPANSION FOOTER CARD ── */}
        <div className="glass-card p-5 border border-slate-200/90 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-200 flex items-center justify-center text-slate-700 shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-900">🌐 Future Expansion: Multimodal Logistics</span>
                <span className="text-[9px] font-mono bg-slate-200 text-slate-700 px-2 py-0.5 rounded">LONG-TERM ROADMAP</span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                The underlying mathematical core can eventually extend beyond rail to unify Port-to-Plant logistics (Rail + Road + Ports + Warehouses).
              </p>
            </div>
          </div>
          <span className="text-xs font-mono text-slate-400 whitespace-nowrap">Conceptual Footnote</span>
        </div>

      </div>
    </div>
  );
}
