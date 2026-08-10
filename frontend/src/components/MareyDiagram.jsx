'use client';

import { useMemo, useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { TrendingUp, Layers, Filter, Clock, Train, AlertCircle, CheckCircle2 } from 'lucide-react';
import { fetchTimetable } from '../services/api';

const STATIONS = [
  { id: 'GZB', km: 0, name: 'Ghaziabad Jn' },
  { id: 'ALJN', km: 35, name: 'Aligarh Jn' },
  { id: 'TDL', km: 60, name: 'Tundla Jn' },
  { id: 'FZD', km: 72, name: 'Firozabad' },
  { id: 'CNB', km: 90, name: 'Kanpur Central' },
];

const PALETTE = [
  '#00F2FE', // Bright Cyan
  '#FF007F', // Hot Pink
  '#10B981', // Emerald Green
  '#8B5CF6', // Vivid Purple
  '#F59E0B', // Amber
  '#06B6D4', // Teal
  '#EC4899', // Rose
  '#3B82F6', // Blue
];

const TRAIN_COLORS = {
  'VB-20102':   '#00F2FE',
  'RAJ-12302':  '#FF007F',
  'SF-12258':   '#8B5CF6',
  'PAS-11101':  '#F59E0B',
  'G-901':      '#10B981',
  'G-902':      '#06B6D4',
  'PAS-14115':  '#EC4899',
  'VIP-S501':   '#3B82F6',
};

const getTrainColor = (t, idx = 0) => {
  if (t.color && t.color !== '#4F46E5' && t.color !== '#000000') return t.color;
  if (TRAIN_COLORS[t.id]) return TRAIN_COLORS[t.id];
  return PALETTE[idx % PALETTE.length];
};

const formatTime = (mins) => {
  const h = Math.floor((mins + 480) / 60) % 24; // Base starting at 08:00 AM
  const m = Math.floor((mins + 480) % 60);
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const validPayload = payload.filter(p => p.value !== null && p.value !== undefined);
  if (!validPayload.length) return null;

  return (
    <div className="glass-card p-3 text-xs shadow-2xl border border-slate-200 bg-white/95" style={{ minWidth: 180, zIndex: 50 }}>
      <div className="font-mono font-bold text-slate-700 mb-2 border-b border-slate-100 pb-1 flex items-center justify-between">
        <span>Time: {formatTime(label)}</span>
        <span className="text-[10px] text-slate-400 font-normal">+{label}m</span>
      </div>
      {validPayload.map((p, i) => (
        <div key={i} className="flex items-center justify-between gap-4 py-0.5">
          <div className="flex items-center gap-1.5 overflow-hidden">
            <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: p.color }} />
            <span className="font-semibold text-slate-800 truncate text-[11px]">
              {p.name || p.dataKey.replace('WTT-','WTT ')}
            </span>
          </div>
          <span className="font-mono font-bold shrink-0" style={{ color: p.color }}>{p.value} km</span>
        </div>
      ))}
    </div>
  );
};

export default function MareyDiagram({ state }) {
  const [timetable, setTimetable] = useState([]);
  const [viewMode, setViewMode] = useState('corridor'); // 'corridor' | 'single' | 'gantt'
  const [selectedTrainId, setSelectedTrainId] = useState('ALL');
  const [hoveredTrainId, setHoveredTrainId] = useState(null);

  useEffect(() => {
    fetchTimetable().then(res => {
      if (res && res.timetable) setTimetable(res.timetable);
    }).catch(err => console.error('Failed to load timetable:', err));
  }, []);

  const liveTrains = state?.trains || [];
  const currentTime = state?.current_time_min ?? 0;
  const displayFleet = liveTrains.length > 0 ? liveTrains : timetable;

  // Auto select first train for single view if needed
  useEffect(() => {
    if (displayFleet.length > 0 && selectedTrainId === 'ALL') {
      setSelectedTrainId(displayFleet[0].id);
    }
  }, [displayFleet]);

  // Generate Marey chart data (time vs position)
  const data = useMemo(() => {
    const points = [];
    if (!timetable.length && !liveTrains.length) return points;
    
    // Time grid 0 to 140 minutes
    const maxT = 140;
    
    for (let t = 0; t <= maxT; t += 2) {
      const point = { time: t };
      
      // 1. Plot WTT (Master Timetable Schedule Lines)
      timetable.forEach(train => {
        const entry = train.scheduled_entry_min ?? 0;
        const exit = train.scheduled_exit_min ?? (entry + 60);
        
        if (t >= entry && t <= exit) {
          const duration = Math.max(1, exit - entry);
          const progress = (t - entry) / duration;
          let km = progress * 90;
          if (train.direction === 'DOWN') km = 90 - km;
          point[`WTT-${train.id}`] = Math.round(km * 10) / 10;
        } else {
          point[`WTT-${train.id}`] = null;
        }
      });
      
      // 2. Plot Live Trains (Actual Real-Time Trajectories)
      liveTrains.forEach(train => {
        const entry = train.scheduled_entry_min ?? 0;
        const exit = train.scheduled_exit_min ?? (entry + 60);
        const pos = train.position_km >= 0 ? train.position_km : (train.direction === 'DOWN' ? 90 : 0);
        
        if (t >= entry && t <= exit) {
          if (t <= currentTime) {
            // Actual trajectory from entry to current time
            const elapsed = Math.max(1, currentTime - entry);
            const progress = Math.min(1, Math.max(0, (t - entry) / elapsed));
            let km = train.direction === 'DOWN' 
              ? 90 - (progress * (90 - pos))
              : progress * pos;
            point[train.id] = Math.round(km * 10) / 10;
          } else {
            // Projected trajectory from current time to scheduled exit
            const remaining = Math.max(1, exit - currentTime);
            const progress = Math.min(1, Math.max(0, (t - currentTime) / remaining));
            let km = train.direction === 'DOWN'
              ? pos - (progress * pos)
              : pos + (progress * (90 - pos));
            point[train.id] = Math.round(km * 10) / 10;
          }
        } else {
          point[train.id] = null;
        }
      });
      
      points.push(point);
    }
    return points;
  }, [timetable, liveTrains, currentTime]);

  return (
    <div className="glass-card">
      {/* Header with Mode Toggles */}
      <div className="glass-card-header flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-indigo-100 border border-indigo-200">
            <TrendingUp className="w-4 h-4 text-indigo-600" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Time-Distance Trajectory Visualizer</h3>
            <p className="text-[10px] text-slate-500 font-medium">90km Corridor Timetable & Live Movement</p>
          </div>
        </div>

        {/* Controls & View Mode Tabs */}
        <div className="flex items-center gap-2">
          {viewMode === 'single' && (
            <select
              value={selectedTrainId}
              onChange={(e) => setSelectedTrainId(e.target.value)}
              className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {displayFleet.map(t => (
                <option key={t.id} value={t.id}>{t.name} ({t.id})</option>
              ))}
            </select>
          )}

          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs">
            <button
              onClick={() => setViewMode('corridor')}
              className={`px-3 py-1 rounded-md font-semibold transition flex items-center gap-1.5 ${
                viewMode === 'corridor' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" /> Corridor View
            </button>

            <button
              onClick={() => setViewMode('single')}
              className={`px-3 py-1 rounded-md font-semibold transition flex items-center gap-1.5 ${
                viewMode === 'single' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Filter className="w-3.5 h-3.5" /> Single Train Focus
            </button>

            <button
              onClick={() => setViewMode('gantt')}
              className={`px-3 py-1 rounded-md font-semibold transition flex items-center gap-1.5 ${
                viewMode === 'gantt' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Clock className="w-3.5 h-3.5" /> Station Timeline
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Legend (Corridor Mode) */}
      {viewMode === 'corridor' && (
        <div className="px-4 py-2 border-b border-slate-100 bg-slate-50/50 flex items-center gap-4 flex-wrap text-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Fleet (Hover to highlight):</span>
          {displayFleet.map((t, idx) => {
            const color = getTrainColor(t, idx);
            const isHovered = hoveredTrainId === t.id;
            return (
              <div
                key={t.id}
                onMouseEnter={() => setHoveredTrainId(t.id)}
                onMouseLeave={() => setHoveredTrainId(null)}
                className={`flex items-center gap-1.5 px-2 py-0.5 rounded cursor-pointer transition ${
                  isHovered ? 'bg-white shadow border border-slate-200 scale-105' : 'opacity-85 hover:opacity-100'
                }`}
              >
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
                <span className="text-[11px] font-medium text-slate-700">{t.name}</span>
                <span className="text-[9px] font-mono font-bold text-slate-400">({t.direction})</span>
              </div>
            );
          })}
        </div>
      )}

      {/* ── View Mode 1 & 2: Recharts Marey / Single Diagram ── */}
      {(viewMode === 'corridor' || viewMode === 'single') && (
        <div className="p-4">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data} margin={{ top: 10, right: 15, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.06)" />
              <XAxis
                dataKey="time"
                tickFormatter={formatTime}
                tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                axisLine={{ stroke: 'rgba(15,23,42,0.1)' }}
                tickLine={false}
                label={{ value: 'Time (HH:MM IST)', position: 'insideBottom', offset: -5, fill: '#64748b', fontSize: 10 }}
              />
              <YAxis
                tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                axisLine={{ stroke: 'rgba(15,23,42,0.1)' }}
                tickLine={false}
                domain={[0, 90]}
                label={{ value: 'Km', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 10 }}
              />
              <Tooltip content={<CustomTooltip />} />

              {/* Station reference lines */}
              {STATIONS.map(st => (
                <ReferenceLine
                  key={st.id}
                  y={st.km}
                  stroke="rgba(15,23,42,0.12)"
                  strokeDasharray="6 4"
                  label={{ value: `${st.id} (${st.km}km)`, position: 'left', fill: '#64748b', fontSize: 9, fontFamily: 'JetBrains Mono' }}
                />
              ))}

              {/* Master Timetable Lines (Dashed) */}
              {timetable
                .filter(wt => viewMode === 'corridor' || wt.id === selectedTrainId)
                .map(wt => (
                  <Line
                    key={`WTT-${wt.id}`}
                    type="linear"
                    name={`${wt.name} (Schedule)`}
                    isAnimationActive={false}
                    dataKey={`WTT-${wt.id}`}
                    stroke="#94a3b8"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    dot={false}
                    activeDot={false}
                    connectNulls={false}
                  />
                ))}

              {/* Live Train Lines (Solid) */}
              {liveTrains
                .filter(t => viewMode === 'corridor' ? (hoveredTrainId ? t.id === hoveredTrainId : true) : t.id === selectedTrainId)
                .map((t, idx) => {
                  const color = getTrainColor(t, idx);
                  return (
                    <Line
                      key={t.id}
                      type="linear"
                      name={t.name}
                      isAnimationActive={false}
                      dataKey={t.id}
                      stroke={color}
                      strokeWidth={hoveredTrainId === t.id || viewMode === 'single' ? 4 : 2.5}
                      dot={false}
                      activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2.5 }}
                      connectNulls={false}
                    />
                  );
                })}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* ── View Mode 3: Corridor Station Timeline (Gantt Chart) ── */}
      {viewMode === 'gantt' && (
        <div className="p-5 space-y-4 max-h-[380px] overflow-y-auto">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium pb-2 border-b border-slate-100">
            <span>Corridor Trains</span>
            <div className="flex items-center gap-6 font-mono text-[11px]">
              <span>08:00 AM (0km)</span>
              <span>08:30 AM (35km)</span>
              <span>09:00 AM (60km)</span>
              <span>09:30 AM (90km)</span>
            </div>
          </div>

          {displayFleet.map((t, idx) => {
            const color = getTrainColor(t, idx);
            const entryMin = t.scheduled_entry_min ?? 0;
            const exitMin = t.scheduled_exit_min ?? (entryMin + 60);
            const leftPct = Math.min(100, Math.max(0, (entryMin / 120) * 100));
            const widthPct = Math.min(100 - leftPct, Math.max(8, ((exitMin - entryMin) / 120) * 100));
            
            const progress = t.position_km >= 0 
              ? Math.min(100, (t.position_km / 90) * 100)
              : 0;

            const isRunning = t.status === 'RUNNING';
            const isDelayed = (t.delay_min || 0) > 3;

            return (
              <div key={t.id} className="space-y-1.5 p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-slate-300 transition">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full shrink-0" style={{ background: color }} />
                    <span className="font-bold text-slate-800">{t.name}</span>
                    <span className="px-2 py-0.5 text-[9px] font-mono font-bold rounded bg-slate-200 text-slate-700">
                      {t.type || 'Express'} · {t.direction}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-[11px] font-mono">
                    <span className="text-slate-600">Speed: <strong className="text-slate-900">{t.current_speed || t.max_speed || 110} km/h</strong></span>
                    {isDelayed ? (
                      <span className="text-rose-600 font-bold flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> +{t.delay_min}m Delay
                      </span>
                    ) : (
                      <span className="text-emerald-600 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> On Time
                      </span>
                    )}
                  </div>
                </div>

                {/* Timeline Bar */}
                <div className="relative h-6 bg-slate-200/80 rounded-lg overflow-hidden flex items-center px-1">
                  {/* Scheduled Window */}
                  <div
                    className="absolute top-1 bottom-1 rounded-md opacity-30 border border-slate-400"
                    style={{ left: `${leftPct}%`, width: `${widthPct}%`, background: color }}
                  />

                  {/* Active Progress Bar */}
                  <div
                    className="h-3 rounded-full transition-all duration-500 shadow-sm relative z-10"
                    style={{
                      width: `${progress}%`,
                      background: color,
                    }}
                  />
                  <span className="absolute right-3 text-[10px] font-mono font-bold text-slate-600 z-10">
                    Position: {t.position_km >= 0 ? `${t.position_km.toFixed(1)} km` : 'Scheduled'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
