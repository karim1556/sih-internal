'use client';

import React, { useState } from 'react';
import { ShieldAlert, Clock, AlertTriangle, X, Wrench, CheckCircle2 } from 'lucide-react';
import { injectDisruption } from '../services/api';

export default function MaintenanceBlockModal({ isOpen, onClose, onBlockGranted }) {
  const [section, setSection] = useState('TDL_FZD');
  const [duration, setDuration] = useState(45);
  const [blockType, setBlockType] = useState('POWER_OHE');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleGrantBlock = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await injectDisruption('SIGNAL_FAILURE');
      setSuccess(true);
      if (onBlockGranted) onBlockGranted({ section, duration, blockType });
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 1500);
    } catch (err) {
      console.error('Maintenance block error:', err);
    } finally {
      setLoading(false);
    }
  };

  const SECTIONS = [
    { id: 'GZB_ALJN', label: 'Block 1: Ghaziabad → Aligarh Jn (KM 0 - 35)' },
    { id: 'ALJN_TDL', label: 'Block 2: Aligarh Jn → Tundla Jn (KM 35 - 60)' },
    { id: 'TDL_FZD',  label: 'Block 3: Tundla Jn → Firozabad (KM 60 - 72)' },
    { id: 'FZD_CNB',  label: 'Block 4: Firozabad → Kanpur Central (KM 72 - 90)' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-slate-900 border border-slate-700/70 rounded-2xl shadow-2xl overflow-hidden text-slate-100">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Planned Line & Maintenance Block Manager</h2>
              <p className="text-xs text-slate-400">Request & grant track maintenance blocks for OHE / engineering work</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleGrantBlock} className="p-6 space-y-5">
          {success ? (
            <div className="p-6 text-center space-y-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto animate-bounce" />
              <h3 className="text-base font-bold text-emerald-300">Maintenance Block Granted</h3>
              <p className="text-xs text-slate-300">
                PPO RL Agent has auto-adjusted loop holdings around {section} block!
              </p>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Target Corridor Block Section</label>
                <select
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 font-bold"
                >
                  {SECTIONS.map((s) => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Block Type</label>
                  <select
                    value={blockType}
                    onChange={(e) => setBlockType(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 font-bold"
                  >
                    <option value="POWER_OHE">Overhead Line (OHE) Power Block</option>
                    <option value="TRACK_TAMPING">Track Tamping & Rail Renewal</option>
                    <option value="SIGNAL_LOCK">Interlocking Signal Testing</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1 flex items-center justify-between">
                    <span>Block Duration</span>
                    <span className="text-amber-400 font-mono">{duration} mins</span>
                  </label>
                  <input
                    type="range"
                    min="15"
                    max="120"
                    step="15"
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="w-full accent-amber-500"
                  />
                </div>
              </div>

              <div className="p-3.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-300 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  Granting this maintenance block will temporarily close the section. The AI Agent will automatically route approaching trains into station siding loops.
                </span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button type="button" onClick={onClose} className="btn-rail btn-rail-secondary text-xs px-4 py-2.5">
                  Cancel
                </button>
                <button type="submit" disabled={loading} className="btn-rail bg-amber-600 hover:bg-amber-500 text-white text-xs px-6 py-2.5 gap-2 shadow-lg shadow-amber-500/20">
                  <ShieldAlert className="w-4 h-4" />
                  {loading ? 'Granting Block...' : 'Grant Maintenance Block'}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
