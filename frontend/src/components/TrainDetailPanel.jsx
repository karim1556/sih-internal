'use client';

import { X, Train, Gauge, MapPin, Clock, Brain, ChevronRight } from 'lucide-react';

const TYPE_COLORS = {
  'Vande Bharat': '#4F46E5',
  'Rajdhani':     '#E11D48',
  'Superfast':    '#7C3AED',
  'Passenger':    '#D97706',
  'Goods':        '#059669',
  'Special':      '#0891B2',
};

export default function TrainDetailPanel({ train, onClose, onOverride }) {
  if (!train) return null;

  const color = TYPE_COLORS[train.type] || '#4F46E5';
  const posPercent = Math.max(0, Math.min(100, ((train.position_km || 0) / 90) * 100));
  const speedPercent = Math.max(0, Math.min(100, ((train.current_speed || 0) / (train.max_speed || 160)) * 100));
  const priorityPercent = (train.priority || 0) * 100;

  return (
    <div className="glass-card slide-in-right w-full">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: `${color}15`, border: `1px solid ${color}30` }}
          >
            <Train className="w-5 h-5" style={{ color }} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">{train.name}</h3>
            <p className="font-mono text-[10px] text-slate-500 font-semibold">{train.id} · {train.type}</p>
          </div>
        </div>
        <button onClick={onClose} className="btn-rail-ghost p-1.5 rounded-lg">
          <X className="w-4 h-4 text-slate-400" />
        </button>
      </div>

      {/* Gauges */}
      <div className="p-4 space-y-4">
        {/* Speed */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Gauge className="w-3 h-3" /> Speed
            </span>
            <span className="font-mono text-xs font-bold" style={{ color }}>
              {Math.round(train.current_speed || 0)} / {train.max_speed} km/h
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${speedPercent}%`, background: `linear-gradient(90deg, ${color}60, ${color})` }}
            />
          </div>
        </div>

        {/* Position */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-3 h-3" /> Position
            </span>
            <span className="font-mono text-xs font-bold text-slate-700">
              {(train.position_km || 0).toFixed(1)} / 90 km
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 overflow-hidden relative">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${posPercent}%`, background: `linear-gradient(90deg, ${color}40, ${color})` }}
            />
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-[9px] font-mono text-slate-400">GZB</span>
            <span className="text-[9px] font-mono text-slate-400">CNB</span>
          </div>
        </div>

        {/* Priority */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Brain className="w-3 h-3" /> Priority Weight
            </span>
            <span className="font-mono text-xs font-bold" style={{ color }}>
              {(train.priority || 0).toFixed(2)}
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${priorityPercent}%`, background: `linear-gradient(90deg, ${color}60, ${color})` }}
            />
          </div>
        </div>

        {/* Status badges */}
        <div className="flex flex-wrap gap-2 pt-2">
          <span className={`badge-rail text-[9px] ${
            train.status === 'RUNNING' ? 'badge-rail-green' :
            train.status === 'COMPLETED' ? 'badge-rail-cyan' : 'badge-rail-indigo'
          }`}>
            {train.held_in_loop ? '⟳ HELD IN LOOP' : train.status}
          </span>
          <span className={`badge-rail text-[9px] ${
            (train.delay_min || 0) > 10 ? 'badge-rail-red' :
            (train.delay_min || 0) > 3 ? 'badge-rail-amber' : 'badge-rail-green'
          }`}>
            <Clock className="w-2.5 h-2.5" />
            {(train.delay_min || 0) > 0 ? `+${(train.delay_min).toFixed(1)}m delay` : 'On time'}
          </span>
          {train.disrupted && (
            <span className="badge-rail badge-rail-red text-[9px]">
              ⚠ {train.disruption_type}
            </span>
          )}
        </div>

        {/* Override controls */}
        {train.status === 'RUNNING' && (
          <div className="pt-3 border-t border-slate-200">
            <p className="section-label mb-2">Manual Override</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { action: 'HOLD', label: 'Hold', color: '#D97706' },
                { action: 'SPEED_UP', label: 'Speed Up', color: '#059669' },
                { action: 'REGULATE', label: 'Regulate', color: '#7C3AED' },
              ].map(ctrl => (
                <button
                  key={ctrl.action}
                  onClick={() => onOverride?.(train.id, ctrl.action)}
                  className="text-[10px] font-bold py-2 px-2 rounded-lg border transition-all hover:scale-[1.02] bg-white"
                  style={{
                    borderColor: `${ctrl.color}30`,
                    color: ctrl.color,
                  }}
                >
                  {ctrl.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
