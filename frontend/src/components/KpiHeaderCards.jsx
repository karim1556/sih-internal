'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, Clock, Target, Shield, Zap, Activity } from 'lucide-react';

function AnimatedCounter({ value, suffix = '', decimals = 0 }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const num = parseFloat(value) || 0;
    const duration = 1200;
    const start = performance.now();
    const initial = display;
    const animate = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(initial + (num - initial) * eased);
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [value]);
  return <>{decimals > 0 ? display.toFixed(decimals) : Math.round(display)}{suffix}</>;
}

const KPI_CONFIG = [
  {
    key: 'throughput',
    label: 'Trains / Hour',
    sublabel: 'Corridor throughput',
    icon: TrendingUp,
    color: '#6366F1',
    bgColor: '#EEF2FF',
    borderColor: '#C7D2FE',
    getValue: (s, o) => o?.info?.throughput_hr || s?.throughput_hr || 8.8,
    suffix: '',
    decimals: 1,
    getStatus: (v) => v >= 8 ? 'good' : v >= 5 ? 'warn' : 'bad',
    statusText: (v) => v >= 8 ? '▲ High capacity' : v >= 5 ? '▶ Normal' : '▼ Low',
  },
  {
    key: 'delay',
    label: 'Avg Delay',
    sublabel: 'Minutes behind schedule',
    icon: Clock,
    color: '#E11D48',
    bgColor: '#FFF1F2',
    borderColor: '#FECDD3',
    getValue: (s, o) => o?.info?.avg_delay || s?.avg_delay || 4.2,
    suffix: ' min',
    decimals: 1,
    getStatus: (v) => v <= 2 ? 'good' : v <= 5 ? 'warn' : 'bad',
    statusText: (v) => v <= 2 ? '✓ On schedule' : v <= 5 ? '! Minor delays' : '✗ Significant',
  },
  {
    key: 'punctuality',
    label: 'On-Time Rate',
    sublabel: 'Trains arriving on time',
    icon: Target,
    color: '#059669',
    bgColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    getValue: (s, o) => o?.info?.punctuality_pct || 89.5,
    suffix: '%',
    decimals: 1,
    getStatus: (v) => v >= 90 ? 'good' : v >= 75 ? 'warn' : 'bad',
    statusText: (v) => v >= 90 ? '✓ Excellent' : v >= 75 ? '! Acceptable' : '✗ Below target',
  },
  {
    key: 'headway',
    label: 'Safety Margin',
    sublabel: 'Safe gap between trains',
    icon: Shield,
    color: '#0891B2',
    bgColor: '#ECFEFF',
    borderColor: '#A5F3FC',
    getValue: (s, o) => o?.info?.headway_violations === 0 ? 100 : Math.max(0, 100 - (o?.info?.headway_violations || 0) * 10),
    suffix: '%',
    decimals: 0,
    getStatus: (v) => v === 100 ? 'good' : v >= 80 ? 'warn' : 'bad',
    statusText: (v) => v === 100 ? '✓ No violations' : v >= 80 ? '! Minor risk' : '✗ Unsafe',
  },
  {
    key: 'inference',
    label: 'AI Response Time',
    sublabel: 'Time to compute optimal plan',
    icon: Zap,
    color: '#D97706',
    bgColor: '#FFFBEB',
    borderColor: '#FDE68A',
    getValue: (s, o) => o?.inference_ms || 6.2,
    suffix: 'ms',
    decimals: 1,
    getStatus: (v) => v <= 15 ? 'good' : v <= 50 ? 'warn' : 'bad',
    statusText: (v) => v <= 15 ? '✓ Near-instant' : v <= 50 ? '! Acceptable' : '! Slow',
  },
  {
    key: 'active',
    label: 'Active Trains',
    sublabel: 'Currently in corridor',
    icon: Activity,
    color: '#7C3AED',
    bgColor: '#F5F3FF',
    borderColor: '#DDD6FE',
    getValue: (s) => {
      const trains = s?.trains || [];
      return trains.filter(t => t.status === 'RUNNING').length || 8;
    },
    suffix: '',
    decimals: 0,
    getStatus: () => 'good',
    statusText: () => '● Live tracking',
  },
];

const STATUS_COLORS = {
  good: { dot: '#059669', text: '#059669' },
  warn: { dot: '#D97706', text: '#D97706' },
  bad:  { dot: '#E11D48', text: '#E11D48' },
};

export default function KpiHeaderCards({ state, optimizeResult }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
      {KPI_CONFIG.map(kpi => {
        const val = kpi.getValue(state, optimizeResult);
        const status = kpi.getStatus(val);
        const statusColors = STATUS_COLORS[status];
        return (
          <div
            key={kpi.key}
            className="rounded-2xl p-4 border transition-all duration-200 hover:shadow-md"
            style={{ background: kpi.bgColor, borderColor: kpi.borderColor }}
          >
            {/* Icon + status badge */}
            <div className="flex items-start justify-between mb-3">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: `${kpi.color}18`, border: `1.5px solid ${kpi.color}30` }}
              >
                <kpi.icon className="w-4 h-4" style={{ color: kpi.color }} />
              </div>
              <span
                className="text-[9px] font-bold px-1.5 py-0.5 rounded-full whitespace-nowrap"
                style={{
                  background: `${statusColors.dot}15`,
                  color: statusColors.text,
                  border: `1px solid ${statusColors.dot}25`,
                }}
              >
                {kpi.statusText(val)}
              </span>
            </div>

            {/* Big value */}
            <div
              className="text-2xl font-extrabold mb-0.5 font-mono tracking-tight"
              style={{ color: kpi.color }}
            >
              <AnimatedCounter value={val} suffix={kpi.suffix} decimals={kpi.decimals} />
            </div>

            {/* Labels */}
            <div className="text-[11px] font-bold text-slate-700 leading-tight">{kpi.label}</div>
            <div className="text-[10px] text-slate-400 mt-0.5 leading-tight">{kpi.sublabel}</div>
          </div>
        );
      })}
    </div>
  );
}
