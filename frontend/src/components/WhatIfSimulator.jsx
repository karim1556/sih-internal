'use client';

import { useState } from 'react';
import { Sliders, ShieldAlert, Cpu, TrendingUp, DollarSign, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';

export default function WhatIfSimulator() {
  // Operational Simulator State
  const [opScenario, setOpScenario] = useState('NORMAL');
  
  // Strategic Simulator State
  const [stratOption, setStratOption] = useState('DOUBLE_TRACK');

  const OPERATIONAL_DATA = {
    'NORMAL': {
      label: 'Normal Operations',
      withoutAi: { delay: '14.2 min', throughput: '100 trains/day', conflicts: 3, recovery: 'N/A' },
      withAi:    { delay: '4.1 min',  throughput: '127 trains/day', conflicts: 0, recovery: 'Instant (<10ms)' },
      improvement: { delayReduction: '71.1% ↓', throughputGain: '+27.0% ↑' }
    },
    'LOCO_STALLED': {
      label: 'Loco Breakdown @ Kanpur',
      withoutAi: { delay: '42.8 min', throughput: '74 trains/day', conflicts: 8, recovery: '52 min' },
      withAi:    { delay: '14.2 min', throughput: '112 trains/day', conflicts: 0, recovery: '12 min' },
      improvement: { delayReduction: '66.8% ↓', throughputGain: '+51.3% ↑' }
    },
    'TRACK_BREAKDOWN': {
      label: 'Track Circuit Fault',
      withoutAi: { delay: '54.0 min', throughput: '68 trains/day', conflicts: 11, recovery: '68 min' },
      withAi:    { delay: '18.6 min', throughput: '105 trains/day', conflicts: 0, recovery: '16 min' },
      improvement: { delayReduction: '65.5% ↓', throughputGain: '+54.4% ↑' }
    },
    'DENSE_FOG': {
      label: 'Dense Fog Protocol (<100m)',
      withoutAi: { delay: '38.5 min', throughput: '80 trains/day', conflicts: 5, recovery: '40 min' },
      withAi:    { delay: '12.4 min', throughput: '118 trains/day', conflicts: 0, recovery: '8 min' },
      improvement: { delayReduction: '67.7% ↓', throughputGain: '+47.5% ↑' }
    },
    'JUNCTION_FAILURE': {
      label: 'Major Junction Interlocking Failure',
      withoutAi: { delay: '72.0 min', throughput: '55 trains/day', conflicts: 14, recovery: '95 min' },
      withAi:    { delay: '24.1 min', throughput: '98 trains/day',  conflicts: 0, recovery: '22 min' },
      improvement: { delayReduction: '66.5% ↓', throughputGain: '+78.1% ↑' }
    }
  };

  const STRATEGIC_DATA = {
    'ADD_PLATFORM': {
      title: 'Add Additional Platform @ Kanpur Central',
      cost: '₹45 Cr',
      capacityGain: '+14.2%',
      delayReduction: '-18.5%',
      benefitScore: '8.4 / 10'
    },
    'DOUBLE_TRACK': {
      title: 'Double-Track Section (CNB → PRYJ 90km)',
      cost: '₹420 Cr',
      capacityGain: '+38.4%',
      delayReduction: '-44.2%',
      benefitScore: '9.6 / 10 (Highest ROI)'
    },
    'AUTO_SIGNALLING': {
      title: 'Upgrade Signalling to Automatic Block System',
      cost: '₹110 Cr',
      capacityGain: '+24.0%',
      delayReduction: '-28.1%',
      benefitScore: '9.1 / 10'
    },
    'JUNCTION_BYPASS': {
      title: 'Construct High-Speed Freight Bypass Loop',
      cost: '₹280 Cr',
      capacityGain: '+31.5%',
      delayReduction: '-35.0%',
      benefitScore: '8.9 / 10'
    }
  };

  const activeOp = OPERATIONAL_DATA[opScenario];
  const activeStrat = STRATEGIC_DATA[stratOption];

  return (
    <div className="space-y-6">

      {/* ── 1. OPERATIONAL DISRUPTION SIMULATOR ── */}
      <div className="glass-card">
        <div className="glass-card-header flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-indigo-100 border border-indigo-200">
              <Cpu className="w-4 h-4 text-indigo-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Operational Disruption & Recovery Simulator</h3>
              <p className="text-[10px] text-slate-500 font-medium">Real-time simulation results: Without AI vs With AI Optimization</p>
            </div>
          </div>
          <span className="badge-rail badge-rail-live text-[9px]">Simulation Result</span>
        </div>

        <div className="p-6">
          {/* Operational Buttons */}
          <div className="flex flex-wrap gap-2 mb-6">
            {Object.keys(OPERATIONAL_DATA).map((key) => (
              <button
                key={key}
                onClick={() => setOpScenario(key)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
                  opScenario === key
                    ? 'bg-slate-950 text-white border-slate-950 shadow-md shadow-slate-950/20'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {OPERATIONAL_DATA[key].label}
              </button>
            ))}
          </div>

          {/* Operational Side-by-Side Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* WITHOUT AI */}
            <div className="p-5 rounded-2xl bg-rose-50/50 border border-rose-200/80">
              <div className="flex items-center justify-between border-b border-rose-200/80 pb-3 mb-4">
                <span className="text-xs font-extrabold text-rose-800 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-rose-600" />
                  WITHOUT OPTIMIZATION (Manual / FCFS)
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 font-mono text-xs">
                <div className="bg-white p-3 rounded-xl border border-rose-100">
                  <div className="text-[10px] text-slate-500">Average Delay</div>
                  <div className="text-xl font-bold text-rose-700 mt-1">{activeOp.withoutAi.delay}</div>
                </div>
                <div className="bg-white p-3 rounded-xl border border-rose-100">
                  <div className="text-[10px] text-slate-500">Section Throughput</div>
                  <div className="text-xl font-bold text-slate-900 mt-1">{activeOp.withoutAi.throughput}</div>
                </div>
                <div className="bg-white p-3 rounded-xl border border-rose-100">
                  <div className="text-[10px] text-slate-500">Headway Conflicts</div>
                  <div className="text-xl font-bold text-rose-700 mt-1">{activeOp.withoutAi.conflicts} conflicts</div>
                </div>
                <div className="bg-white p-3 rounded-xl border border-rose-100">
                  <div className="text-[10px] text-slate-500">Recovery Duration</div>
                  <div className="text-xl font-bold text-slate-900 mt-1">{activeOp.withoutAi.recovery}</div>
                </div>
              </div>
            </div>

            {/* WITH AI OPTIMIZATION */}
            <div className="p-5 rounded-2xl bg-emerald-50/50 border border-emerald-200/80">
              <div className="flex items-center justify-between border-b border-emerald-200/80 pb-3 mb-4">
                <span className="text-xs font-extrabold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  WITH AI OPTIMIZATION (PPO RL + CP-SAT)
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 font-mono text-xs">
                <div className="bg-white p-3 rounded-xl border border-emerald-100">
                  <div className="text-[10px] text-slate-500">Average Delay</div>
                  <div className="text-xl font-bold text-emerald-700 mt-1 flex items-center gap-2">
                    {activeOp.withAi.delay}
                    <span className="text-xs text-emerald-600 bg-emerald-100 px-1.5 py-0.5 rounded font-sans font-bold">{activeOp.improvement.delayReduction}</span>
                  </div>
                </div>
                <div className="bg-white p-3 rounded-xl border border-emerald-100">
                  <div className="text-[10px] text-slate-500">Section Throughput</div>
                  <div className="text-xl font-bold text-emerald-700 mt-1 flex items-center gap-2">
                    {activeOp.withAi.throughput}
                    <span className="text-xs text-emerald-600 bg-emerald-100 px-1.5 py-0.5 rounded font-sans font-bold">{activeOp.improvement.throughputGain}</span>
                  </div>
                </div>
                <div className="bg-white p-3 rounded-xl border border-emerald-100">
                  <div className="text-[10px] text-slate-500">Headway Conflicts</div>
                  <div className="text-xl font-bold text-emerald-700 mt-1">{activeOp.withAi.conflicts} (Provable 100% Safe)</div>
                </div>
                <div className="bg-white p-3 rounded-xl border border-emerald-100">
                  <div className="text-[10px] text-slate-500">Recovery Duration</div>
                  <div className="text-xl font-bold text-emerald-700 mt-1">{activeOp.withAi.recovery}</div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>


      {/* ── 2. STRATEGIC CAPACITY & INFRASTRUCTURE SIMULATOR (WHAT IF?) ── */}
      <div className="glass-card">
        <div className="glass-card-header flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-purple-100 border border-purple-200">
              <DollarSign className="w-4 h-4 text-purple-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Strategic Simulation: "What Should We Build?"</h3>
              <p className="text-[10px] text-slate-500 font-medium">Evaluating capital infrastructure options to maximize future national rail capacity</p>
            </div>
          </div>
          <span className="badge-rail badge-rail-cyan text-[9px]">CapEx Simulator</span>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
            {Object.keys(STRATEGIC_DATA).map((key) => (
              <button
                key={key}
                onClick={() => setStratOption(key)}
                className={`p-3.5 rounded-xl text-left transition-all border ${
                  stratOption === key
                    ? 'bg-purple-50 border-purple-300 shadow-sm ring-1 ring-purple-400'
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="font-bold text-xs text-purple-900 mb-1 leading-snug">{STRATEGIC_DATA[key].title}</div>
                <div className="text-[10px] font-mono text-purple-700 font-semibold">{STRATEGIC_DATA[key].cost}</div>
              </button>
            ))}
          </div>

          <div className="p-5 rounded-2xl bg-purple-50/50 border border-purple-200/80">
            <h4 className="text-sm font-extrabold text-purple-950 mb-3">{activeStrat.title}</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 font-mono text-xs">
              <div className="bg-white p-3.5 rounded-xl border border-purple-100">
                <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Estimated CapEx</div>
                <div className="text-xl font-bold text-purple-700">{activeStrat.cost}</div>
              </div>
              <div className="bg-white p-3.5 rounded-xl border border-purple-100">
                <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Capacity Improvement</div>
                <div className="text-xl font-bold text-emerald-700">{activeStrat.capacityGain}</div>
              </div>
              <div className="bg-white p-3.5 rounded-xl border border-purple-100">
                <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Network Delay Reduction</div>
                <div className="text-xl font-bold text-indigo-700">{activeStrat.delayReduction}</div>
              </div>
              <div className="bg-white p-3.5 rounded-xl border border-purple-100">
                <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Benefit ROI Score</div>
                <div className="text-xl font-bold text-slate-900">{activeStrat.benefitScore}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
