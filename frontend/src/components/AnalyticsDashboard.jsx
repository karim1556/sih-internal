'use client';

import React from 'react';
import { BarChart3, TrendingUp, PieChart, Activity } from 'lucide-react';

export default function AnalyticsDashboard({ state }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      {/* 1. Throughput Trend Chart */}
      <div className="glass-panel p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              Hourly Throughput Trend (Trains Processed / Hr)
            </h3>
            <p className="text-xs text-slate-400">Comparing Static Timetable vs OR-Tools vs RAIL-OPT Deep RL</p>
          </div>
        </div>

        {/* SVG Bar Chart */}
        <div className="h-44 w-full pt-2">
          <svg className="w-full h-full" viewBox="0 0 400 140">
            {/* Grid */}
            <line x1="40" y1="20" x2="380" y2="20" stroke="#1e293b" strokeDasharray="3 3" />
            <line x1="40" y1="60" x2="380" y2="60" stroke="#1e293b" strokeDasharray="3 3" />
            <line x1="40" y1="100" x2="380" y2="100" stroke="#1e293b" />

            {/* Labels */}
            <text x="30" y="24" fill="#64748b" fontSize="9" textAnchor="end">10</text>
            <text x="30" y="64" fill="#64748b" fontSize="9" textAnchor="end">6</text>
            <text x="30" y="104" fill="#64748b" fontSize="9" textAnchor="end">2</text>

            {/* Bars Group 1: Hour 1 */}
            <rect x="70" y="55" width="18" height="45" fill="#f43f5e" opacity="0.5" rx="3" />
            <rect x="92" y="40" width="18" height="60" fill="#a855f7" opacity="0.7" rx="3" />
            <rect x="114" y="25" width="18" height="75" fill="#00f2fe" rx="3" />
            <text x="101" y="118" fill="#94a3b8" fontSize="9" textAnchor="middle">Hour 1</text>

            {/* Bars Group 2: Hour 2 */}
            <rect x="180" y="60" width="18" height="40" fill="#f43f5e" opacity="0.5" rx="3" />
            <rect x="202" y="38" width="18" height="62" fill="#a855f7" opacity="0.7" rx="3" />
            <rect x="224" y="20" width="18" height="80" fill="#00f2fe" rx="3" />
            <text x="211" y="118" fill="#94a3b8" fontSize="9" textAnchor="middle">Hour 2</text>

            {/* Bars Group 3: Peak Hour 3 */}
            <rect x="290" y="50" width="18" height="50" fill="#f43f5e" opacity="0.5" rx="3" />
            <rect x="312" y="32" width="18" height="68" fill="#a855f7" opacity="0.7" rx="3" />
            <rect x="334" y="15" width="18" height="85" fill="#00f2fe" rx="3" />
            <text x="321" y="118" fill="#94a3b8" fontSize="9" textAnchor="middle">Peak Hour 3</text>
          </svg>
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-4 text-xs mt-2 pt-2 border-t border-slate-800">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="w-3 h-3 rounded bg-rose-500/50"></span> Static Timetable (5.2)
          </span>
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="w-3 h-3 rounded bg-purple-500/70"></span> OR-Tools CP-SAT (7.4)
          </span>
          <span className="flex items-center gap-1.5 text-cyan-300 font-bold">
            <span className="w-3 h-3 rounded bg-cyan-400"></span> 🤖 Deep RL Agent (8.8)
          </span>
        </div>
      </div>

      {/* 2. Station Bottleneck & Delay Heatmap */}
      <div className="glass-panel p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-400" />
              Station Bottleneck & Average Delay Heatmap
            </h3>
            <p className="text-xs text-slate-400">Average dwell & junction crossing delay by station</p>
          </div>
        </div>

        <div className="space-y-3 pt-1">
          {[
            { code: "GZB", name: "Ghaziabad Jn", delay: "0.8m", util: 82, color: "bg-emerald-500" },
            { code: "ALJN", name: "Aligarh Jn", delay: "2.4m", util: 89, color: "bg-emerald-500" },
            { code: "TDL", name: "Tundla Jn (Major Junction)", delay: "5.1m", util: 94, color: "bg-amber-500" },
            { code: "FZD", name: "Firozabad", delay: "1.2m", util: 68, color: "bg-emerald-500" },
            { code: "CNB", name: "Kanpur Central", delay: "1.5m", util: 88, color: "bg-emerald-500" }
          ].map((st) => (
            <div key={st.code} className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 text-xs">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-white">{st.name} ({st.code})</span>
                <span className="font-mono text-slate-300">Avg Delay: <strong className="text-cyan-400">{st.delay}</strong></span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className={`h-full ${st.color}`} style={{ width: `${st.util}%` }}></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
