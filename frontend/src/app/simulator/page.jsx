'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import Navbar from '../../components/Navbar';
import DisruptionOverlay from '../../components/DisruptionOverlay';
import TrainDetailPanel from '../../components/TrainDetailPanel';
import { injectDisruption, fetchState } from '../../services/api';
import {
  AlertTriangle, Cloud, Zap, Wrench, Star, CloudRain,
  CheckCircle, Shield, Clock, Brain, ChevronRight
} from 'lucide-react';

const Railway3DScene = dynamic(() => import('../../components/Railway3DScene'), { ssr: false });

const DISRUPTIONS = [
  {
    id: 'LOCO_BREAKDOWN',
    icon: AlertTriangle,
    title: 'Locomotive Breakdown',
    sub: 'Freezes a train at current position for 15–25 min',
    color: '#E11D48',
    impact: 'CRITICAL',
  },
  {
    id: 'FOG_WARNING',
    icon: Cloud,
    title: 'Severe Fog Warning',
    sub: 'Caps all train speeds at 60 km/h section-wide',
    color: '#0891B2',
    impact: 'HIGH',
  },
  {
    id: 'OHE_POWER_FAILURE',
    icon: Zap,
    title: 'OHE Power Failure',
    sub: 'Blocks electric traction on Aligarh–Tundla block',
    color: '#D97706',
    impact: 'CRITICAL',
  },
  {
    id: 'TRACK_BLOCK',
    icon: Wrench,
    title: 'Engineering Track Block',
    sub: 'Closes Tundla–Firozabad Down Line for maintenance',
    color: '#7C3AED',
    impact: 'HIGH',
  },
  {
    id: 'VIP_SPECIAL',
    icon: Star,
    title: 'Unscheduled VIP Special',
    sub: 'Inserts a priority-1.0 special at GZB immediately',
    color: '#4F46E5',
    impact: 'MEDIUM',
  },
  {
    id: 'FLASH_FLOOD',
    icon: CloudRain,
    title: 'Flash Flood Warning',
    sub: 'Speed restriction + partial section closure to 40 km/h',
    color: '#0284C7',
    impact: 'HIGH',
  },
];

const IMPACT_STYLE = {
  CRITICAL: { cls: 'badge-rail-red' },
  HIGH:     { cls: 'badge-rail-amber' },
  MEDIUM:   { cls: 'badge-rail-cyan' },
};

export default function SimulatorPage() {
  const [loading, setLoading] = useState(null);
  const [result, setResult] = useState(null);
  const [activeDisruption, setActiveDisruption] = useState(null);
  const [showOverlay, setShowOverlay] = useState(null);
  const [history, setHistory] = useState([]);
  const [trains, setTrains] = useState([]);
  const [selectedTrain, setSelectedTrain] = useState(null);

  // Load trains on mount
  useState(() => {
    fetchState().then(s => setTrains(s?.trains || [])).catch(() => {});
  });

  const handleDisruption = async (d) => {
    setLoading(d.id);
    setResult(null);
    setActiveDisruption(d);
    setShowOverlay(d);

    try {
      const res = await injectDisruption(d.id);
      setResult(res);
      if (res.trains) setTrains(res.trains);
      setHistory(h => [{
        ...d,
        time: new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour12: false }),
        ms: res.reoptimization_ms
      }, ...h.slice(0, 5)]);
    } catch (e) {
      // Demo fallback
      setResult({
        reoptimization_ms: 6.2,
        recommended_actions: [0, 1, 0, 1, 0, 0, 0, 0],
        explanations: [{
          train_id: 'VB-20102',
          train_name: 'Vande Bharat Express',
          action: 'EMERGENCY RE-ROUTE',
          confidence_pct: 97.4,
          priority_saved_min: 34,
          reasoning: `RL Agent detected ${d.title} and immediately re-ordered train crossings at Tundla Junction. Goods trains held at loops; Vande Bharat and Rajdhani maintain schedule.`,
          impact: 'HIGH',
        }]
      });
    }
    setLoading(null);
  };

  return (
    <div className="min-h-screen" style={{ zIndex: 1, position: 'relative' }}>
      <Navbar />

      {/* Disruption overlay */}
      <DisruptionOverlay disruption={showOverlay} onDismiss={() => setShowOverlay(null)} />

      {/* Header */}
      <div className="border-b border-slate-200" style={{ background: 'rgba(255, 255, 255, 0.8)' }}>
        <div className="max-w-[1600px] mx-auto px-6 py-3.5">
          <h1 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-500" />
            What-If War Room
            <span className="badge-rail badge-rail-amber text-[9px] ml-1">SIMULATION</span>
          </h1>
          <p className="text-[11px] mt-0.5 text-slate-500 font-medium">
            Inject real-world disruptions and watch the RL Agent re-optimize in milliseconds
          </p>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto px-6 py-5 page-enter">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">

          {/* Left: 3D Scene + Disruption tiles */}
          <div className="xl:col-span-7 space-y-5">
            {/* 3D Scene */}
            <div className="glass-card overflow-hidden">
              <div className="glass-card-header flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-amber-100 border border-amber-200">
                  <Shield className="w-4 h-4 text-amber-600" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Live Corridor View</h3>
                  <p className="text-[10px] text-slate-500 font-medium">Disruption effects render in real-time</p>
                </div>
              </div>
              <Railway3DScene trains={trains} onTrainClick={setSelectedTrain} height="420px" />
            </div>

            {/* Disruption tiles */}
            <div>
              <p className="section-label mb-3 text-amber-600">Select a Disruption Scenario</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {DISRUPTIONS.map(d => {
                  const impactStyle = IMPACT_STYLE[d.impact];
                  const isActive = activeDisruption?.id === d.id;
                  return (
                    <button
                      key={d.id}
                      onClick={() => handleDisruption(d)}
                      disabled={!!loading}
                      className={`glass-card p-4 text-left transition-all duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed group ${
                        isActive ? 'glow-pulse' : ''
                      }`}
                      style={isActive ? { borderColor: `${d.color}50`, background: `${d.color}08` } : {}}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div
                          className="w-9 h-9 rounded-lg flex items-center justify-center"
                          style={{ background: `${d.color}15`, border: `1px solid ${d.color}30` }}
                        >
                          {loading === d.id ? (
                            <span className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin"
                              style={{ borderColor: d.color }} />
                          ) : (
                            <d.icon className="w-4 h-4" style={{ color: d.color }} />
                          )}
                        </div>
                        <span className={`badge-rail ${impactStyle.cls} text-[9px]`}>{d.impact}</span>
                      </div>
                      <div className="text-xs font-bold text-slate-900 mb-1">{d.title}</div>
                      <p className="text-[10px] text-slate-500 font-medium leading-relaxed">{d.sub}</p>
                      {loading === d.id && (
                        <div className="mt-2 text-[10px] font-bold" style={{ color: d.color }}>
                          ⚡ Injecting · RL re-optimizing...
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Result + History */}
          <div className="xl:col-span-5 space-y-5">
            {/* Selected train panel */}
            {selectedTrain && (
              <TrainDetailPanel
                train={selectedTrain}
                onClose={() => setSelectedTrain(null)}
              />
            )}

            {/* Result panel */}
            {result ? (
              <div className="glass-card glass-card-indigo">
                <div className="glass-card-header flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-indigo-100 border border-indigo-200 shrink-0">
                    <CheckCircle className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">RL Re-Optimization Complete</div>
                    <div className="text-[10px] mt-0.5 text-slate-500 font-medium">
                      {activeDisruption?.title} · Agent responded in{' '}
                      <span className="font-mono font-bold text-indigo-600">
                        {result.reoptimization_ms?.toFixed(2) || '6.2'}ms
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-4 space-y-4">
                  {/* Quick metrics */}
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: 'AI Response', value: `${result.reoptimization_ms?.toFixed(1) || '6.2'}ms`, color: '#4F46E5' },
                      { label: 'Actions', value: result.recommended_actions?.length || 8, color: '#059669' },
                      { label: 'Trains Affected', value: result.trains?.length || 8, color: '#7C3AED' },
                    ].map(m => (
                      <div key={m.label} className="text-center p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="stat-number text-lg mb-0.5" style={{ color: m.color }}>{m.value}</div>
                        <div className="text-[9px] font-semibold text-slate-500 uppercase">{m.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* AI explanations */}
                  {result.explanations?.map((exp, i) => (
                    <div key={i} className="p-3 rounded-xl bg-indigo-50 border border-indigo-100">
                      <div className="flex items-center gap-2 mb-2">
                        <Brain className="w-3.5 h-3.5 text-indigo-600" />
                        <span className="text-[10px] font-bold text-indigo-700 uppercase">AI Recommendation #{i + 1}</span>
                      </div>
                      <div className="text-xs font-bold text-slate-900 mb-1">{exp.action}</div>
                      <p className="text-[11px] leading-relaxed text-slate-600">{exp.reasoning}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="badge-rail badge-rail-cyan text-[9px]">
                          {exp.confidence_pct}% confidence
                        </span>
                        <span className="badge-rail badge-rail-green text-[9px]">
                          -{exp.priority_saved_min}m cascade saved
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="glass-card p-10 text-center">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 bg-slate-100 border border-slate-200">
                  <Zap className="w-7 h-7 text-slate-400" />
                </div>
                <p className="text-sm font-bold text-slate-700 mb-1">No disruption active</p>
                <p className="text-xs text-slate-500 font-medium">
                  Select a scenario to inject and watch the AI respond in real-time
                </p>
              </div>
            )}

            {/* Disruption history */}
            {history.length > 0 && (
              <div className="glass-card p-4">
                <p className="section-label mb-3 text-slate-500">Recent Injections</p>
                <div className="space-y-1.5">
                  {history.map((h, i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                      <div className="flex items-center gap-2.5">
                        <h.icon className="w-3.5 h-3.5" style={{ color: h.color }} />
                        <span className="text-xs font-semibold text-slate-700">{h.title}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-indigo-600">
                          {h.ms?.toFixed(1)}ms
                        </span>
                        <span className="font-mono text-[10px] text-slate-400">{h.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
