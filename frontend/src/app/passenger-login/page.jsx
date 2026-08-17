'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { User, Lock, ArrowRight, ArrowLeft, Mail, AlertCircle, Train } from 'lucide-react';

export default function PassengerAuthPage() {
  const router = useRouter();
  const { login, register, user } = useAuth();
  
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      if (user.role === 'SECTION_CONTROLLER') router.push('/dashboard');
      else if (user.role === 'STATION_MASTER') router.push('/station-master');
      else router.push('/passenger');
    }
  }, [user, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(email, password, fullName);
        setSuccess('Account created! Depending on server settings, you may need to confirm your email.');
        // Switch to login tab just in case
        setTimeout(() => setIsLogin(true), 2000);
      }
    } catch (err) {
      if (err.message.includes('rate limit')) {
        setError('Server rate limit exceeded. Please try again later or ask admin to adjust settings.');
      } else {
        setError(err.message || 'Authentication failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-slate-950 flex flex-col justify-center items-center p-6 relative overflow-hidden font-sans selection:bg-indigo-600 selection:text-white">
      {/* Background aesthetics */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a08_1px,transparent_1px),linear-gradient(to_bottom,#0f172a08_1px,transparent_1px)] bg-[size:5rem_5rem] [mask-image:radial-gradient(ellipse_75%_55%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1200px] h-[500px] bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(99,102,241,0.08),transparent_70%)] pointer-events-none" />

      {/* Top Floating Back Link */}
      <div className="absolute top-6 left-8 z-20">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-indigo-600 transition-colors bg-white/80 backdrop-blur-md px-4 py-2 rounded-xl border border-slate-200 shadow-sm">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Landing Page
        </Link>
      </div>

      <div className="w-full max-w-md bg-white/80 border border-slate-200/80 rounded-[2rem] p-8 shadow-2xl shadow-slate-900/5 backdrop-blur-xl relative z-10">
        <div className="flex flex-col items-center justify-center text-center space-y-4 mb-8 border-b border-slate-100 pb-6">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-slate-800 to-slate-950 flex items-center justify-center text-white shadow-md">
            <Train className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-950">Passenger Portal</h1>
            <p className="text-sm text-slate-500 mt-1">Live updates, schedules & tracking</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex p-1 bg-slate-100/80 rounded-xl mb-6">
          <button
            onClick={() => { setIsLogin(true); setError(null); }}
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${isLogin ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Sign In
          </button>
          <button
            onClick={() => { setIsLogin(false); setError(null); }}
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${!isLogin ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="p-4 mb-6 bg-red-50 border border-red-200 rounded-2xl text-sm text-red-600 flex items-start gap-2 font-medium shadow-sm leading-snug">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="p-4 mb-6 bg-emerald-50 border border-emerald-200 rounded-2xl text-sm text-emerald-700 flex items-start gap-2 font-medium shadow-sm leading-snug">
            <p>✅ {success}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 font-sans">
          {!isLogin && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wide">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required={!isLogin}
                  className="w-full pl-11 pr-5 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all shadow-sm"
                  placeholder="Rahul Kumar"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wide">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-11 pr-5 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all shadow-sm"
                placeholder="passenger@gmail.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wide">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-11 pr-5 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all shadow-sm"
                placeholder="••••••••"
              />
            </div>
            {!isLogin && <p className="text-[10px] text-slate-500 mt-2 ml-1">Must be at least 6 characters long.</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 mt-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm rounded-xl shadow-lg shadow-slate-900/20 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50"
          >
            {loading ? 'Processing...' : isLogin ? 'Sign In to Portal' : 'Create Passenger Account'}
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

      </div>
    </main>
  );
}
