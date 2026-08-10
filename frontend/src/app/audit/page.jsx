'use client';

import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import { fetchAuditLog } from '../../services/api';
import { ScrollText, AlertTriangle, Cpu, RefreshCw, Shield, Zap, User } from 'lucide-react';

const SOURCE_STYLES = {
  SYSTEM:             { color: '#64748B', icon: Shield, label: 'System' },
  RL_AGENT:           { color: '#4F46E5', icon: Cpu, label: 'AI Agent' },
  CONTROLLER:         { color: '#0891B2', icon: User, label: 'Controller' },
  CONTROLLER_OVERRIDE:{ color: '#D97706', icon: User, label: 'Override' },
  DISRUPTION:         { color: '#E11D48', icon: AlertTriangle, label: 'Disruption' },
  BENCHMARK:          { color: '#7C3AED', icon: Zap, label: 'Benchmark' },
};

const STATUS_STYLES = {
  APPLIED:    'badge-rail-green',
  OVERRIDDEN: 'badge-rail-amber',
  ALERT:      'badge-rail-red',
  INFO:       'badge-rail-cyan',
  EVALUATED:  'badge-rail-purple',
};

export default function AuditPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const data = await fetchAuditLog();
      setLogs(data.audit_log || []);
    } catch (e) {
      // Demo data
      setLogs([
        { id: 'AUD-1', timestamp: '12:30:01', source: 'SYSTEM', action: 'INIT', details: 'RAILMIND AI Engine initialized', status: 'INFO' },
        { id: 'AUD-2', timestamp: '12:30:15', source: 'RL_AGENT', action: 'AI_OPTIMIZATION_EXECUTED', details: 'Deep RL re-optimized 8 train paths in 6.2ms', status: 'APPLIED' },
        { id: 'AUD-3', timestamp: '12:31:02', source: 'DISRUPTION', action: 'LOCO_BREAKDOWN', details: 'Locomotive breakdown on BOXN Coal Freight at Km 42.5', status: 'ALERT' },
      ]);
    }
    setLoading(false);
  };

  useEffect(() => { loadLogs(); }, []);

  return (
    <div className="min-h-screen" style={{ zIndex: 1, position: 'relative' }}>
      <Navbar />

      <div className="border-b border-slate-200" style={{ background: 'rgba(255, 255, 255, 0.8)' }}>
        <div className="max-w-[1400px] mx-auto px-6 py-3.5 flex items-center justify-between">
          <div>
            <h1 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ScrollText className="w-4 h-4 text-cyan-600" />
              Audit Trail
            </h1>
            <p className="text-[11px] mt-0.5 text-slate-500 font-medium">
              Every AI decision and controller override is logged
            </p>
          </div>
          <button onClick={loadLogs} disabled={loading} className="btn-rail btn-rail-secondary text-xs">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 py-5 page-enter">
        <div className="glass-card">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Source</th>
                  <th>Action</th>
                  <th>Details</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {logs.map(log => {
                  const sourceStyle = SOURCE_STYLES[log.source] || SOURCE_STYLES.SYSTEM;
                  const SourceIcon = sourceStyle.icon;
                  return (
                    <tr key={log.id}>
                      <td>
                        <span className="font-mono text-xs font-bold text-slate-600">{log.timestamp}</span>
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <SourceIcon className="w-3.5 h-3.5" style={{ color: sourceStyle.color }} />
                          <span className="text-xs font-semibold" style={{ color: sourceStyle.color }}>{sourceStyle.label}</span>
                        </div>
                      </td>
                      <td>
                        <span className="font-mono text-[11px] font-bold text-slate-800">{log.action}</span>
                      </td>
                      <td>
                        <span className="text-xs text-slate-500 font-medium">{log.details}</span>
                      </td>
                      <td>
                        <span className={`badge-rail ${STATUS_STYLES[log.status] || 'badge-rail-cyan'} text-[9px]`}>
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {logs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-10 text-slate-500 text-xs">
                      No audit entries yet. Run the RL Agent or inject a disruption.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
