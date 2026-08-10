'use client';

import React, { useState } from 'react';
import { Train, Navigation, AlertCircle, ShieldCheck } from 'lucide-react';

export default function TrackDiagramCanvas({ state }) {
  const [selectedTrain, setSelectedTrain] = useState(null);

  const stations = state?.stations || [
    { id: "GZB", name: "Ghaziabad Jn", km: 0.0, platforms: 4 },
    { id: "ALJN", name: "Aligarh Jn", km: 35.0, platforms: 3 },
    { id: "TDL", name: "Tundla Jn", km: 60.0, platforms: 4 },
    { id: "FZD", name: "Firozabad", km: 72.0, platforms: 2 },
    { id: "CNB", name: "Kanpur Central", km: 90.0, platforms: 5 }
  ];

  const blocks = state?.blocks || [
    { id: "B1", start_km: 0.0, end_km: 12.0 },
    { id: "B2", start_km: 12.0, end_km: 25.0 },
    { id: "B3", start_km: 25.0, end_km: 35.0 },
    { id: "B4", start_km: 35.0, end_km: 48.0 },
    { id: "B5", start_km: 48.0, end_km: 60.0 },
    { id: "B6", start_km: 60.0, end_km: 72.0 },
    { id: "B7", start_km: 72.0, end_km: 82.0 },
    { id: "B8", start_km: 82.0, end_km: 90.0 }
  ];

  const trains = state?.trains || [];

  return (
    <div className="card p-6 bg-white">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Navigation className="w-4 h-4 text-indigo-600" />
            Live Track Schema &amp; Signal Telemetry
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Ghaziabad (GZB) → Kanpur Central (CNB) · 90km Corridor
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="badge badge-green text-[10px]">
            <ShieldCheck className="w-3 h-3" /> Signals Green
          </span>
          <span className="badge badge-cyan text-[10px]">
            8 Trains Active
          </span>
        </div>
      </div>

      {/* SVG Canvas */}
      <div className="w-full rounded-2xl overflow-hidden bg-slate-50 border border-slate-200 relative p-4 shadow-inner">
        <svg width="100%" height="220" viewBox="0 0 1000 220" preserveAspectRatio="none">
          {/* Background grid */}
          <rect x="0" y="0" width="1000" height="220" fill="#f8fafc" />

          {/* Block sections background */}
          {blocks.map((b, i) => {
            const x1 = (b.start_km / 90.0) * 920 + 40;
            const width = ((b.end_km - b.start_km) / 90.0) * 920;
            const isOcc = trains.some(t => t.position_km >= b.start_km && t.position_km < b.end_km);
            return (
              <g key={b.id}>
                <rect x={x1} y="35" width={width} height="130"
                  fill={isOcc ? "rgba(241, 245, 249, 0.9)" : "rgba(255, 255, 255, 0.4)"}
                  stroke="#e2e8f0" strokeWidth="1" rx="6" />
                <text x={x1 + width / 2} y="52" fill="#94a3b8" fontSize="9"
                  fontFamily="JetBrains Mono" fontWeight="700" textAnchor="middle">
                  {b.id} ({b.end_km - b.start_km}km)
                </text>
              </g>
            );
          })}

          {/* Main Up Line */}
          <line x1="40" y1="90" x2="960" y2="90" stroke="#cbd5e1" strokeWidth="6" strokeLinecap="round" />
          <line x1="40" y1="90" x2="960" y2="90" stroke="#4f46e5" strokeWidth="2.5" strokeDasharray="14 10" />

          {/* Main Down Line */}
          <line x1="40" y1="125" x2="960" y2="125" stroke="#cbd5e1" strokeWidth="6" strokeLinecap="round" />
          <line x1="40" y1="125" x2="960" y2="125" stroke="#0284c7" strokeWidth="2.5" strokeDasharray="14 10" />

          {/* Loop line at Tundla */}
          <path d="M 610 90 Q 640 55 680 55 L 750 55 Q 790 55 820 90"
            fill="none" stroke="#64748b" strokeWidth="3" />

          {/* Stations */}
          {stations.map(st => {
            const x = (st.km / 90.0) * 920 + 40;
            return (
              <g key={st.id}>
                <line x1={x} y1="70" x2={x} y2="145" stroke="#94a3b8" strokeWidth="2" />
                <circle cx={x} cy="90" r="7" fill="#ffffff" stroke="#4f46e5" strokeWidth="3" />
                <circle cx={x} cy="125" r="7" fill="#ffffff" stroke="#0284c7" strokeWidth="3" />
                <text x={x} y="165" fill="#0f172a" fontSize="11"
                  fontFamily="JetBrains Mono" fontWeight="800" textAnchor="middle">{st.name}</text>
                <text x={x} y="178" fill="#64748b" fontSize="9"
                  fontFamily="JetBrains Mono" fontWeight="700" textAnchor="middle">{st.km}km</text>
              </g>
            );
          })}

          {/* Train Markers */}
          {trains.map(t => {
            if (t.position_km < 0 || t.status === "COMPLETED") return null;
            const x = (t.position_km / 90.0) * 920 + 40;
            const y = t.held_in_loop ? 55 : 90;
            const isSelected = selectedTrain?.id === t.id;

            return (
              <g key={t.id}
                onClick={() => setSelectedTrain(t)}
                className="cursor-pointer transition-all hover:scale-110"
                transform={`translate(${x}, ${y})`}
              >
                {/* Glow ring */}
                {isSelected && (
                  <circle cx="0" cy="0" r="18" fill="none" stroke={t.color || "#4f46e5"} strokeWidth="2" className="animate-ping" />
                )}

                {/* Train body */}
                <rect x="-20" y="-11" width="40" height="22" rx="6"
                  fill="#ffffff" stroke={t.color || "#4f46e5"} strokeWidth="2.5" />

                <text x="0" y="4" fill={t.color || "#4f46e5"} fontSize="9"
                  fontFamily="JetBrains Mono" fontWeight="800" textAnchor="middle">
                  {t.id.split('-')[0]}
                </text>

                {/* Speed tag */}
                {!t.held_in_loop && (
                  <g transform="translate(0, 20)">
                    <rect x="-18" y="-7" width="36" height="14" rx="4" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
                    <text x="0" y="3" fill="#0f172a" fontSize="8"
                      fontFamily="JetBrains Mono" fontWeight="700" textAnchor="middle">{Math.round(t.current_speed)}k</text>
                  </g>
                )}

                {t.held_in_loop && (
                  <g transform="translate(0, -22)">
                    <rect x="-24" y="-8" width="48" height="14" rx="4" fill="#d97706" />
                    <text x="0" y="2" fill="#ffffff" fontSize="8" fontWeight="800" textAnchor="middle">LOOP</text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected train modal details */}
      {selectedTrain && (
        <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-white border border-slate-200">
              <Train className="w-4 h-4 text-indigo-600" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">{selectedTrain.name} ({selectedTrain.id})</div>
              <div className="text-[11px] text-slate-500 font-medium">
                Km {selectedTrain.position_km.toFixed(1)} · Priority {selectedTrain.priority} · {selectedTrain.current_speed} km/h
              </div>
            </div>
          </div>
          <button onClick={() => setSelectedTrain(null)} className="btn btn-ghost text-xs py-1 px-2.5">
            Close
          </button>
        </div>
      )}
    </div>
  );
}
