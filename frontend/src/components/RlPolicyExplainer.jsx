'use client';

import { useState } from 'react';
import { Brain, ChevronDown, Cpu, Zap, Clock, ArrowRight } from 'lucide-react';

// Plain-English action descriptions
const ACTION_LABELS = {
  0: { text: 'Keep going',         detail: 'No change needed',                    color: '#059669', bg: '#ECFDF5', border: '#A7F3D0', icon: '→' },
  1: { text: 'Wait in loop',       detail: 'Hold at passing loop for clearance',   color: '#D97706', bg: '#FFFBEB', border: '#FDE68A', icon: '⏸' },
  2: { text: 'Speed up',           detail: 'Accelerate to reduce delay',           color: '#0891B2', bg: '#ECFEFF', border: '#A5F3FC', icon: '↑' },
  3: { text: 'Slow down',          detail: 'Regulate pace to maintain safe gap',   color: '#7C3AED', bg: '#F5F3FF', border: '#DDD6FE', icon: '↓' },
};

const TYPE_COLORS = {
  'Vande Bharat': '#4F46E5',
  'Rajdhani':     '#E11D48',
  'Superfast':    '#7C3AED',
  'Passenger':    '#D97706',
  'Goods':        '#059669',
  'Special':      '#0891B2',
};

const CONFIDENCE_LABEL = (pct) => {
  if (pct >= 90) return { text: 'Very confident', color: '#059669' };
  if (pct >= 70) return { text: 'Confident',      color: '#0891B2' };
  if (pct >= 50) return { text: 'Moderate',       color: '#D97706' };
  return              { text: 'Uncertain',         color: '#E11D48' };
};

export default function RlPolicyExplainer({ optimizeResult, onApply, isOptimizing, lastOptTime }) {
  const [expanded, setExpanded] = useState(null);
  const explanations = optimizeResult?.explanations || [];

  return (
    <div className="glass-card flex flex-col h-full">
      {/* Header */}
      <div className="glass-card-header flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-indigo-50 border border-indigo-200">
            <Brain className="w-4 h-4 text-indigo-600" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">AI Routing Engine</h3>
            <p className="text-[10px] text-slate-500 font-medium">
              {lastOptTime ? `Last computed: ${lastOptTime}` : 'Computes optimal routes in under 10ms'}
            </p>
          </div>
        </div>
        {optimizeResult && (
          <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded-full">
            <Zap className="w-3 h-3" />
            {optimizeResult.inference_ms}ms
          </span>
        )}
      </div>

      {/* Action button */}
      <div className="p-4 border-b border-slate-100">
        <button
          onClick={onApply}
          disabled={isOptimizing}
          className="btn-rail btn-rail-primary w-full justify-center text-xs"
        >
          {isOptimizing ? (
            <>
              <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Computing routes...
            </>
          ) : (
            <>
              <Cpu className="w-3.5 h-3.5" />
              Run AI Optimization
            </>
          )}
        </button>
        <p className="text-center text-[10px] text-slate-400 mt-2">
          AI will suggest the best action for each train in the corridor
        </p>
      </div>

      {/* Decision cards */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2" style={{ maxHeight: 500 }}>
        {explanations.length === 0 ? (
          <div className="text-center py-10">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3 bg-slate-100 border border-slate-200">
              <Brain className="w-6 h-6 text-slate-400" />
            </div>
            <p className="text-xs font-bold text-slate-600">No decisions yet</p>
            <p className="text-[11px] text-slate-400 mt-1 max-w-[200px] mx-auto">
              Click "Run AI Optimization" above to get routing suggestions for each train.
            </p>
          </div>
        ) : (
          explanations.map((exp, i) => {
            const actionInfo = ACTION_LABELS[optimizeResult?.actions_taken?.[i]] || ACTION_LABELS[0];
            const trainColor = TYPE_COLORS[exp.train_name?.split(' ')[0]] || '#4F46E5';
            const isExpanded = expanded === i;
            const confidenceLabel = CONFIDENCE_LABEL(exp.confidence_pct);

            return (
              <div
                key={exp.train_id}
                className="rounded-xl border transition-all cursor-pointer overflow-hidden"
                style={{ borderColor: isExpanded ? actionInfo.border : '#E2E8F0' }}
                onClick={() => setExpanded(isExpanded ? null : i)}
              >
                {/* Card top */}
                <div className="p-3" style={{ background: isExpanded ? actionInfo.bg : '#F8FAFC' }}>
                  {/* Train name row */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: trainColor }} />
                      <span className="text-xs font-bold text-slate-800 leading-tight">{exp.train_name}</span>
                    </div>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-slate-400 transition-transform flex-shrink-0 ${isExpanded ? 'rotate-180' : ''}`}
                    />
                  </div>

                  {/* Action pill */}
                  <div
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold mb-2"
                    style={{ background: actionInfo.bg, color: actionInfo.color, border: `1px solid ${actionInfo.border}` }}
                  >
                    <span>{actionInfo.icon}</span>
                    <span>{actionInfo.text}</span>
                    <span className="text-[9px] font-medium opacity-70">— {actionInfo.detail}</span>
                  </div>

                  {/* Confidence bar */}
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${exp.confidence_pct}%`, background: actionInfo.color }}
                      />
                    </div>
                    <span className="text-[10px] font-bold font-mono" style={{ color: confidenceLabel.color }}>
                      {exp.confidence_pct}%
                    </span>
                    <span className="text-[9px] font-medium" style={{ color: confidenceLabel.color }}>
                      {confidenceLabel.text}
                    </span>
                  </div>
                </div>

                {/* Expanded reasoning */}
                {isExpanded && (
                  <div className="px-3 pb-3 pt-2 bg-white border-t" style={{ borderColor: actionInfo.border }}>
                    <p className="text-[11px] text-slate-600 leading-relaxed mb-2">
                      <span className="font-bold text-slate-700">Why: </span>{exp.reasoning}
                    </p>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                        <Clock className="w-2.5 h-2.5" />
                        Saves {exp.priority_saved_min}m delay
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        exp.impact === 'HIGH'
                          ? 'text-rose-700 bg-rose-50 border-rose-200'
                          : exp.impact === 'MEDIUM'
                            ? 'text-amber-700 bg-amber-50 border-amber-200'
                            : 'text-cyan-700 bg-cyan-50 border-cyan-200'
                      }`}>
                        {exp.impact === 'HIGH' ? '🔴 High impact' : exp.impact === 'MEDIUM' ? '🟡 Medium impact' : '🟢 Low impact'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
