'use client';

import { useState, useEffect } from 'react';
import { Sliders, ShieldAlert, Cpu, TrendingUp, DollarSign, CheckCircle2, AlertTriangle } from 'lucide-react';
import { runNationalWhatIf } from '../services/api';

export default function WhatIfSimulator({ state, onInjectDisruption, onApplyPlan }) {
  const [activeDisruption, setActiveDisruption] = useState(null);
  const [whatIfOption, setWhatIfOption] = useState('DOUBLE_TRACK_CNB_PRYJ');
  const [whatIfResult, setWhatIfResult] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const metrics = state?.metrics || {
    avg_delay_min: 4.2,
    max_delay_min: 12.0,
    throughput_hr: 8.5,
    completed_trains: 2,
    running_trains: 6,
    conflicts_count: 0
  };

  const conflicts = state?.conflicts || [];
  const recoveryPlan = state?.active_recovery_plan;

  // Run Strategic What-If calculation whenever option changes
  useEffect(() => {
    let sections = [];
    if (whatIfOption === 'DOUBLE_TRACK_CNB_PRYJ') sections = ['CNB-PRYJ'];
    else if (whatIfOption === 'DOUBLE_TRACK_GZB_CNB') sections = ['GZB-CNB'];
    else if (whatIfOption === 'DOUBLE_TRACK_ALL') sections = ['CNB-PRYJ', 'CNB-LKO', 'LKO-BSB'];

    setIsCalculating(true);
    runNationalWhatIf(sections)
      .then(res => {
        setWhatIfResult(res);
        setIsCalculating(false);
      })
      .catch(err => {
        console.error("What-if calc failed:", err);
        setIsCalculating(false);
      });
  }, [whatIfOption]);

  const handleDisrupt = (type) => {
    setActiveDisruption(type);
    if (onInjectDisruption) onInjectDisruption(type);
  };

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
              <p className="text-[10px] text-slate-500 font-medium">Trigger real simulation events — state machine updates train physics & section blockages dynamically</p>
            </div>
          </div>
          <span className="badge-rail badge-rail-live text-[9px]">Calculated Simulation State</span>
        </div>

        <div className="p-6">
          {/* Real Disruption Injection Controls */}
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className="text-xs font-mono font-bold text-slate-500 mr-2">INJECT EVENT:</span>
            {[
              { id: 'LOCO_BREAKDOWN', label: 'Loco Breakdown @ Kanpur' },
              { id: 'SIGNAL_FAILURE', label: 'Signal Failure' },
              { id: 'TRACK_BLOCK',    label: 'Track Blockage' },
              { id: 'HEAVY_FOG',      label: 'Heavy Fog Protocol' },
              { id: 'JUNCTION_FAILURE', label: 'Junction Failure' }
            ].map(item => (
              <button
                key={item.id}
                onClick={() => handleDisrupt(item.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
                  activeDisruption === item.id
                    ? 'bg-rose-600 text-white border-rose-700 shadow-md shadow-rose-600/20'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Dynamic Live Simulation Metrics Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 font-mono text-xs mb-6">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-1">Average Delay</div>
              <div className={`text-2xl font-extrabold ${metrics.avg_delay_min > 10 ? 'text-rose-600' : 'text-indigo-600'}`}>
                {metrics.avg_delay_min} min
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-1">Section Throughput</div>
              <div className="text-2xl font-extrabold text-emerald-600">
                {metrics.throughput_hr} trains/hr
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-1">Active Conflicts</div>
              <div className={`text-2xl font-extrabold ${conflicts.length > 0 ? 'text-amber-600' : 'text-slate-800'}`}>
                {conflicts.length} conflicts
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-1">Completed Fleet</div>
              <div className="text-2xl font-extrabold text-slate-900">
                {metrics.completed_trains} trains
              </div>
            </div>
          </div>

          {/* Active AI Recovery Plan Display */}
          {recoveryPlan && (
            <div className="p-4 rounded-xl bg-indigo-50/90 border border-indigo-200 text-indigo-950 flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <div className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Active AI Recovery Strategy ({recoveryPlan.plan_id}):
                </div>
                <div className="font-bold text-sm text-slate-900 mt-0.5">{recoveryPlan.name}</div>
                <div className="text-xs text-slate-600 mt-1">{recoveryPlan.reasoning}</div>
              </div>
              <button 
                onClick={() => onApplyPlan && onApplyPlan(recoveryPlan.plan_id)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition-all shrink-0"
              >
                Re-apply Recovery Strategy
              </button>
            </div>
          )}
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
              <p className="text-[10px] text-slate-500 font-medium">Modifies network graph infrastructure server-side and reruns baseline vs optimized policies</p>
            </div>
          </div>
          <span className="badge-rail badge-rail-cyan text-[9px]">CapEx Simulator</span>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
            {[
              { id: 'DOUBLE_TRACK_CNB_PRYJ', title: 'Double-Track CNB → PRYJ (90km)', cost: '₹420 Cr' },
              { id: 'DOUBLE_TRACK_GZB_CNB', title: 'Double-Track GZB → CNB (90km)', cost: '₹380 Cr' },
              { id: 'DOUBLE_TRACK_ALL',      title: 'Double-Track Full Corridor Net', cost: '₹950 Cr' },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => setWhatIfOption(opt.id)}
                className={`p-3.5 rounded-xl text-left transition-all border ${
                  whatIfOption === opt.id
                    ? 'bg-purple-50 border-purple-300 shadow-sm ring-1 ring-purple-400'
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="font-bold text-xs text-purple-900 mb-1 leading-snug">{opt.title}</div>
                <div className="text-[10px] font-mono text-purple-700 font-semibold">{opt.cost}</div>
              </button>
            ))}
          </div>

          {isCalculating ? (
            <div className="p-8 text-center text-slate-500 font-mono text-xs">
              Rerunning Network Simulation Engine under modified infrastructure...
            </div>
          ) : (
            whatIfResult && (
              <div className="p-5 rounded-2xl bg-purple-50/50 border border-purple-200/80">
                <h4 className="text-xs font-bold font-mono text-purple-900 mb-3 uppercase tracking-wider">
                  Simulation-Calculated Metrics (Baseline vs Modified Network):
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 font-mono text-xs">
                  <div className="bg-white p-3.5 rounded-xl border border-purple-100">
                    <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Delay Reduction</div>
                    <div className="text-2xl font-bold text-indigo-700">
                      {whatIfResult.calculated_comparison?.delay_reduction_pct}% ↓
                    </div>
                  </div>
                  <div className="bg-white p-3.5 rounded-xl border border-purple-100">
                    <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Throughput Increase</div>
                    <div className="text-2xl font-bold text-emerald-700">
                      +{whatIfResult.calculated_comparison?.throughput_increase_pct}% ↑
                    </div>
                  </div>
                  <div className="bg-white p-3.5 rounded-xl border border-purple-100">
                    <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Conflicts Resolved</div>
                    <div className="text-2xl font-bold text-purple-700">
                      {whatIfResult.calculated_comparison?.conflicts_resolved} conflicts
                    </div>
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      </div>

    </div>
  );
}
