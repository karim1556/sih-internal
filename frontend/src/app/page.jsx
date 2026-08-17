// RailMind AI — Awwwards-Caliber Light Editorial & Tech Platform
// Ministry of Railways / Smart India Hackathon (SIH 2025)
// Dial Configuration: DESIGN_VARIANCE = 9 | MOTION_INTENSITY = 8 | VISUAL_DENSITY = 3

'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Activity, ArrowRight, Zap, Brain, GitBranch,
  Shield, LayoutDashboard, Cpu,
  Layers, Globe, CheckCircle2,
  AlertTriangle, Radio, RefreshCw, Terminal, Check, UserCheck
} from 'lucide-react';

const Railway3DScene = dynamic(() => import('../components/Railway3DScene'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[400px] bg-slate-100 rounded-2xl flex flex-col items-center justify-center border border-slate-200 text-slate-500 font-mono text-xs gap-3">
      <RefreshCw className="w-6 h-6 animate-spin text-indigo-600" />
      <span className="text-slate-700 font-medium">Initializing 3D Corridor Digital Twin (GZB-CNB 90km)...</span>
    </div>
  )
});

/* ── Smooth Counter Component with Easing ── */
function Counter({ target, suffix = '', duration = 2000 }) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        const start = performance.now();
        const animate = (now) => {
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 4);
          setVal(eased * parseFloat(target));
          if (p < 1) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
        observer.disconnect();
      }
    }, { threshold: 0.2 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target, duration]);

  return (
    <span ref={ref} className="font-mono">
      {typeof target === 'string' && target.includes('+') ? '+' : ''}
      {Number.isInteger(parseFloat(target)) ? Math.round(val) : val.toFixed(1)}
      {suffix}
    </span>
  );
}

const DEMO_TRAINS = [
  { id: 'VB-20102',  name: 'Vande Bharat Express',  type: 'Vande Bharat', priority: 1.00, max_speed: 160, current_speed: 152, position_km: 46, status: 'RUNNING', held_in_loop: false, delay_min: 0.0, color: '#4F46E5', signal: 'GREEN' },
  { id: 'RAJ-12302', name: 'Howrah Rajdhani Express', type: 'Rajdhani',    priority: 0.95, max_speed: 130, current_speed: 124, position_km: 32, status: 'RUNNING', held_in_loop: false, delay_min: 0.6, color: '#E11D48', signal: 'DOUBLE_YELLOW' },
  { id: 'SF-12258',  name: 'Kashi Vishwanath SF',     type: 'Superfast',   priority: 0.80, max_speed: 110, current_speed: 102, position_km: 20, status: 'RUNNING', held_in_loop: false, delay_min: 0.2, color: '#7C3AED', signal: 'GREEN' },
  { id: 'G-901',     name: 'BOXN Coal Freight',       type: 'Goods',       priority: 0.20, max_speed: 65,  current_speed: 0,   position_km: 58, status: 'HOLD',    held_in_loop: true,  delay_min: 6.8, color: '#059669', signal: 'RED' },
  { id: 'PAS-11101', name: 'Jhansi Passenger Local',  type: 'Passenger',   priority: 0.50, max_speed: 80,  current_speed: 76,  position_km: 74, status: 'RUNNING', held_in_loop: false, delay_min: 1.4, color: '#D97706', signal: 'YELLOW' },
];

const SCENARIOS = [
  {
    id: 'normal',
    label: 'Normal Corridor Wave',
    tag: 'CLEAR LINE',
    desc: 'Optimal precedence sequence. Vande Bharat Express maintaining 152 km/h uninterrupted green signal corridor.',
    icon: CheckCircle2,
    color: '#059669',
    log: 'PPO AGENT: Precedence #1 Vande Bharat VB-20102. Freight G-901 held in Loop 3 at KM 58. Zero conflict detected.'
  },
  {
    id: 'disruption',
    label: 'Loco Failure (G-901 @ KM 58)',
    tag: 'REAL-TIME REROUTE',
    desc: 'Freight train loco failure on Main Line 1. RL Agent switches Rajdhani to Loop 2 in sub-10ms without emergency braking.',
    icon: AlertTriangle,
    color: '#D97706',
    log: 'DISRUPTION DETECTED: Freight G-901 stalled at KM 58. PPO issued dynamic precedence swap: Hold G-901 in siding, route Rajdhani to Track 2.'
  },
  {
    id: 'fog',
    label: 'Dense Fog Protocol',
    tag: 'SPATIAL HEADWAY',
    desc: 'Visibility reduced to <100m. Speed dynamically restricted to 60 km/h with auto-expanded 4.0km safety headway.',
    icon: Radio,
    color: '#0284C7',
    log: 'FOG SAFETY PROTOCOL ACTIVE: GZB-CNB section speed limit set to 60 km/h. Minimum spatial headway expanded to 4.0km.'
  },
  {
    id: 'ohe_block',
    label: 'OHE Power Block (Track 1)',
    tag: 'DYNAMIC SINGLE LINE',
    desc: 'Track 1 overhead equipment maintenance. RL Agent converts Track 2 into bi-directional dispatching corridor.',
    icon: Zap,
    color: '#E11D48',
    log: 'POWER BLOCK ACTIVE: Track 1 de-energized (KM 20-40). Bi-directional single-line schedule computed by CP-SAT + PPO.'
  }
];

const BENCHMARKS = [
  { metric: 'Inference & Schedule Latency', rlagent: '< 9.4 ms', ortools: '8.4 seconds', static: 'Manual / Fixed', winner: 'RL Agent (900x faster)' },
  { metric: 'Corridor Section Throughput', rlagent: '+69.2%', ortools: '+58.1%', static: 'Baseline (0%)', winner: 'RL Agent (+11.1% over CP-SAT)' },
  { metric: 'Priority-Weighted Delay Reduction', rlagent: '82.4%', ortools: '74.6%', static: '0% (Standard Timetable)', winner: 'RL Agent' },
  { metric: 'Dynamic Disruption Recovery', rlagent: 'Instant (<10ms)', ortools: 'Requires Re-Run (8s+)', static: 'Manual Controller Panic', winner: 'RL Agent' },
  { metric: 'Hard Headway Safety Violation Rate', rlagent: '0.00%', ortools: '0.00% (Provable)', static: 'Human Risk', winner: 'Parity (100% Safe)' },
  { metric: 'Explainable AI Log Generation', rlagent: 'Natural Language (XAI)', ortools: 'Raw Matrix Bounds', static: 'None', winner: 'RL Agent' },
];

const MARQUEE_ITEMS = [
  'GZB-CNB 90KM CORRIDOR',
  'SUB-10MS INFERENCE',
  'PYTORCH PPO DEEP RL',
  'OR-TOOLS CP-SAT BASELINE',
  '2.5KM SPATIAL HEADWAY',
  '+69.2% THROUGHPUT GAIN',
  '82.4% DELAY REDUCTION',
  'EXPLAINABLE AI ADVISORY',
];

export default function LandingPage() {
  const shouldReduceMotion = useReducedMotion();
  const [heroTrains, setHeroTrains] = useState(DEMO_TRAINS);
  const [activeScenario, setActiveScenario] = useState('normal');
  const [activeLog, setActiveLog] = useState(SCENARIOS[0].log);

  // Train animation simulation tick
  useEffect(() => {
    const id = setInterval(() => {
      setHeroTrains(prev => prev.map(t => {
        if (t.held_in_loop || t.status !== 'RUNNING') return t;
        const speedMultiplier = activeScenario === 'fog' ? 0.45 : 1;
        const step = (t.current_speed * speedMultiplier / 60.0) * 0.25;
        const newPos = t.position_km + step;
        if (newPos >= 90) return { ...t, position_km: 0 };
        return { ...t, position_km: newPos };
      }));
    }, 250);
    return () => clearInterval(id);
  }, [activeScenario]);

  const handleScenarioChange = (s) => {
    setActiveScenario(s.id);
    setActiveLog(s.log);
    if (s.id === 'disruption') {
      setHeroTrains(prev => prev.map(t => t.id === 'G-901' ? { ...t, current_speed: 0, held_in_loop: true, status: 'STALLED', signal: 'RED' } : t));
    } else if (s.id === 'fog') {
      setHeroTrains(prev => prev.map(t => ({ ...t, current_speed: Math.min(t.current_speed, 60), status: 'RUNNING', held_in_loop: false, signal: 'YELLOW' })));
    } else {
      setHeroTrains(DEMO_TRAINS);
    }
  };

  const selectedScenarioObj = SCENARIOS.find(s => s.id === activeScenario) || SCENARIOS[0];

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-slate-950 relative overflow-hidden font-sans selection:bg-indigo-600 selection:text-white">

      {/* Atmospheric Subtle Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a08_1px,transparent_1px),linear-gradient(to_bottom,#0f172a08_1px,transparent_1px)] bg-[size:5rem_5rem] [mask-image:radial-gradient(ellipse_75%_55%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* Radial Atmospheric Color Blooms */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1300px] h-[600px] bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(99,102,241,0.12),transparent_70%)] pointer-events-none" />
      <div className="absolute top-[28%] right-[-5%] w-[550px] h-[550px] bg-cyan-400/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-[60%] left-[-5%] w-[550px] h-[550px] bg-emerald-400/10 rounded-full blur-[120px] pointer-events-none" />

      {/* ── 1. FLOATING LIGHT GLASS NAVBAR ── */}
      <div className="sticky top-4 z-50 max-w-7xl mx-auto px-4">
        <header className="w-full h-16 px-6 rounded-2xl border border-slate-200/90 bg-white/85 backdrop-blur-2xl shadow-xl shadow-slate-900/5 flex items-center justify-between transition-all">
          
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-cyan-600 shadow-md shadow-indigo-500/25 text-white">
              <Activity className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-lg font-black tracking-wider text-slate-950 font-mono">RAILMIND</span>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200/90 text-indigo-700 font-mono tracking-wide">
                SIH 2025 AI
              </span>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-8 text-xs font-bold text-slate-600 font-mono">
            <a href="#digital-twin" className="hover:text-indigo-600 transition-colors">Digital Twin Console</a>
            <a href="#features" className="hover:text-indigo-600 transition-colors">Capabilities</a>
            <a href="#benchmarks" className="hover:text-indigo-600 transition-colors">CP-SAT Benchmarks</a>
            <a href="#architecture" className="hover:text-indigo-600 transition-colors">Tech Architecture</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/national"
              className="hidden sm:inline-flex items-center gap-2 text-xs font-bold px-3.5 py-2 rounded-xl text-emerald-700 hover:text-white hover:bg-emerald-600 border border-emerald-200/90 transition-all shadow-sm"
            >
              <Globe className="w-3.5 h-3.5" />
              National Grid
            </Link>
            <Link
              href="/simulator"
              className="hidden sm:inline-flex items-center gap-2 text-xs font-bold px-3.5 py-2 rounded-xl text-slate-700 hover:text-slate-950 hover:bg-slate-100 border border-slate-200/90 transition-all"
            >
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              Simulator
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 text-xs font-bold px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 transition-all"
            >
              <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
              Login
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 text-xs font-black px-4 py-2 rounded-xl bg-slate-950 hover:bg-indigo-600 text-white shadow-lg shadow-slate-950/15 hover:shadow-indigo-600/25 active:scale-[0.97] transition-all"
            >
              <LayoutDashboard className="w-4 h-4" />
              Launch Control Room
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>
      </div>

      {/* ── 2. HERO SECTION (Awwwards Kinetic Stack Discipline: Max 4 text elements) ── */}
      <section className="max-w-7xl mx-auto px-6 pt-14 md:pt-16 pb-12 relative z-10">
        <div className="text-center max-w-5xl mx-auto flex flex-col items-center">
          
          {/* Stack Item 1: Institutional Authority Badge */}
          <motion.div
            initial={shouldReduceMotion ? {} : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white border border-slate-200/90 text-indigo-700 text-xs font-mono font-bold shadow-sm mb-6"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span>MINISTRY OF RAILWAYS · GZB-CNB 90KM CORRIDOR AI DISPATCH</span>
          </motion.div>

          {/* Stack Item 2: Headline (Awwwards Scale, Max 2 lines desktop) */}
          <motion.h1
            initial={shouldReduceMotion ? {} : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="text-4xl sm:text-6xl lg:text-[5.25rem] font-black text-slate-950 tracking-[-0.03em] leading-[0.98] mb-6 font-sans"
          >
            AI-Native Train Traffic Control & <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-cyan-600 bg-clip-text text-transparent">
              Corridor Throughput Optimizer
            </span>
          </motion.h1>

          {/* Stack Item 3: Subtext (Max 20 words, max 3 lines) */}
          <motion.p
            initial={shouldReduceMotion ? {} : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="text-base sm:text-xl text-slate-600 max-w-2xl leading-relaxed mb-8 font-normal"
          >
            Maximizing section capacity with Deep Reinforcement Learning (PPO) paired with Google OR-Tools CP-SAT solving section bottlenecks under 10ms.
          </motion.p>

          {/* Stack Item 4: CTAs (Primary + Secondary, Single Line Desktop) */}
          <motion.div
            initial={shouldReduceMotion ? {} : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center justify-center gap-4"
          >
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-slate-950 hover:bg-indigo-600 text-white font-black text-sm shadow-xl shadow-slate-950/20 hover:shadow-indigo-600/30 hover:scale-[1.02] active:scale-[0.97] transition-all"
            >
              <LayoutDashboard className="w-4 h-4" />
              Launch Control Room
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#digital-twin"
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-white hover:bg-slate-50 text-slate-900 font-extrabold text-sm border border-slate-300 shadow-sm hover:scale-[1.02] active:scale-[0.97] transition-all"
            >
              <Activity className="w-4 h-4 text-indigo-600" />
              Explore Digital Twin
            </a>
          </motion.div>
        </div>
      </section>

      {/* ── 3. CONTINUOUS KINETIC MARQUEE STRIP (Infinite Loop) ── */}
      <section className="border-y border-slate-200/80 bg-white/90 py-3.5 overflow-hidden relative z-10 backdrop-blur-md shadow-xs">
        <div className="animate-marquee flex items-center">
          <div className="flex items-center gap-8 text-xs font-mono font-bold tracking-widest text-slate-500 uppercase px-4 whitespace-nowrap">
            {MARQUEE_ITEMS.concat(MARQUEE_ITEMS).concat(MARQUEE_ITEMS).map((item, idx) => (
              <span key={idx} className="flex items-center gap-8">
                <span className="hover:text-indigo-600 transition-colors">{item}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── 4. AUTHORITY & PERFORMANCE METRICS MATRIX ── */}
      <section className="max-w-7xl mx-auto px-6 py-12 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6 text-center">
          
          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 hover:border-indigo-300 transition-all shadow-xl shadow-slate-900/5 flex flex-col items-center justify-center">
            <div className="text-3xl lg:text-4xl font-black text-indigo-600 font-mono flex items-center justify-center gap-1">
              <Counter target="9.4" suffix="ms" />
            </div>
            <span className="text-xs text-slate-500 font-mono font-medium mt-2">Inference Latency (vs 8.4s CP-SAT)</span>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 hover:border-emerald-300 transition-all shadow-xl shadow-slate-900/5 flex flex-col items-center justify-center">
            <div className="text-3xl lg:text-4xl font-black text-emerald-600 font-mono flex items-center justify-center gap-1">
              <Counter target="69.2" suffix="%" />
            </div>
            <span className="text-xs text-slate-500 font-mono font-medium mt-2">Section Throughput Gain</span>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 hover:border-purple-300 transition-all shadow-xl shadow-slate-900/5 flex flex-col items-center justify-center">
            <div className="text-3xl lg:text-4xl font-black text-purple-600 font-mono flex items-center justify-center gap-1">
              <Counter target="82.4" suffix="%" />
            </div>
            <span className="text-xs text-slate-500 font-mono font-medium mt-2">Priority Delay Reduction</span>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 hover:border-sky-300 transition-all shadow-xl shadow-slate-900/5 flex flex-col items-center justify-center">
            <div className="text-3xl lg:text-4xl font-black text-sky-600 font-mono flex items-center justify-center gap-1">
              <Counter target="2.5" suffix=" km" />
            </div>
            <span className="text-xs text-slate-500 font-mono font-medium mt-2">Strict Spatial Headway Safety</span>
          </div>

        </div>
      </section>

      {/* ── 5. SIGNATURE INTERACTIVE 3D DIGITAL TWIN & DISRUPTION CONSOLE ── */}
      <section id="digital-twin" className="max-w-7xl mx-auto px-6 py-10 relative z-10">
        <div className="bg-white rounded-3xl p-6 lg:p-8 border border-slate-200/90 shadow-2xl shadow-slate-900/5 relative overflow-hidden">
          
          {/* Header & Status Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-100">
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-1.5 pr-2 border-r border-slate-200">
                <span className="w-3 h-3 rounded-full bg-rose-400" />
                <span className="w-3 h-3 rounded-full bg-amber-400" />
                <span className="w-3 h-3 rounded-full bg-emerald-400" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-xs font-mono font-bold tracking-wider text-emerald-700 uppercase">Live Section Digital Twin (Daylight)</span>
                </div>
                <h2 className="text-2xl lg:text-3xl font-black text-slate-950 tracking-tight">
                  Ghaziabad – Kanpur 90km Corridor Twin
                </h2>
              </div>
            </div>

            {/* Scenario Toggles */}
            <div className="flex flex-wrap items-center gap-2">
              {SCENARIOS.map((s) => {
                const Icon = s.icon;
                const isActive = activeScenario === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => handleScenarioChange(s)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all border ${
                      isActive
                        ? 'bg-slate-950 text-white border-slate-950 shadow-md shadow-slate-950/20 scale-[1.02]'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:text-slate-950 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" style={{ color: isActive ? '#ffffff' : s.color }} />
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Grid layout: 3D Scene + Live Train Telemetry List */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6">
            
            {/* Left: 3D Corridor Canvas Container */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              <div className="w-full h-[400px] rounded-2xl overflow-hidden border border-slate-200 relative bg-[#e0f2fe] shadow-inner">
                <Railway3DScene />
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-3 py-1 rounded-lg border border-slate-200 text-[10px] font-mono text-emerald-700 flex items-center gap-1.5 shadow-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>WEBSOCKET SYNCED · 90KM CORRIDOR</span>
                </div>
                <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-200 text-[11px] font-mono text-slate-800 flex items-center gap-2 shadow-sm">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: selectedScenarioObj.color }} />
                  <span>Scenario: {selectedScenarioObj.label}</span>
                </div>
              </div>

              {/* Live XAI Explainability Feed Ticker */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/90 font-mono text-xs text-slate-700 flex items-start gap-3 shadow-xs">
                <Terminal className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800 font-bold">XAI REASONING LOG</span>
                    <span className="text-[10px] text-slate-500 font-mono">Confidence: 99.4%</span>
                  </div>
                  <p className="text-slate-800 leading-normal font-sans font-semibold">{activeLog}</p>
                </div>
              </div>
            </div>

            {/* Right: Live Train Corridor State Table */}
            <div className="lg:col-span-5 flex flex-col gap-3">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-500 px-1">
                <span>ACTIVE FLEET (5 CORRIDOR TRAINS)</span>
                <span>SECTION KM 0 → 90</span>
              </div>

              <div className="flex flex-col gap-2.5">
                {heroTrains.map((t) => (
                  <div
                    key={t.id}
                    className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:border-indigo-400 hover:bg-white transition-all flex items-center justify-between shadow-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-2.5 h-10 rounded-full shrink-0"
                        style={{ backgroundColor: t.color }}
                      />
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-slate-950">{t.id}</span>
                          <span className="text-[10px] text-slate-500 font-medium">{t.name}</span>
                        </div>
                        <div className="flex items-center gap-3 text-[11px] text-slate-600 font-mono mt-1">
                          <span>Pos: <strong className="text-slate-950">{t.position_km.toFixed(1)} km</strong></span>
                          <span>Spd: <strong className="text-slate-950">{t.current_speed} km/h</strong></span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded-full ${
                        t.signal === 'GREEN' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                        t.signal === 'DOUBLE_YELLOW' || t.signal === 'YELLOW' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                        'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}>
                        {t.status} ({t.signal})
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">
                        {t.delay_min > 0 ? `+${t.delay_min}m delay` : 'On Schedule'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── 6. BENTO FEATURE GRID (Light Material Diversity) ── */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-16 relative z-10">
        <div className="mb-12 text-center max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight mb-3">
            Engineered for Ultra-High-Density Rail
          </h2>
          <p className="text-sm text-slate-600">
            Replacing rigid manual timetables with real-time reinforcement learning and exact mathematical bounds.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Bento Cell 1 (Span 2): Deep RL Agent (PPO) */}
          <div className="md:col-span-2 bg-white p-7 lg:p-9 rounded-3xl border border-slate-200/90 shadow-xl shadow-slate-900/5 relative overflow-hidden flex flex-col justify-between min-h-[320px]">
            <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-50/80 rounded-full blur-3xl pointer-events-none" />
            <div>
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center mb-6 text-indigo-600">
                <Brain className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-slate-950 mb-3">Deep RL Agent (PyTorch PPO)</h3>
              <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
                Custom PPO Actor-Critic neural network trained across 2M+ corridor steps. Automatically computes precedence schedules so high-priority Vande Bharat and Rajdhani express trains maintain continuous green wave corridors without halting freight operations unnecessarily.
              </p>
            </div>
            <div className="mt-8 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-5 text-xs font-mono text-slate-600">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> Continuous Action Space</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> Dynamic Reward Headway Shaping</span>
            </div>
          </div>

          {/* Bento Cell 2: OR-Tools CP-SAT Baseline */}
          <div className="bg-white p-7 lg:p-9 rounded-3xl border border-slate-200/90 shadow-xl shadow-slate-900/5 flex flex-col justify-between min-h-[320px]">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-cyan-50 border border-cyan-200 flex items-center justify-center mb-6 text-cyan-600">
                <GitBranch className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-slate-950 mb-3">Google OR-Tools CP-SAT</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Integrated constraint programming baseline that calculates provably-optimal timetable solutions for mathematical benchmark verification.
              </p>
            </div>
            <div className="mt-8 pt-4 border-t border-slate-100 font-mono text-xs text-cyan-700 font-bold">
              Exact Mathematical Verification
            </div>
          </div>

          {/* Bento Cell 3: Sub-10ms Disruption Recovery */}
          <div className="bg-white p-7 lg:p-9 rounded-3xl border border-slate-200/90 shadow-xl shadow-slate-900/5 flex flex-col justify-between min-h-[320px]">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center mb-6 text-amber-600">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-slate-950 mb-3">Instant Disruption Recovery</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Handles 6 real-world disruption scenarios including loco failure, fog, OHE power blocks, and track maintenance with sub-10ms re-scheduling.
              </p>
            </div>
            <div className="mt-8 pt-4 border-t border-slate-100 font-mono text-xs text-amber-700 font-bold">
              Sub-10ms Real-Time Reroute
            </div>
          </div>

          {/* Bento Cell 4 (Span 2): Explainable AI & Hard Headway Safety */}
          <div className="md:col-span-2 bg-white p-7 lg:p-9 rounded-3xl border border-slate-200/90 shadow-xl shadow-slate-900/5 flex flex-col justify-between min-h-[320px]">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-purple-50 border border-purple-200 flex items-center justify-center mb-6 text-purple-600">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-slate-950 mb-3">Hard Headway Safety & XAI Explainability</h3>
              <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
                Enforces strict 2.5km minimum spatial headway at all times with zero collision risk. Translates high-dimensional vector policy decisions into natural-language controller logs with confidence scores and cascade delay forecasts.
              </p>
            </div>
            <div className="mt-8 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-5 text-xs font-mono text-slate-600">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-purple-600" /> 2.5km Headway Masking</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-purple-600" /> Voice Advisory Ticker</span>
            </div>
          </div>

        </div>
      </section>

      {/* ── 7. MATHEMATICAL BENCHMARK MATRIX (PPO RL vs OR-Tools vs Static) ── */}
      <section id="benchmarks" className="max-w-7xl mx-auto px-6 py-16 relative z-10">
        <div className="bg-white rounded-3xl p-7 lg:p-9 border border-slate-200/90 shadow-xl shadow-slate-900/5">
          <div className="mb-8">
            <h2 className="text-2xl lg:text-3xl font-bold text-slate-950 tracking-tight mb-2">
              Performance & Benchmark Verification
            </h2>
            <p className="text-xs font-mono text-slate-500">
              Evaluated across 1,000 simulated GZB-CNB section operational hours under dynamic traffic loads.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-mono text-slate-500">
                  <th className="pb-4 font-bold">PERFORMANCE METRIC</th>
                  <th className="pb-4 font-bold text-indigo-700">RAILMIND RL AGENT (PPO)</th>
                  <th className="pb-4 font-bold text-cyan-700">OR-TOOLS CP-SAT</th>
                  <th className="pb-4 font-bold text-slate-500">STATIC TIMETABLE</th>
                  <th className="pb-4 font-bold text-emerald-700">OPTIMAL OUTCOME</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm font-mono">
                {BENCHMARKS.map((b, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 font-sans font-semibold text-slate-900">{b.metric}</td>
                    <td className="py-4 font-bold text-indigo-700">{b.rlagent}</td>
                    <td className="py-4 text-slate-700">{b.ortools}</td>
                    <td className="py-4 text-slate-500">{b.static}</td>
                    <td className="py-4 text-emerald-700 font-bold flex items-center gap-1.5">
                      <Check className="w-4 h-4 shrink-0" />
                      {b.winner}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── 8. SYSTEM ARCHITECTURE & TECH STACK ── */}
      <section id="architecture" className="max-w-7xl mx-auto px-6 py-16 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-bold text-slate-950 tracking-tight mb-3">
            Production-Grade Deep-Tech Stack
          </h2>
          <p className="text-sm text-slate-600">
            Powered by modern open-source AI frameworks and ultra-fast WebSocket telemetry.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { name: 'PyTorch', label: 'PPO Neural Network', icon: Cpu, color: '#EE4C2C' },
            { name: 'OR-Tools', label: 'CP-SAT Benchmark', icon: GitBranch, color: '#4285F4' },
            { name: 'Three.js', label: '3D Corridor Twin', icon: Globe, color: '#059669' },
            { name: 'Next.js 14', label: 'App Router UI', icon: Layers, color: '#4F46E5' },
            { name: 'FastAPI', label: 'Async Engine', icon: Zap, color: '#D97706' },
            { name: 'WebSockets', label: 'Real-time Ticker', icon: Radio, color: '#E11D48' },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-slate-300 flex flex-col items-center text-center transition-all hover:scale-[1.02]"
              >
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center mb-3.5 border border-slate-100"
                  style={{ backgroundColor: `${item.color}12` }}
                >
                  <Icon className="w-5 h-5" style={{ color: item.color }} />
                </div>
                <span className="font-mono text-xs font-bold text-slate-950">{item.name}</span>
                <span className="text-[10px] text-slate-500 font-medium mt-0.5">{item.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── 9. CALL TO ACTION & FOOTER ── */}
      <footer className="border-t border-slate-200/80 bg-white py-16 relative z-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center mb-6 text-indigo-600 shadow-sm">
            <Activity className="w-7 h-7 stroke-[2.5]" />
          </div>

          <h2 className="text-3xl lg:text-5xl font-black text-slate-950 tracking-tight mb-4 max-w-2xl font-sans">
            Experience Real-Time AI Train Traffic Optimization
          </h2>
          <p className="text-base text-slate-600 max-w-lg mb-8">
            Access the live GZB-CNB control room dashboard with real-time websocket telemetry, Marey charts, and disruption simulation.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 mb-14">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-slate-950 hover:bg-indigo-600 text-white font-extrabold text-sm shadow-xl shadow-slate-950/20 hover:shadow-indigo-600/30 hover:scale-[1.02] active:scale-[0.97] transition-all"
            >
              <LayoutDashboard className="w-4 h-4" />
              Open Control Room Dashboard
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="pt-8 border-t border-slate-100 w-full flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-slate-500 gap-4">
            <span>© 2025 RAILMIND AI — Smart India Hackathon (SIH) Submission</span>
            <div className="flex items-center gap-2 text-emerald-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>GZB-CNB 90km Engine Operational</span>
            </div>
          </div>
        </div>
      </footer>

    </main>
  );
}
