'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { Activity, ShieldCheck, Radio, UserCheck, Lock, ArrowRight, Sparkles, Train, AlertCircle, ArrowLeft } from 'lucide-react';

const DEMO_ACCOUNTS = [
  { role: 'SECTION_CONTROLLER', title: 'Chief Section Controller', email: 'controller@railways.gov.in', pass: 'railmind123', desc: 'Full 90km Section Control', icon: Activity, color: 'text-indigo-600 border-indigo-200 bg-indigo-50/60 hover:bg-indigo-50 hover:border-indigo-400' },
  { role: 'STATION_MASTER', title: 'Station Master (ALJN)', email: 'sm.aligarh@railways.gov.in', pass: 'aligarh123', desc: 'Locked to ALJN Station', icon: Radio, color: 'text-amber-700 border-amber-200 bg-amber-50/60 hover:bg-amber-50 hover:border-amber-400' },
  { role: 'STATION_MASTER', title: 'Station Master (TDL)', email: 'sm.tundla@railways.gov.in', pass: 'tundla123', desc: 'Locked to TDL Station', icon: Radio, color: 'text-amber-700 border-amber-200 bg-amber-50/60 hover:bg-amber-50 hover:border-amber-400' },
];

export default function LoginPage() {
  const router = useRouter();
  const { login, user } = useAuth();
  const [email, setEmail] = useState('controller@railways.gov.in');
  const [password, setPassword] = useState('railmind123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      if (user.role === 'SECTION_CONTROLLER') router.push('/dashboard');
      else if (user.role === 'STATION_MASTER') router.push('/station-master');
      else router.push('/passenger');
    }
  }, [user, router]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await login(email, password);
      // AuthContext will update 'user', and the useEffect will trigger routing.
    } catch (err) {
      setError(err.message || 'Login failed. Please check credentials.');
      setLoading(false);
    }
  };

  const handleQuickSelect = (acc) => {
    setEmail(acc.email);
    setPassword(acc.pass);
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-slate-950 flex flex-col justify-center items-center p-6 relative overflow-hidden font-sans selection:bg-indigo-600 selection:text-white">
      {/* Subtle Awwwards Grid Lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a08_1px,transparent_1px),linear-gradient(to_bottom,#0f172a08_1px,transparent_1px)] bg-[size:5rem_5rem] [mask-image:radial-gradient(ellipse_75%_55%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* Radial Blur Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1200px] h-[500px] bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(99,102,241,0.12),transparent_70%)] pointer-events-none" />
      <div className="absolute top-[30%] right-[-5%] w-[450px] h-[450px] bg-cyan-400/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Top Floating Back Link */}
      <div className="absolute top-6 left-8 z-20">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-indigo-600 transition-colors bg-white/80 backdrop-blur-md px-4 py-2 rounded-xl border border-slate-200 shadow-sm">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Landing Page
        </Link>
      </div>

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-10 relative z-10 items-center">
        {/* Left Side: Editorial Typography & Evaluator Quick Selectors */}
        <div className="lg:col-span-5 space-y-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-cyan-600 flex items-center justify-center text-white font-black shadow-md shadow-indigo-500/25">
              <Train className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-950 font-mono flex items-center gap-2">
                RAILMIND <span className="text-indigo-600 text-xs px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200">AI</span>
              </h1>
              <p className="text-[11px] text-slate-500 font-mono">Supabase Auth Integrated</p>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-4xl font-black text-slate-950 tracking-tight leading-[1.1]">
              Secure Access <br/> Control Gateway
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed font-normal max-w-sm">
              Authenticate via Supabase to enter your assigned operational workspace. Role-based middleware ensures secure routing.
            </p>
          </div>

          {/* Quick Evaluator Access Cards */}
          <div className="space-y-3 pt-2">
            <span className="text-xs font-mono text-indigo-600 uppercase tracking-wider flex items-center gap-1.5 font-bold">
              <Sparkles className="w-4 h-4" /> 1-Click Test Accounts:
            </span>
            <div className="space-y-2.5">
              {DEMO_ACCOUNTS.map((acc, idx) => {
                const Icon = acc.icon;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleQuickSelect(acc)}
                    className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between transition-all hover:scale-[1.02] ${acc.color}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-2.5 rounded-xl bg-white/90 shadow-sm border border-slate-200/60">
                        <Icon className="w-4 h-4 shrink-0" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-900">{acc.title}</div>
                        <div className="text-xs font-mono text-slate-500">{acc.email}</div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 opacity-60" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side: Awwwards White Glass Form Card */}
        <div className="lg:col-span-7 bg-white/80 border border-slate-200/80 rounded-[2rem] p-10 shadow-2xl shadow-slate-900/10 backdrop-blur-xl relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50/50 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 space-y-8">
            <div className="border-b border-slate-100 pb-5">
              <h3 className="text-2xl font-black text-slate-950 flex items-center gap-2 tracking-tight">
                <Lock className="w-6 h-6 text-indigo-600" />
                Operator Sign-In
              </h3>
              <p className="text-sm text-slate-500 mt-2">Enter credentials to establish secure session.</p>
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-sm text-red-600 flex items-center gap-2 font-medium shadow-sm">
                <AlertCircle className="w-5 h-5 shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-5 font-sans">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wide">Official Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-5 py-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 font-mono transition-all shadow-sm"
                  placeholder="controller@railways.gov.in"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wide">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-5 py-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 font-mono transition-all shadow-sm"
                  placeholder="••••••••••••"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-indigo-600 via-indigo-700 to-cyan-600 hover:from-indigo-700 hover:to-cyan-700 text-white font-black text-sm rounded-xl shadow-xl shadow-indigo-500/25 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 mt-2"
              >
                {loading ? 'Authenticating with Supabase...' : 'Establish Secure Connection'}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            <div className="pt-6 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500 font-mono">
              <span>Security Protocol: SSL/TLS</span>
              <span className="text-emerald-700 font-bold flex items-center gap-1.5 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                <ShieldCheck className="w-4 h-4 text-emerald-600" /> Supabase RBAC Active
              </span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
