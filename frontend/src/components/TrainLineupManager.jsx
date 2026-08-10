'use client';

import React, { useState } from 'react';
import { Train, Plus, ArrowRight, Clock, Gauge, X, Play, Shield } from 'lucide-react';

export default function TrainLineupManager({ isOpen, onClose, onAddTrain }) {
  const [trainName, setTrainName] = useState('20104 Vande Bharat Express');
  const [trainType, setTrainType] = useState('Vande Bharat');
  const [direction, setDirection] = useState('UP');
  const [maxSpeed, setMaxSpeed] = useState(160);
  const [priorityWeight, setPriorityWeight] = useState(1.0);

  if (!isOpen) return null;

  const handleCreateAndDispatch = (e) => {
    e.preventDefault();
    const newTrain = {
      id: `TR-${Date.now().toString().slice(-4)}`,
      name: trainName,
      type: trainType,
      direction: direction,
      max_speed: Number(maxSpeed),
      current_speed: Number(maxSpeed) * 0.85,
      priority_weight: Number(priorityWeight),
      position_km: direction === 'UP' ? 0 : 90,
      status: 'RUNNING',
      delay_min: 0,
      held_in_loop: false,
    };
    if (onAddTrain) onAddTrain(newTrain);
    onClose();
  };

  const TYPE_PRESETS = {
    'Vande Bharat': { speed: 160, priority: 1.0, cls: 'bg-indigo-500/20 text-indigo-300' },
    'Rajdhani':     { speed: 130, priority: 0.9, cls: 'bg-red-500/20 text-red-300' },
    'Superfast':    { speed: 110, priority: 0.75, cls: 'bg-purple-500/20 text-purple-300' },
    'Passenger':    { speed: 90,  priority: 0.5, cls: 'bg-amber-500/20 text-amber-300' },
    'Goods':        { speed: 75,  priority: 0.3, cls: 'bg-emerald-500/20 text-emerald-300' },
  };

  const handlePresetSelect = (type) => {
    setTrainType(type);
    const preset = TYPE_PRESETS[type] || TYPE_PRESETS['Vande Bharat'];
    setMaxSpeed(preset.speed);
    setPriorityWeight(preset.priority);
    setTrainName(`TR-${type.slice(0,3).toUpperCase()} ${Math.floor(1000 + Math.random()*9000)}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700/70 rounded-2xl shadow-2xl overflow-hidden text-slate-100">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <Train className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">WTT Master Timetable Dispatcher</h2>
              <p className="text-xs text-slate-400">Add & dispatch new train rakes into the active 90km corridor</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleCreateAndDispatch} className="p-6 space-y-5">
          
          {/* Preset Buttons */}
          <div>
            <label className="block text-xs font-extrabold uppercase text-slate-400 mb-2 tracking-wider">
              Quick Select Train Rake Category
            </label>
            <div className="grid grid-cols-5 gap-2">
              {Object.keys(TYPE_PRESETS).map((t) => (
                <button
                  type="button"
                  key={t}
                  onClick={() => handlePresetSelect(t)}
                  className={`p-2.5 rounded-xl border text-xs font-bold text-center transition ${
                    trainType === t
                      ? 'border-indigo-500 bg-indigo-500/20 text-white shadow-lg shadow-indigo-500/20'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Train Number & Name</label>
              <input
                type="text"
                value={trainName}
                onChange={(e) => setTrainName(e.target.value)}
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Directional Line</label>
              <select
                value={direction}
                onChange={(e) => setDirection(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-bold"
              >
                <option value="UP">UP Line (Ghaziabad → Kanpur Central)</option>
                <option value="DOWN">DOWN Line (Kanpur Central → Ghaziabad)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1 flex items-center justify-between">
                <span>Max Permissible Speed (MPS)</span>
                <span className="text-indigo-400 font-mono">{maxSpeed} km/h</span>
              </label>
              <input
                type="range"
                min="60"
                max="160"
                value={maxSpeed}
                onChange={(e) => setMaxSpeed(e.target.value)}
                className="w-full accent-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1 flex items-center justify-between">
                <span>Priority Weight (RL Reward Multiplier)</span>
                <span className="text-purple-400 font-mono">{priorityWeight}</span>
              </label>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.05"
                value={priorityWeight}
                onChange={(e) => setPriorityWeight(e.target.value)}
                className="w-full accent-purple-500"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button type="button" onClick={onClose} className="btn-rail btn-rail-secondary text-xs px-4 py-2.5">
              Cancel
            </button>
            <button type="submit" className="btn-rail btn-rail-primary text-xs px-6 py-2.5 gap-2 shadow-lg shadow-indigo-500/25">
              <Play className="w-4 h-4 fill-white" />
              Dispatch Train into Corridor
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
