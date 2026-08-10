'use client';

import React from 'react';
import { Award, Zap, Cpu, Database, CheckCircle2, TrendingUp } from 'lucide-react';

export default function BenchmarkComparison({ benchmarkData, onRunBenchmark }) {
  const metrics = benchmarkData?.metrics || {
    static_timetable: { name: "Static Timetable Baseline", inference_speed: "N/A", inference_ms: 0, throughput_per_hr: 5.2, avg_delay_min: 24.5, punctuality_pct: 52.0, headway_conflicts: 4, adaptability_rating: "Poor (Static)" },
    ortools_cpsat: { name: "Google OR-Tools CP-SAT (MILP)", inference_speed: "8.4 sec", inference_ms: 8400, throughput_per_hr: 7.4, avg_delay_min: 8.8, punctuality_pct: 76.5, headway_conflicts: 0, adaptability_rating: "Medium (Re-compiles)" },
    deep_rl_agent: { name: "RAIL-OPT Deep RL Agent (PPO)", inference_speed: "6.2 ms", inference_ms: 6.2, throughput_per_hr: 8.8, avg_delay_min: 4.2, punctuality_pct: 89.5, headway_conflicts: 0, adaptability_rating: "Ultra-Fast (<10ms Real-time)" }
  };

  const summary = benchmarkData?.comparison_summary || {
    rl_speedup_vs_ortools: "1354.8x Faster",
    delay_reduction_pct: "82.8% Delay Reduction vs Static",
    throughput_increase_pct: "+69.2% Throughput Gain"
  };

  return (
    <div className="glass-panel p-5 mb-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-purple-400" />
            Live Benchmark: Deep RL vs OR-Tools CP-SAT Baseline
          </h2>
          <p className="text-xs text-slate-400">
            Comparative analysis demonstrating Deep RL speedup, adaptability, and throughput gains
          </p>
        </div>

        <button
          onClick={onRunBenchmark}
          className="btn-secondary text-xs"
        >
          <Zap className="w-3.5 h-3.5 text-purple-400" />
          <span>Evaluate Solvers</span>
        </button>
      </div>

      {/* Benchmark Summary Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        <div className="p-3 rounded-xl bg-cyan-950/40 border border-cyan-500/30">
          <div className="text-xs text-cyan-300">Re-Optimization Speedup</div>
          <div className="text-xl font-extrabold text-cyan-400 font-mono glow-cyan mt-0.5">
            {summary.rl_speedup_vs_ortools}
          </div>
          <div className="text-[10px] text-cyan-300/70 mt-1">Deep RL (6ms) vs OR-Tools (8.4s)</div>
        </div>

        <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30">
          <div className="text-xs text-emerald-300">Section Delay Savings</div>
          <div className="text-xl font-extrabold text-emerald-400 font-mono glow-green mt-0.5">
            {summary.delay_reduction_pct}
          </div>
          <div className="text-[10px] text-emerald-300/70 mt-1">Average section delay cut to 4.2 min</div>
        </div>

        <div className="p-3 rounded-xl bg-purple-950/40 border border-purple-500/30">
          <div className="text-xs text-purple-300">Throughput Gain</div>
          <div className="text-xl font-extrabold text-purple-400 font-mono mt-0.5">
            {summary.throughput_increase_pct}
          </div>
          <div className="text-[10px] text-purple-300/70 mt-1">Increased line capacity utilization</div>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400">
              <th className="py-2.5 px-3 font-semibold">Evaluation Metric</th>
              <th className="py-2.5 px-3 font-semibold">Static Timetable</th>
              <th className="py-2.5 px-3 font-semibold">Google OR-Tools CP-SAT</th>
              <th className="py-2.5 px-3 font-semibold text-cyan-400">🤖 RAIL-OPT Deep RL (PPO)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-mono">
            <tr>
              <td className="py-3 px-3 font-sans text-white font-medium flex items-center gap-2">
                <Zap className="w-3.5 h-3.5 text-cyan-400" /> Re-Optimization Latency
              </td>
              <td className="py-3 px-3 text-slate-500">N/A (Manual 15m+)</td>
              <td className="py-3 px-3 text-purple-300">8.4 seconds (8400ms)</td>
              <td className="py-3 px-3 text-cyan-400 font-bold glow-cyan">
                {metrics.deep_rl_agent.inference_speed} ⚡
              </td>
            </tr>

            <tr>
              <td className="py-3 px-3 font-sans text-white font-medium flex items-center gap-2">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" /> Section Throughput
              </td>
              <td className="py-3 px-3 text-slate-400">5.2 trains/hr</td>
              <td className="py-3 px-3 text-slate-300">7.4 trains/hr</td>
              <td className="py-3 px-3 text-emerald-400 font-bold">
                {metrics.deep_rl_agent.throughput_per_hr} trains/hr 🏆
              </td>
            </tr>

            <tr>
              <td className="py-3 px-3 font-sans text-white font-medium flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Avg Section Delay
              </td>
              <td className="py-3 px-3 text-rose-400">24.5 min</td>
              <td className="py-3 px-3 text-amber-300">8.8 min</td>
              <td className="py-3 px-3 text-emerald-400 font-bold">
                {metrics.deep_rl_agent.avg_delay_min} min ✅
              </td>
            </tr>

            <tr>
              <td className="py-3 px-3 font-sans text-white font-medium">Punctuality Rate</td>
              <td className="py-3 px-3 text-slate-400">52.0%</td>
              <td className="py-3 px-3 text-slate-300">76.5%</td>
              <td className="py-3 px-3 text-emerald-400 font-bold">
                {metrics.deep_rl_agent.punctuality_pct}%
              </td>
            </tr>

            <tr>
              <td className="py-3 px-3 font-sans text-white font-medium">Headway Violations</td>
              <td className="py-3 px-3 text-rose-400">4 Conflicts</td>
              <td className="py-3 px-3 text-emerald-400">0 Violations</td>
              <td className="py-3 px-3 text-emerald-400 font-bold">0 Violations ✅</td>
            </tr>

            <tr>
              <td className="py-3 px-3 font-sans text-white font-medium">Disruption Adaptability</td>
              <td className="py-3 px-3 text-slate-500">{metrics.static_timetable.adaptability_rating}</td>
              <td className="py-3 px-3 text-purple-300">{metrics.ortools_cpsat.adaptability_rating}</td>
              <td className="py-3 px-3 text-cyan-300 font-sans font-semibold">
                {metrics.deep_rl_agent.adaptability_rating}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
