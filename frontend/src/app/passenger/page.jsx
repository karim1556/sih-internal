'use client';

import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import { Monitor, Clock, Train, Smartphone, Volume2, ShieldCheck, RefreshCw } from 'lucide-react';
import { fetchState } from '../../services/api';

const STATIONS = [
  { id: 'ALJN', name: 'Aligarh Junction' },
  { id: 'CNB', name: 'Kanpur Central' },
  { id: 'GZB', name: 'Ghaziabad Junction' },
  { id: 'TDL', name: 'Tundla Junction' }
];

export default function PassengerPage() {
  const [activeTab, setActiveTab] = useState('LED_BOARD');
  const [selectedStation, setSelectedStation] = useState('ALJN');
  const [state, setState] = useState(null);
  const [announcementPlayed, setAnnouncementPlayed] = useState(false);

  const loadData = async () => {
    try {
      const s = await fetchState();
      setState(s);
    } catch (e) {
      console.error('[Passenger Page] Fetch error:', e);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 3000);
    return () => clearInterval(interval);
  }, []);

  const trains = state?.trains || [];
  const getPlatform = (index) => `PF ${(index % 4) + 1}`;
  const getDelayBadge = (delay) => {
    if (!delay || delay <= 0.5) {
      return <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg font-mono text-xs font-bold">ON TIME</span>;
    }
    return <span className="px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-lg font-mono text-xs font-bold">{delay.toFixed(1)}m LATE</span>;
  };

  const handlePlayAnnouncement = () => {
    setAnnouncementPlayed(true);
    setTimeout(() => setAnnouncementPlayed(false), 4000);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-950 font-sans selection:bg-indigo-600 selection:text-white">
      <Navbar />

      {/* Header Bar */}
      <div className="bg-white/90 border-b border-slate-200/80 backdrop-blur-2xl px-8 py-4 flex flex-wrap justify-between items-center gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-cyan-50 text-cyan-600 rounded-xl border border-cyan-200 shadow-sm">
            <Monitor className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              INDIAN RAILWAYS — NATIONAL TRAIN ENQUIRY SYSTEM (NTES)
            </h1>
            <p className="text-xs text-slate-500 font-mono">Public Passenger Information LED Display Board & TTE Mobile Console</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
            <button
              onClick={() => setActiveTab('LED_BOARD')}
              className={`px-4 py-2 text-xs font-extrabold rounded-xl transition-all ${activeTab === 'LED_BOARD' ? 'bg-white text-indigo-600 shadow-sm border border-slate-200' : 'text-slate-600 hover:text-slate-900'}`}
            >
              Public LED Board
            </button>
            <button
              onClick={() => setActiveTab('TTE_MOBILE')}
              className={`px-4 py-2 text-xs font-extrabold rounded-xl transition-all ${activeTab === 'TTE_MOBILE' ? 'bg-white text-indigo-600 shadow-sm border border-slate-200' : 'text-slate-600 hover:text-slate-900'}`}
            >
              TTE Portal
            </button>
          </div>
        </div>
      </div>

      {/* Main Workspace Body */}
      <div className="max-w-7xl mx-auto px-8 py-8 space-y-6">
        {activeTab === 'LED_BOARD' ? (
          <div className="space-y-6">
            {/* Controls Bar */}
            <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200/80 shadow-md shadow-slate-900/5">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-indigo-600 animate-spin" />
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono">Select Station Enquiry:</span>
                <select
                  value={selectedStation}
                  onChange={(e) => setSelectedStation(e.target.value)}
                  className="bg-slate-50 text-indigo-700 font-bold text-sm px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  {STATIONS.map(s => <option key={s.id} value={s.id}>{s.name} ({s.id})</option>)}
                </select>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handlePlayAnnouncement}
                  className="px-4 py-2.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-sm"
                >
                  <Volume2 className="w-4 h-4 text-amber-600" />
                  {announcementPlayed ? 'Playing Station PA Announcement...' : 'Simulate PA Announcement'}
                </button>
                <div className="text-xs font-mono text-cyan-700 bg-cyan-50 px-4 py-2.5 rounded-xl border border-cyan-200 flex items-center gap-1.5 font-bold shadow-sm">
                  <ShieldCheck className="w-4 h-4 text-cyan-600" />
                  RAILMIND AI Live Stream Connected
                </div>
              </div>
            </div>

            {/* Official Station LED Display Board */}
            <div className="bg-slate-950 border-2 border-indigo-500/40 rounded-3xl p-8 shadow-2xl shadow-indigo-500/10 font-mono space-y-6">
              <div className="text-center border-b border-indigo-500/30 pb-4">
                <h2 className="text-amber-400 font-black text-3xl tracking-widest uppercase drop-shadow-[0_0_12px_rgba(251,191,36,0.6)]">
                  WELCOME TO {STATIONS.find(s=>s.id===selectedStation)?.name.toUpperCase()}
                </h2>
                <p className="text-cyan-400 text-xs mt-1.5 tracking-wider font-semibold">LIVE TRAIN ARRIVAL & DEPARTURE DISPLAY BOARD — AUTOMATIC AI FEED</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-cyan-400 border-b border-indigo-500/30 text-xs uppercase tracking-wider">
                      <th className="pb-3">Train No & Name</th>
                      <th className="pb-3">Type</th>
                      <th className="pb-3">Speed</th>
                      <th className="pb-3">Platform</th>
                      <th className="pb-3">Operational Status</th>
                      <th className="pb-3 text-right">Punctuality</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {trains.map((t, idx) => (
                      <tr key={t.id} className="hover:bg-cyan-950/30 transition-colors text-slate-200">
                        <td className="py-4 font-bold text-cyan-200 flex items-center gap-2.5">
                          <Train className="w-4 h-4 text-amber-400 shrink-0" />
                          <span className="text-amber-300 font-mono text-sm">{t.id}</span> — {t.name}
                        </td>
                        <td className="py-4 text-slate-400">{t.type || 'Express'}</td>
                        <td className="py-4 text-emerald-400 font-semibold">{t.current_speed || t.max_speed || 110} km/h</td>
                        <td className="py-4 font-black text-amber-300 text-base">{getPlatform(idx)}</td>
                        <td className="py-4">
                          {t.held_in_loop ? (
                            <span className="px-2.5 py-1 bg-amber-500/20 text-amber-300 rounded-lg text-xs font-semibold border border-amber-500/30">Diverted to Loop Line</span>
                          ) : (
                            <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 rounded-lg text-xs font-semibold border border-emerald-500/30">Main Line Green Aspect</span>
                          )}
                        </td>
                        <td className="py-4 text-right">{getDelayBadge(t.delay_min || 0)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          /* TTE Portal View */
          <div className="space-y-4 font-sans">
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-md shadow-slate-900/5 flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-200">
                  <Smartphone className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 tracking-tight">TTE & Onboard Staff Mobile Console</h3>
                  <p className="text-xs text-slate-500 font-medium">Live section advisory for passenger coach assistance & ticket inspection</p>
                </div>
              </div>
              <div className="text-xs text-emerald-800 font-mono bg-emerald-50 px-4 py-2.5 rounded-xl border border-emerald-200 font-extrabold shadow-sm">
                Duty Status: ACTIVE
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {trains.slice(0, 6).map((t, idx) => (
                <div key={t.id} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-md shadow-slate-900/5 space-y-3.5 hover:border-indigo-400 transition-all">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <div>
                      <div className="font-black text-slate-900 text-sm tracking-tight">{t.name}</div>
                      <div className="text-xs text-slate-500 font-mono">{t.id} • {t.type}</div>
                    </div>
                    <span className="text-xs text-amber-700 font-mono font-black px-3 py-1 bg-amber-50 rounded-lg border border-amber-200">{getPlatform(idx)}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-700 font-mono">
                    <div>Coach Count: <strong className="text-slate-950 font-bold">22 Rakes</strong></div>
                    <div>Speed: <strong className="text-emerald-700 font-bold">{t.current_speed || 110} km/h</strong></div>
                    <div>Position: <strong className="text-indigo-700 font-bold">KM {t.position_km ? t.position_km.toFixed(1) : '12.0'}</strong></div>
                    <div>Delay: <strong className="text-amber-700 font-bold">{t.delay_min ? t.delay_min.toFixed(1) : '0.0'}m</strong></div>
                  </div>

                  <div className="text-xs text-emerald-800 font-mono bg-slate-50 p-3 rounded-xl border border-slate-200 flex justify-between font-semibold">
                    <span>Signal Clearance: NOMINAL</span>
                    <span className="text-slate-500">Section: GZB-CNB</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
