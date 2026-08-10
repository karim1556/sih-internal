'use client';

import { useState } from 'react';
import { Network, Activity, AlertTriangle, CheckCircle2, MapPin, Train, ShieldCheck, Clock } from 'lucide-react';

export default function NationalGridMap({ state, onSelectSection }) {
  const [selectedSectionId, setSelectedSectionId] = useState('CNB-PRYJ');

  const nodes = state?.stations || [];
  const edges = state?.sections || [];
  const trains = state?.trains || [];
  const conflicts = state?.conflicts || [];

  const minX = nodes.length > 0 ? Math.min(...nodes.map(n => n.x)) : 0;
  const maxX = nodes.length > 0 ? Math.max(...nodes.map(n => n.x)) : 150;
  const minY = nodes.length > 0 ? Math.min(...nodes.map(n => n.y)) : 0;
  const maxY = nodes.length > 0 ? Math.max(...nodes.map(n => n.y)) : 100;

  const getLeft = (x) => `${((x - minX) / (maxX - minX || 1)) * 84 + 8}%`;
  const getTop = (y) => `${((y - minY) / (maxY - minY || 1)) * 72 + 14}%`;

  const selectedEdge = edges.find(e => e.id === selectedSectionId) || edges[0];
  const trainsInSelectedSection = trains.filter(t => t.current_section_id === selectedSectionId && t.status !== 'COMPLETED' && t.status !== 'WAITING');
  const sectionConflicts = conflicts.filter(c => c.section_id === selectedSectionId);

  return (
    <div className="glass-card overflow-hidden">
      <div className="glass-card-header flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-indigo-100 border border-indigo-200">
            <Network className="w-4 h-4 text-indigo-600" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Level 3: Interconnected Network Digital Twin</h3>
            <p className="text-[10px] text-slate-500 font-medium">Click any railway section to inspect live capacity, real train positions, and AI conflict predictions</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="badge-rail badge-rail-live text-[9px]">
            <Activity className="w-3 h-3 text-emerald-600 animate-pulse" /> Live Simulation Engine Active
          </span>
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left: Interactive Section Network Canvas */}
          <div className="lg:col-span-8 bg-slate-950 rounded-2xl p-6 relative min-h-[480px] border border-slate-900 overflow-hidden shadow-inner flex flex-col justify-between">
            
            {/* Subtle grid line overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b40_1px,transparent_1px),linear-gradient(to_bottom,#1e293b40_1px,transparent_1px)] bg-[size:2.5rem_2.5rem] pointer-events-none" />

            <div className="flex justify-between items-center z-10 relative">
              <span className="text-[11px] font-mono text-slate-400 font-semibold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                NORTHERN & EASTERN RAILWAY CORRIDOR DIGITAL TWIN
              </span>
              <div className="flex items-center gap-4 text-[10px] font-mono text-slate-400">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-1 bg-indigo-500 rounded" /> Nominal</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-1 bg-amber-500 rounded" /> Congested</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-1 bg-rose-500 rounded" /> Blocked</span>
              </div>
            </div>

            <div className="relative w-full h-[380px]">
              {/* Draw Edges */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
                {edges.map((edge) => {
                  const sourceNode = nodes.find(n => n.id === edge.source);
                  const targetNode = nodes.find(n => n.id === edge.target);
                  if (!sourceNode || !targetNode) return null;
                  
                  const isSelected = selectedEdge && selectedEdge.id === edge.id;
                  const isBlocked = edge.blocked;
                  const isWarning = edge.status === 'warning';

                  const strokeColor = isBlocked ? '#f43f5e' : (isSelected ? '#38bdf8' : (isWarning ? '#f59e0b' : '#334155'));

                  return (
                    <g key={edge.id} className="cursor-pointer pointer-events-auto" onClick={() => { setSelectedSectionId(edge.id); if(onSelectSection) onSelectSection(edge); }}>
                      <line 
                        x1={getLeft(sourceNode.x)} 
                        y1={getTop(sourceNode.y)} 
                        x2={getLeft(targetNode.x)} 
                        y2={getTop(targetNode.y)} 
                        stroke={strokeColor} 
                        strokeWidth={isSelected ? '6' : '3'}
                        className="transition-all duration-300 hover:stroke-sky-400"
                      />
                      {isSelected && (
                        <line 
                          x1={getLeft(sourceNode.x)} 
                          y1={getTop(sourceNode.y)} 
                          x2={getLeft(targetNode.x)} 
                          y2={getTop(targetNode.y)} 
                          stroke="#38bdf8" 
                          strokeWidth="2"
                          strokeDasharray="6 6"
                          className="animate-pulse"
                        />
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* Draw Moving Trains along Sections */}
              {trains.map((t) => {
                if (t.status === 'COMPLETED' || t.status === 'WAITING') return null;
                const sec = edges.find(e => e.id === t.current_section_id);
                if (!sec) return null;
                const sNode = nodes.find(n => n.id === sec.source);
                const tNode = nodes.find(n => n.id === sec.target);
                if (!sNode || !tNode) return null;

                const progress = Math.min(1.0, Math.max(0.0, t.position_in_section_km / sec.length_km));
                const sX = (sNode.x - minX) / (maxX - minX || 1) * 84 + 8;
                const sY = (sNode.y - minY) / (maxY - minY || 1) * 72 + 14;
                const tX = (tNode.x - minX) / (maxX - minX || 1) * 84 + 8;
                const tY = (tNode.y - minY) / (maxY - minY || 1) * 72 + 14;

                const posX = sX + (tX - sX) * progress;
                const posY = sY + (tY - sY) * progress;

                return (
                  <div
                    key={t.id}
                    className="absolute z-20 -translate-x-1/2 -translate-y-1/2 transition-all duration-500 pointer-events-none flex items-center gap-1 bg-slate-900/90 border border-slate-700 px-1.5 py-0.5 rounded-full shadow-lg"
                    style={{ left: `${posX}%`, top: `${posY}%` }}
                    title={`${t.name} (${t.id}) - Speed: ${Math.round(t.speed_kmh)} km/h`}
                  >
                    <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: t.color || '#38bdf8' }} />
                    <span className="text-[9px] font-mono font-bold text-white whitespace-nowrap">{t.id}</span>
                  </div>
                );
              })}

              {/* Draw Station Nodes */}
              {nodes.map((node) => (
                <div 
                  key={node.id} 
                  className="absolute flex flex-col items-center z-10 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ left: getLeft(node.x), top: getTop(node.y) }}
                >
                  <div className={`w-3.5 h-3.5 rounded-full border-2 border-slate-950 ${node.status === 'warning' ? 'bg-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.8)]' : 'bg-indigo-400 shadow-[0_0_10px_rgba(129,140,248,0.5)]'}`} />
                  <div className="bg-slate-900/90 backdrop-blur border border-slate-800 px-2 py-0.5 rounded text-white text-[10px] font-mono mt-1.5 whitespace-nowrap shadow-md">
                    {node.name}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Section Operational Inspector Panel */}
          <div className="lg:col-span-4 flex flex-col justify-between">
            {selectedEdge ? (
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 h-full flex flex-col justify-between shadow-xs">
                <div>
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-indigo-600 uppercase tracking-wider">SECTION INSPECTOR</span>
                      <h4 className="text-base font-extrabold text-slate-900 mt-0.5">{selectedEdge.name}</h4>
                    </div>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                      selectedEdge.blocked ? 'bg-rose-50 text-rose-700 border-rose-200' :
                      selectedEdge.status === 'warning' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                      'bg-emerald-50 text-emerald-700 border-emerald-200'
                    }`}>
                      {selectedEdge.blocked ? 'BLOCKED' : (selectedEdge.status === 'warning' ? 'CONGESTED' : 'NOMINAL')}
                    </span>
                  </div>

                  <div className="space-y-3.5 font-mono text-xs">
                    <div className="flex justify-between items-center bg-white p-2.5 rounded-xl border border-slate-200/80">
                      <span className="text-slate-500 text-[11px]">Track Capacity:</span>
                      <span className="font-bold text-slate-900">{selectedEdge.capacity} simultaneous trains</span>
                    </div>

                    <div className="flex justify-between items-center bg-white p-2.5 rounded-xl border border-slate-200/80">
                      <span className="text-slate-500 text-[11px]">Active Trains in Section:</span>
                      <span className="font-bold text-indigo-600">{trainsInSelectedSection.length} trains</span>
                    </div>

                    <div className="flex justify-between items-center bg-white p-2.5 rounded-xl border border-slate-200/80">
                      <span className="text-slate-500 text-[11px]">Minimum Headway:</span>
                      <span className="font-bold text-slate-900">{selectedEdge.min_headway_min} min</span>
                    </div>

                    {/* Active Trains List */}
                    {trainsInSelectedSection.length > 0 && (
                      <div className="bg-white p-3 rounded-xl border border-slate-200/80 space-y-1.5">
                        <div className="text-[10px] font-bold text-slate-400 uppercase">Active Section Fleet:</div>
                        {trainsInSelectedSection.map(t => (
                          <div key={t.id} className="flex justify-between items-center text-[11px]">
                            <span className="font-bold text-slate-800">{t.name} ({t.id})</span>
                            <span className="text-emerald-700 font-bold">{Math.round(t.speed_kmh)} km/h</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Conflicts */}
                    {sectionConflicts.length > 0 ? (
                      <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200/90 text-amber-900 space-y-1">
                        <div className="text-[10px] font-bold text-amber-700 flex items-center gap-1.5 uppercase">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                          Predicted Conflict Alert:
                        </div>
                        <div className="font-bold text-xs">{sectionConflicts[0].type}</div>
                        <div className="text-[11px] text-amber-800">{sectionConflicts[0].required_action}</div>
                      </div>
                    ) : (
                      <div className="p-3 rounded-xl bg-emerald-50/80 border border-emerald-200/90 text-emerald-900 flex items-center gap-2 text-xs font-bold">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        No Hard Headway Violations Detected
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 text-[10px] text-slate-400 font-mono text-center">
                  Select another section line on the graph to inspect state
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 h-full flex flex-col items-center justify-center text-slate-400 text-xs font-mono">
                Select a section line on the graph to inspect live state.
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
