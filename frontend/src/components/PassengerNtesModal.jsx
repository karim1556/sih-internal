'use client';
import { useState } from 'react';
import { Monitor, Clock, Train, AlertCircle, CheckCircle, Smartphone, UserCheck, RefreshCw, Volume2, ShieldCheck } from 'lucide-react';

const STATIONS = [
  { id: 'ALJN', name: 'Aligarh Junction' },
  { id: 'CNB', name: 'Kanpur Central' },
  { id: 'GZB', name: 'Ghaziabad Junction' },
  { id: 'TDL', name: 'Tundla Junction' }
];

export default function PassengerNtesModal({ isOpen, onClose, trains = [] }) {
  const [activeTab, setActiveTab] = useState('LED_BOARD');
  const [selectedStation, setSelectedStation] = useState('ALJN');
  const [announcementPlayed, setAnnouncementPlayed] = useState(false);

  if (!isOpen) return null;

  const getPlatform = (index) => `PF ${(index % 4) + 1}`;
  const getDelayBadge = (delay) => {
    if (!delay || delay <= 0.5) {
      return <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded font-mono text-xs">ON TIME</span>;
    }
    return <span className="px-2.5 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded font-mono text-xs">{delay.toFixed(1)}m LATE</span>;
  };

  const handlePlayAnnouncement = () => {
    setAnnouncementPlayed(true);
    setTimeout(() => setAnnouncementPlayed(false), 4000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-950 border border-cyan-500/40 rounded-2xl w-full max-w-5xl overflow-hidden shadow-2xl">
        {/* Top Header */}
        <div className="bg-slate-900 border-b border-slate-800 p-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-cyan-500/20 text-cyan-400 rounded-lg border border-cyan-500/30">
              <Monitor className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-cyan-300 flex items-center gap-2">
                INDIAN RAILWAYS — NATIONAL TRAIN ENQUIRY SYSTEM (NTES)
              </h2>
              <p className="text-xs text-slate-400 font-mono">Real-Time Passenger Digital Information & TTE Mobile Portal</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex bg-slate-800 p-1 rounded-lg border border-slate-700">
              <button
                onClick={() => setActiveTab('LED_BOARD')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${activeTab === 'LED_BOARD' ? 'bg-cyan-500 text-black shadow-md' : 'text-slate-400 hover:text-white'}`}
              >
                Station Board
              </button>
              <button
                onClick={() => setActiveTab('TTE_MOBILE')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${activeTab === 'TTE_MOBILE' ? 'bg-cyan-500 text-black shadow-md' : 'text-slate-400 hover:text-white'}`}
              >
                TTE Portal
              </button>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white px-3 py-1.5 text-sm rounded-lg bg-slate-800 hover:bg-slate-700">Close</button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 max-h-[80vh] overflow-y-auto font-sans space-y-6">
          {activeTab === 'LED_BOARD' ? (
            <div className="space-y-6">
              {/* Station Filter & Audio Announcement Controls */}
              <div className="flex justify-between items-center bg-slate-900/80 p-4 rounded-xl border border-slate-800">
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-cyan-400 animate-spin" />
                  <span className="text-sm font-semibold text-slate-200">Live Station Enquiry:</span>
                  <select
                    value={selectedStation}
                    onChange={(e) => setSelectedStation(e.target.value)}
                    className="bg-slate-800 text-cyan-300 font-bold text-sm px-3 py-1.5 rounded-lg border border-slate-700 focus:outline-none"
                  >
                    {STATIONS.map(s => <option key={s.id} value={s.id}>{s.name} ({s.id})</option>)}
                  </select>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={handlePlayAnnouncement}
                    className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    {announcementPlayed ? 'Playing Station PA Announcement...' : 'Simulate PA Announcement'}
                  </button>
                  <div className="text-xs font-mono text-cyan-400 bg-cyan-950/40 px-3 py-1 rounded-full border border-cyan-800/50 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                    RAIL-OPT AI Live Stream Connected
                  </div>
                </div>
              </div>

              {/* Station LED Display Board (Indian Railways LED Look) */}
              <div className="bg-slate-950 border-2 border-cyan-500/50 rounded-xl p-5 shadow-[0_0_35px_rgba(6,182,212,0.18)] font-mono space-y-4">
                <div className="text-center border-b border-cyan-500/30 pb-4">
                  <h3 className="text-amber-400 font-extrabold text-2xl tracking-widest uppercase drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]">
                    WELCOME TO {STATIONS.find(s=>s.id===selectedStation)?.name.toUpperCase()}
                  </h3>
                  <p className="text-cyan-400 text-xs mt-1 tracking-wider">LIVE TRAIN ARRIVAL & DEPARTURE DISPLAY BOARD — AUTOMATIC AI FEED</p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="text-cyan-400 border-b border-cyan-500/30 text-[11px] uppercase tracking-wider">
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
                          <td className="py-3.5 font-bold text-cyan-200 flex items-center gap-2">
                            <Train className="w-4 h-4 text-amber-400" />
                            <span className="text-amber-300 font-mono">{t.id}</span> — {t.name}
                          </td>
                          <td className="py-3.5 text-slate-400">{t.type || 'Express'}</td>
                          <td className="py-3.5 text-emerald-400 font-semibold">{t.current_speed || t.max_speed || 110} km/h</td>
                          <td className="py-3.5 font-extrabold text-amber-300 text-sm">{getPlatform(idx)}</td>
                          <td className="py-3.5">
                            {t.held_in_loop ? (
                              <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 rounded text-xs font-semibold border border-amber-500/30">Diverted to Loop Line</span>
                            ) : (
                              <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded text-xs font-semibold border border-emerald-500/30">Main Line Green Aspect</span>
                            )}
                          </td>
                          <td className="py-3.5 text-right">{getDelayBadge(t.delay_min || 0)}</td>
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
              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Smartphone className="w-6 h-6 text-cyan-400" />
                  <div>
                    <h4 className="text-sm font-bold text-slate-200">TTE & Onboard Staff Mobile Console</h4>
                    <p className="text-xs text-slate-400">Live section advisory for passenger coach assistance & ticket inspection</p>
                  </div>
                </div>
                <div className="text-xs text-emerald-400 font-mono bg-emerald-950/40 px-3 py-1.5 rounded-lg border border-emerald-800">
                  Duty Status: ACTIVE
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {trains.slice(0, 6).map((t, idx) => (
                  <div key={t.id} className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-3 hover:border-cyan-500/30 transition-all">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                      <div>
                        <div className="font-bold text-cyan-300 text-sm">{t.name}</div>
                        <div className="text-xs text-slate-400 font-mono">{t.id} • {t.type}</div>
                      </div>
                      <span className="text-xs text-amber-400 font-mono font-bold">{getPlatform(idx)}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-300 font-mono">
                      <div>Coach Count: <strong className="text-slate-100">22 Rakes</strong></div>
                      <div>Speed: <strong className="text-emerald-400">{t.current_speed || 110} km/h</strong></div>
                      <div>Position: <strong className="text-cyan-400">KM {t.position_km ? t.position_km.toFixed(1) : '12.0'}</strong></div>
                      <div>Delay: <strong className="text-amber-400">{t.delay_min ? t.delay_min.toFixed(1) : '0.0'}m</strong></div>
                    </div>

                    <div className="text-xs text-emerald-400 font-mono bg-slate-950 p-2 rounded border border-slate-800 flex justify-between">
                      <span>Signal Clearance: NOMINAL</span>
                      <span className="text-slate-400">Section: GZB-CNB</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
