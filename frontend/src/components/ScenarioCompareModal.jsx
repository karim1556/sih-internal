'use client';

import React, { useState } from 'react';
import { GitCompare, Trophy, TrendingUp, Clock, Zap, X, ShieldAlert, Cpu } from 'lucide-react';
import { compareScenarios } from '../services/api';

export default function ScenarioCompareModal({ isOpen, onClose }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  if (!isOpen) return null;

  const handleRunComparison = async () => {
    setLoading(true);
    try {
      const data = await compareScenarios();
      setResult(data);
    } catch (e) {
      console.error('Scenario comparison error:', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-700/70 rounded-2xl shadow-2xl overflow-hidden text-slate-100">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
              <GitCompare className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold flex items-center gap-2">
                What-If Scenario Benchmark Matrix
                <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase bg-purple-500/10 border border-purple-500/20 text-purple-300 rounded-full">
                  AI Agent vs FCFS Baseline
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Compare Deep RL PPO Policy against traditional First-Come-First-Serve traffic control
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          
          {/* Action Trigger */}
          {!result && !loading && (
            <div className="p-8 rounded-xl bg-slate-950 border border-slate-800 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 mx-auto">
                <Trophy className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-200">Evaluate AI Optimization Performance</h3>
                <p className="text-xs text-slate-400 max-w-lg mx-auto mt-1">
                  Executes a parallel simulation benchmark comparing section throughput, delay reduction, and conflict resolutions between PPO Reinforcement Learning and legacy manual rules.
                </p>
              </div>
              <button
                onClick={handleRunComparison}
                className="btn-rail btn-rail-primary gap-2 text-xs px-6 py-3 mx-auto shadow-lg shadow-purple-500/20"
              >
                <Zap className="w-4 h-4" />
                Run Benchmark Comparison
              </button>
            </div>
          )}

          {loading && (
            <div className="p-12 text-center space-y-3">
              <Zap className="w-8 h-8 text-purple-400 animate-spin mx-auto" />
              <div className="text-sm font-bold text-slate-300">Simulating Parallel What-If Scenarios...</div>
              <div className="text-xs text-slate-500">Evaluating 8 train agents across Ghaziabad-Kanpur 90km corridor</div>
            </div>
          )}

          {/* Result Cards */}
          {result && (
            <div className="space-y-6">
              
              {/* Winner Banner */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-500/20 via-indigo-500/10 to-purple-500/20 border border-emerald-500/30 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400">
                    <Trophy className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold text-emerald-300">
                      RAILMIND AI AGENT OUTPERFORMS BASELINE
                    </h4>
                    <p className="text-xs text-slate-300 mt-0.5">
                      Achieved <strong className="text-emerald-400">+{result.improvement.throughput_gain_pct}% higher throughput</strong> and <strong className="text-emerald-400">-{result.improvement.delay_reduction_pct}% lower delays</strong>
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleRunComparison}
                  className="btn-rail btn-rail-secondary text-xs px-3 py-1.5 gap-1.5"
                >
                  <Zap className="w-3.5 h-3.5" /> Re-Run
                </button>
              </div>

              {/* Side-by-Side Comparison */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* AI Agent Card */}
                <div className="p-5 rounded-xl bg-indigo-950/40 border-2 border-indigo-500/50 relative overflow-hidden space-y-4">
                  <div className="flex items-center justify-between border-b border-indigo-500/20 pb-3">
                    <div className="flex items-center gap-2">
                      <Cpu className="w-4 h-4 text-indigo-400" />
                      <h4 className="text-sm font-bold text-white">{result.ai_agent.name}</h4>
                    </div>
                    <span className="px-2 py-0.5 text-[9px] font-extrabold bg-indigo-500 text-white rounded">
                      WINNER
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-slate-900/80">
                      <span className="text-slate-400 block text-[10px]">Avg Delay</span>
                      <span className="text-lg font-black text-emerald-400 mt-1 block">
                        {result.ai_agent.avg_delay_min} min
                      </span>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-900/80">
                      <span className="text-slate-400 block text-[10px]">Throughput</span>
                      <span className="text-lg font-black text-indigo-300 mt-1 block">
                        {result.ai_agent.throughput_hr} / hr
                      </span>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-900/80">
                      <span className="text-slate-400 block text-[10px]">Punctuality</span>
                      <span className="text-lg font-black text-purple-300 mt-1 block">
                        {result.ai_agent.punctuality_pct}%
                      </span>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-900/80">
                      <span className="text-slate-400 block text-[10px]">Inference Time</span>
                      <span className="text-lg font-black text-slate-300 mt-1 block font-mono">
                        {result.ai_agent.inference_ms} ms
                      </span>
                    </div>
                  </div>
                </div>

                {/* Baseline Card */}
                <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2 text-slate-400">
                      <Clock className="w-4 h-4" />
                      <h4 className="text-sm font-bold text-slate-300">{result.baseline_fcfs.name}</h4>
                    </div>
                    <span className="px-2 py-0.5 text-[9px] font-extrabold bg-slate-800 text-slate-400 rounded">
                      LEGACY
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-slate-900">
                      <span className="text-slate-400 block text-[10px]">Avg Delay</span>
                      <span className="text-lg font-black text-red-400 mt-1 block">
                        {result.baseline_fcfs.avg_delay_min} min
                      </span>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-900">
                      <span className="text-slate-400 block text-[10px]">Throughput</span>
                      <span className="text-lg font-black text-slate-300 mt-1 block">
                        {result.baseline_fcfs.throughput_hr} / hr
                      </span>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-900">
                      <span className="text-slate-400 block text-[10px]">Punctuality</span>
                      <span className="text-lg font-black text-amber-400 mt-1 block">
                        {result.baseline_fcfs.punctuality_pct}%
                      </span>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-900">
                      <span className="text-slate-400 block text-[10px]">Inference Time</span>
                      <span className="text-lg font-black text-slate-400 mt-1 block font-mono">
                        {result.baseline_fcfs.inference_ms} ms
                      </span>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
