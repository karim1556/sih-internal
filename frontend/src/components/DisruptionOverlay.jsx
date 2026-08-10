'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';

export default function DisruptionOverlay({ disruption, onDismiss }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (disruption) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
        onDismiss?.();
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [disruption]);

  if (!visible || !disruption) return null;

  return (
    <div
      className="fixed inset-0 z-[100] pointer-events-none"
      style={{
        background: 'radial-gradient(ellipse at center, transparent 40%, rgba(225, 29, 72, 0.05) 100%)',
        border: '2px solid rgba(225, 29, 72, 0.3)',
        animation: 'border-glow 0.5s ease-in-out 4',
      }}
      onClick={() => { setVisible(false); onDismiss?.(); }}
    >
      {/* Scan line */}
      <div
        className="absolute left-0 right-0 h-[2px] opacity-40"
        style={{
          background: 'linear-gradient(90deg, transparent, #E11D48, transparent)',
          animation: 'scan-line 1.5s linear infinite',
        }}
      />

      {/* Alert badge */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 flex items-center gap-3 px-6 py-3 rounded-2xl bg-white/90 backdrop-blur-xl border border-red-200 shadow-xl pointer-events-auto cursor-pointer"
        onClick={() => { setVisible(false); onDismiss?.(); }}
      >
        <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-red-100 border border-red-200">
          <AlertTriangle className="w-4 h-4 text-red-600" />
        </div>
        <div>
          <div className="text-xs font-extrabold text-red-600 tracking-wider uppercase">
            ⚠ DISRUPTION DETECTED
          </div>
          <div className="text-[11px] font-medium text-slate-600 mt-0.5">
            {disruption.title || disruption.type || 'Unknown disruption'} — AI re-optimizing...
          </div>
        </div>
      </div>
    </div>
  );
}
