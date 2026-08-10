'use client';

import React from 'react';
import { X, Network, Code, Server, Database } from 'lucide-react';

export default function SystemIntegrationModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  const mockPayload = {
    system_header: {
      source_system: "INDIAN_RAILWAYS_FOIS_TMS_V3",
      target_system: "RAIL_OPT_AI_ENGINE",
      timestamp: "2026-08-06T21:28:45Z",
      security_token: "IR-AUTH-SIG-8849-SECURE"
    },
    section_telemetry: {
      corridor_code: "GZB-CNB-UP",
      signal_interlocking_status: "HEALTHY",
      active_trains_count: 8,
      ohe_voltage_kv: 25.0
    },
    sample_train_feed: {
      train_id: "VB-20102",
      type: "VANDE_BHARAT",
      loco_no: "WAP7-30219",
      gps_lat_long: [27.18, 78.02],
      current_block: "B4_ALJN_TDL",
      signal_aspect: "GREEN",
      speed_kmh: 130.0
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="glass-panel w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden border border-slate-700 shadow-2xl">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Network className="w-5 h-5 text-cyan-400" />
            <div>
              <h3 className="text-base font-bold text-white">Indian Railways Control Systems API Showcase</h3>
              <p className="text-xs text-slate-400">Secure REST & WebSocket API Integration (FOIS, TMS, ICMS, COA)</p>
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
        <div className="p-4 overflow-y-auto space-y-4 font-mono text-xs">
          {/* Integration Status Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-sans">
            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <div className="text-[10px] text-slate-400">FOIS Freight Feed</div>
              <div className="text-xs font-bold text-emerald-400 flex items-center gap-1 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span> CONNECTED
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <div className="text-[10px] text-slate-400">COA Timetable</div>
              <div className="text-xs font-bold text-emerald-400 flex items-center gap-1 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span> CONNECTED
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <div className="text-[10px] text-slate-400">Signalling Interlock</div>
              <div className="text-xs font-bold text-emerald-400 flex items-center gap-1 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span> REALTIME
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <div className="text-[10px] text-slate-400">GPS / RTIS Feed</div>
              <div className="text-xs font-bold text-cyan-400 flex items-center gap-1 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-cyan-500"></span> 2Hz WS STREAM
              </div>
            </div>
          </div>

          {/* JSON Payload Display */}
          <div>
            <div className="text-slate-400 font-sans font-bold text-xs mb-2 flex items-center gap-2">
              <Code className="w-4 h-4 text-cyan-400" />
              Live JSON API Payload Exchange Structure:
            </div>
            <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-cyan-300 overflow-x-auto text-[11px] leading-relaxed">
              {JSON.stringify(mockPayload, null, 2)}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-800 bg-slate-900/50 flex justify-end">
          <button
            onClick={onClose}
            className="btn-secondary text-xs"
          >
            Close API Details
          </button>
        </div>
      </div>
    </div>
  );
}
