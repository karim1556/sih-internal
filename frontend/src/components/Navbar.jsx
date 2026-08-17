import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Activity, LayoutDashboard, Zap, BarChart3, ScrollText, GitCompare, Train, Wrench, Globe, Radio, Monitor, UserCheck } from 'lucide-react';
import ScenarioCompareModal from './ScenarioCompareModal';
import TrainLineupManager from './TrainLineupManager';
import MaintenanceBlockModal from './MaintenanceBlockModal';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { href: '/dashboard',      label: 'Control Room', icon: LayoutDashboard },
  { href: '/station-master', label: 'Station Master', icon: Radio },
  { href: '/passenger',      label: 'Passenger NTES', icon: Monitor },
  { href: '/national',       label: 'National Grid', icon: Globe },
  { href: '/login',          label: 'Auth Login',   icon: UserCheck },
];

function LiveClock() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const tick = () => {
      setTime(new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit', minute: '2-digit', second: '2-digit',
        timeZone: 'Asia/Kolkata', hour12: false
      }));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100">
      {time} IST
    </span>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [isWttOpen, setIsWttOpen] = useState(false);
  const [isBlockOpen, setIsBlockOpen] = useState(false);

  return (
    <>
      <nav className="sticky top-0 z-50 w-full border-b border-slate-200"
        style={{
          background: 'rgba(255, 255, 255, 0.85)',
          backdropFilter: 'blur(20px) saturate(150%)',
          WebkitBackdropFilter: 'blur(20px) saturate(150%)',
        }}
      >
        <div className="max-w-[1600px] mx-auto px-6 h-14 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 shadow-md shadow-indigo-500/20 group-hover:shadow-indigo-500/40 transition-shadow">
              <Activity className="w-4 h-4 text-white" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-extrabold text-slate-900 tracking-tight">RAILMIND</span>
              <span className="badge-rail badge-rail-live text-[9px] py-0.5 px-2">LIVE</span>
            </div>
          </Link>

          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(link => {
              const isActive = pathname === link.href;
              return (
                <Link key={link.href} href={link.href}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-600 border border-indigo-100'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <link.icon className="w-3.5 h-3.5" />
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Right Action Tools */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsWttOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 border border-slate-200 transition"
              title="WTT Timetable Line-Up Dispatcher"
            >
              <Train className="w-3.5 h-3.5 text-indigo-500" />
              <span className="hidden sm:inline">WTT Dispatch</span>
            </button>

            <button
              onClick={() => setIsBlockOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-amber-50 hover:text-amber-600 hover:border-amber-200 border border-slate-200 transition"
              title="Request Section Line Block"
            >
              <Wrench className="w-3.5 h-3.5 text-amber-500" />
              <span className="hidden sm:inline">Line Block</span>
            </button>

            <button
              onClick={() => setIsCompareOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-purple-50 hover:text-purple-600 hover:border-purple-200 border border-slate-200 transition"
              title="What-If Scenario Benchmark"
            >
              <GitCompare className="w-3.5 h-3.5 text-purple-500" />
              <span className="hidden sm:inline">Benchmark</span>
            </button>

            <LiveClock />

            {user && (
              <button
                onClick={() => {
                  logout();
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 hover:text-rose-800 border border-rose-200 ml-2 transition"
                title="Logout"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      </nav>

      <TrainLineupManager isOpen={isWttOpen} onClose={() => setIsWttOpen(false)} />
      <MaintenanceBlockModal isOpen={isBlockOpen} onClose={() => setIsBlockOpen(false)} />
      <ScenarioCompareModal isOpen={isCompareOpen} onClose={() => setIsCompareOpen(false)} />
    </>
  );
}

