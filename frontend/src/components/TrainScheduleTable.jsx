'use client';

import React, { useState } from 'react';
import { Train, Pause, Play, ShieldAlert, ArrowUpDown } from 'lucide-react';

export default function TrainScheduleTable({ trains, onOverride }) {
  const [filterType, setFilterType] = useState('ALL');

  const filteredTrains = trains.filter(t => {
    if (filterType === 'ALL') return true;
    if (filterType === 'EXPRESS') return t.type === 'Vande Bharat' || t.type === 'Rajdhani' || t.type === 'Superfast';
    if (filterType === 'GOODS') return t.type === 'Goods';
    if (filterType === 'HELD') return t.held_in_loop;
    return true;
  });

  return (
    <div className="glass-panel p-5 mb-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Train className="w-4 h-4 text-cyan-400" />
            Timetable & Priority Precedence Matrix
          </h2>
          <p className="text-xs text-slate-400">
            Active section train list with priority weights, real-time telemetry, and controller override controls
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center gap-1 bg-slate-900/80 p-1 rounded-lg border border-slate-800 text-xs">
          {['ALL', 'EXPRESS', 'GOODS', 'HELD'].map((f) => (
            <button
              key={f}
              onClick={() => setFilterType(f)}
              className={`px-3 py-1 rounded-md font-medium transition ${
                filterType === f ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'text-slate-400 hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400">
              <th className="py-2.5 px-3 font-semibold">Train No & Name</th>
              <th className="py-2.5 px-3 font-semibold">Type</th>
              <th className="py-2.5 px-3 font-semibold">Priority</th>
              <th className="py-2.5 px-3 font-semibold">Position (Km)</th>
              <th className="py-2.5 px-3 font-semibold">Speed (km/h)</th>
              <th className="py-2.5 px-3 font-semibold">Status</th>
              <th className="py-2.5 px-3 font-semibold">Delay</th>
              <th className="py-2.5 px-3 font-semibold text-right">Controller Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-mono">
            {filteredTrains.map((t) => {
              const delayClass = t.delay_min > 5.0 ? 'text-rose-400 font-bold' : (t.delay_min > 0 ? 'text-amber-400' : 'text-emerald-400');
              const statusBadge = t.held_in_loop 
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' 
                : (t.status === 'RUNNING' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-slate-800 text-slate-400');

              return (
                <tr key={t.id} className="hover:bg-slate-900/40 transition">
                  <td className="py-3 px-3 font-sans font-medium text-white flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: t.color || "#00f2fe" }}></span>
                    <div>
                      <div className="font-bold text-cyan-300 font-mono">{t.id}</div>
                      <div className="text-[11px] text-slate-400">{t.name}</div>
                    </div>
                  </td>

                  <td className="py-3 px-3 text-slate-300 font-sans">{t.type}</td>

                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-cyan-400 font-bold border border-slate-700">
                      {t.priority}
                    </span>
                  </td>

                  <td className="py-3 px-3 text-slate-300">
                    {t.position_km >= 0 ? `${t.position_km.toFixed(1)} km` : 'GZB Yard'}
                  </td>

                  <td className="py-3 px-3">
                    <span className={t.current_speed > 0 ? "text-emerald-400 font-bold" : "text-rose-400"}>
                      {Math.round(t.current_speed)} km/h
                    </span>
                  </td>

                  <td className="py-3 px-3 font-sans">
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded border ${statusBadge}`}>
                      {t.held_in_loop ? `HELD @ ${t.loop_station || 'TDL'}` : t.status}
                    </span>
                  </td>

                  <td className={`py-3 px-3 ${delayClass}`}>
                    +{t.delay_min.toFixed(1)}m
                  </td>

                  <td className="py-3 px-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => onOverride(t.id, 'HOLD', 'Manual controller precedence loop hold')}
                        className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-400 text-[10px] font-sans font-medium"
                        title="Hold in Loop Line"
                      >
                        Hold Loop
                      </button>
                      <button
                        onClick={() => onOverride(t.id, 'SPEED_UP', 'Manual controller main line speed command')}
                        className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-emerald-400 text-[10px] font-sans font-medium"
                        title="Give Green Signal / Speed Up"
                      >
                        Release
                      </button>
                    </div>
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
