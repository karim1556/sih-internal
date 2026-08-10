'use client';

import React from 'react';
import { X, ShieldCheck, Clock, FileText } from 'lucide-react';

export default function AuditLogModal({ isOpen, onClose, auditLog }) {
  if (!isOpen) return null;

  const logs = auditLog || [
    { id: "AUD-101", timestamp: "21:24:10", source: "RL_AGENT", action: "AI_OPTIMIZATION_EXECUTED", details: "Deep RL re-optimized 8 train paths in 6.2ms. Priority delay reduced by 34 mins.", status: "APPLIED" },
    { id: "AUD-102", timestamp: "21:22:05", source: "BENCHMARK", action: "BENCHMARK_EVALUATED", details: "RL Agent (6.2ms) benchmarked against OR-Tools (8400ms). RL speedup: 1354x faster.", status: "EVALUATED" },
    { id: "AUD-103", timestamp: "21:18:40", source: "CONTROLLER", action: "RESET_SIMULATION", details: "Controller reset simulation to Ghaziabad-Kanpur baseline timetable.", status: "INFO" }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="glass-panel w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden border border-slate-700 shadow-2xl">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-purple-400" />
            <div>
              <h3 className="text-base font-bold text-white">Immutable Controller Audit Trail & Decision Log</h3>
              <p className="text-xs text-slate-400">Complete historical log of AI recommendations, overrides, and disruption events</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto space-y-3 font-mono text-xs">
          {logs.map((log) => (
            <div key={log.id} className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 flex flex-col gap-1">
              <div className="flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-2">
                  <span className="text-cyan-400 font-bold">{log.timestamp}</span>
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-sans text-[10px]">
                    {log.source}
                  </span>
                  <span className="font-bold text-white font-sans">{log.action}</span>
                </div>

                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  log.status === 'APPLIED' ? 'bg-emerald-500/20 text-emerald-300' : 
                  (log.status === 'ALERT' ? 'bg-rose-500/20 text-rose-300' : 'bg-slate-800 text-slate-400')
                }`}>
                  {log.status}
                </span>
              </div>

              <p className="text-slate-300 font-sans text-xs mt-1">
                {log.details}
              </p>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-800 bg-slate-900/50 flex justify-end">
          <button
            onClick={onClose}
            className="btn-secondary text-xs"
          >
            Close Audit Log
          </button>
        </div>
      </div>
    </div>
  );
}
