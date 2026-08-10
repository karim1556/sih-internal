'use client';

import Navbar from '../../components/Navbar';
import NationalGridMap from '../../components/NationalGridMap';
import WhatIfSimulator from '../../components/WhatIfSimulator';
import Link from 'next/link';
import { Network, Zap, Train, ArrowRight, Layers, Sliders, Truck, ShieldCheck } from 'lucide-react';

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
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-950">
      <Navbar />

      {/* Page Header Banner */}
      <div className="border-b border-slate-200 bg-white/80 backdrop-blur-md">
        <div className="max-w-[1600px] mx-auto px-6 py-6 flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 animate-pulse" />
              <span className="text-xs font-mono font-bold tracking-wider text-indigo-700 uppercase">Scalability Framework</span>
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
              From Section Control → Network Intelligence
            </h1>
            <p className="text-xs text-slate-500 font-medium mt-1">
              Extending the original section-level traffic optimization engine across interconnected railway sections, future disruptions, and network-wide capacity.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="btn-rail btn-rail-primary text-xs gap-1.5 px-4 py-2.5">
              <Train className="w-4 h-4" /> Open Built Section Controller (Level 1)
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto px-6 py-6 space-y-8">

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
          <NationalGridMap />
        </div>

        {/* ── OPERATIONAL & STRATEGIC SIMULATORS ── */}
        <div id="operational-sim">
          <WhatIfSimulator />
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
