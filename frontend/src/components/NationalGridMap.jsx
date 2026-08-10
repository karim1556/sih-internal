'use client';

import { useEffect, useState } from 'react';
import { Network, Activity, AlertTriangle, CheckCircle2, ArrowRight, Train, Layers, ShieldCheck } from 'lucide-react';

export default function NationalGridMap() {
  const [gridData, setGridData] = useState({ nodes: [], edges: [] });
  const [selectedEdge, setSelectedEdge] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:8000/api/national/grid-state')
      .then(res => res.json())
      .then(data => {
        setGridData(data);
        if (data.edges && data.edges.length > 0) {
          // Default select the interesting bottleneck section (Kanpur -> Prayagraj)
          const warningEdge = data.edges.find(e => e.status === 'warning') || data.edges[0];
          setSelectedEdge(warningEdge);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load national grid data:", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="glass-card p-12 flex flex-col items-center justify-center text-slate-500 font-mono text-xs gap-3">
        <Activity className="w-6 h-6 animate-spin text-indigo-600" />
        <span>Loading Interconnected Railway Section Network...</span>
      </div>
    );
  }

  const minX = gridData.nodes.length > 0 ? Math.min(...gridData.nodes.map(n => n.x)) : 0;
  const maxX = gridData.nodes.length > 0 ? Math.max(...gridData.nodes.map(n => n.x)) : 150;
  const minY = gridData.nodes.length > 0 ? Math.min(...gridData.nodes.map(n => n.y)) : 0;
  const maxY = gridData.nodes.length > 0 ? Math.max(...gridData.nodes.map(n => n.y)) : 100;

  const getLeft = (x) => `${((x - minX) / (maxX - minX || 1)) * 84 + 8}%`;
  const getTop = (y) => `${((y - minY) / (maxY - minY || 1)) * 72 + 14}%`;

  return (
    <div className="glass-card overflow-hidden">
      <div className="glass-card-header flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-indigo-100 border border-indigo-200">
            <Network className="w-4 h-4 text-indigo-600" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Level 3: Interconnected Network Digital Twin</h3>
            <p className="text-[10px] text-slate-500 font-medium">Click any railway section to inspect live capacity, occupancy, and AI cascade delay predictions</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="badge-rail badge-rail-live text-[9px]">
            <Activity className="w-3 h-3 text-emerald-600 animate-pulse" /> Live Network Propagation
          </span>
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left: Operational Section Map Canvas */}
          <div className="lg:col-span-8 bg-slate-950 rounded-2xl p-6 relative min-h-[460px] border border-slate-900 overflow-hidden shadow-inner flex flex-col justify-between">
            
            {/* Subtle grid line overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b40_1px,transparent_1px),linear-gradient(to_bottom,#1e293b40_1px,transparent_1px)] bg-[size:2.5rem_2.5rem] pointer-events-none" />

            <div className="flex justify-between items-center z-10 relative">
              <span className="text-[11px] font-mono text-slate-400 font-semibold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                NORTHERN & EASTERN RAILWAY CORRIDOR GRID
              </span>
              <div className="flex items-center gap-4 text-[10px] font-mono text-slate-400">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-1 bg-indigo-500 rounded" /> Nominal Section</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-1 bg-amber-500 rounded" /> Bottleneck Warning</span>
              </div>
            </div>

            <div className="relative w-full h-[360px]">
              {/* Draw Section Lines (Edges) */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
                {gridData.edges.map((edge) => {
                  const sourceNode = gridData.nodes.find(n => n.id === edge.source);
                  const targetNode = gridData.nodes.find(n => n.id === edge.target);
                  if (!sourceNode || !targetNode) return null;
                  const isSelected = selectedEdge && selectedEdge.id === edge.id;
                  const isWarning = edge.status === 'warning';

                  return (
                    <g key={edge.id} className="cursor-pointer pointer-events-auto" onClick={() => setSelectedEdge(edge)}>
                      <line 
                        x1={getLeft(sourceNode.x)} 
                        y1={getTop(sourceNode.y)} 
                        x2={getLeft(targetNode.x)} 
                        y2={getTop(targetNode.y)} 
                        stroke={isSelected ? '#38bdf8' : (isWarning ? '#f59e0b' : '#334155')} 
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

              {/* Draw Station Nodes */}
              {gridData.nodes.map((node) => (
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
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${selectedEdge.status === 'warning' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
                      {selectedEdge.status === 'warning' ? 'BOTTLENECK' : 'NOMINAL'}
                    </span>
                  </div>

                  <div className="space-y-3.5 font-mono text-xs">
                    <div className="flex justify-between items-center bg-white p-2.5 rounded-xl border border-slate-200/80">
                      <span className="text-slate-500 text-[11px]">Track Capacity:</span>
                      <span className="font-bold text-slate-900">{selectedEdge.capacity}</span>
                    </div>

                    <div className="flex justify-between items-center bg-white p-2.5 rounded-xl border border-slate-200/80">
                      <span className="text-slate-500 text-[11px]">Current Trains Active:</span>
                      <span className="font-bold text-indigo-600">{selectedEdge.current_trains} trains</span>
                    </div>

                    <div className="flex justify-between items-center bg-white p-2.5 rounded-xl border border-slate-200/80">
                      <span className="text-slate-500 text-[11px]">Section Occupancy:</span>
                      <span className="font-bold text-slate-900">{selectedEdge.occupancy}</span>
                    </div>

                    <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200/90 text-amber-900 space-y-1">
                      <div className="text-[10px] font-bold text-amber-700 flex items-center gap-1.5 uppercase">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                        Upcoming Conflict Forecast:
                      </div>
                      <div className="font-bold text-xs">{selectedEdge.upcoming_conflict}</div>
                      {selectedEdge.affected_trains > 0 && (
                        <div className="text-[11px] text-amber-800">Affecting {selectedEdge.affected_trains} express/freight train schedules</div>
                      )}
                    </div>

                    <div className="p-3.5 rounded-xl bg-indigo-50/90 border border-indigo-200 text-indigo-950 space-y-1.5">
                      <div className="text-[10px] font-bold text-indigo-700 flex items-center gap-1.5 uppercase">
                        <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                        AI Network Recommendation:
                      </div>
                      <div className="font-bold text-xs leading-normal">{selectedEdge.ai_recommendation}</div>
                      <div className="text-[11px] font-bold text-emerald-700 pt-1 border-t border-indigo-100 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Expected Outcome: {selectedEdge.expected_result}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 text-[10px] text-slate-400 font-mono text-center">
                  Select another section line on the network to inspect state
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 h-full flex flex-col items-center justify-center text-slate-400 text-xs font-mono">
                Select a section line on the map to inspect live metrics.
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
