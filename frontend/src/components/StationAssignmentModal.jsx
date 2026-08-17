'use client';
import { useState, useEffect } from 'react';
import { UserCheck, Shield, Radio, CheckCircle, Save, AlertCircle } from 'lucide-react';

const STATIONS = [
  { id: 'GZB', name: 'Ghaziabad Junction' },
  { id: 'ALJN', name: 'Aligarh Junction' },
  { id: 'TDL', name: 'Tundla Junction' },
  { id: 'FZD', name: 'Firozabad' },
  { id: 'CNB', name: 'Kanpur Central' }
];

export default function StationAssignmentModal({ isOpen, onClose }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAssignments, setSelectedAssignments] = useState({});
  const [successMsg, setSuccessMsg] = useState('');

  const fetchUsers = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/auth/users');
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
        const map = {};
        data.forEach(u => {
          if (u.assigned_station) map[u.id] = u.assigned_station;
        });
        setSelectedAssignments(map);
      }
    } catch (e) {
      console.error('[Station Assignment Modal] Error fetching users:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) fetchUsers();
  }, [isOpen]);

  if (!isOpen) return null;

  const handleStationChange = (userId, stationId) => {
    setSelectedAssignments(prev => ({ ...prev, [userId]: stationId }));
  };

  const handleSaveAssignment = async (userId) => {
    const stationId = selectedAssignments[userId];
    if (!stationId) return;

    try {
      const res = await fetch('http://localhost:8000/api/auth/assign_station', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, assigned_station: stationId })
      });

      if (res.ok) {
        setSuccessMsg(`Station Master assigned to ${stationId} successfully!`);
        fetchUsers();
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (e) {
      console.error('Assignment failed', e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white/95 border border-slate-200/90 rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl shadow-slate-900/10 font-sans">
        {/* Header */}
        <div className="bg-indigo-50/80 border-b border-indigo-200/80 p-5 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-100 text-indigo-700 rounded-xl border border-indigo-300">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Station Master Assignment Manager</h2>
              <p className="text-xs text-indigo-800 font-mono font-medium">Assign & Delegate Stations to Field Station Masters</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-600 hover:text-slate-900 px-3.5 py-1.5 text-xs font-bold rounded-xl bg-slate-100 hover:bg-slate-200">Close</button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {successMsg && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 flex items-center gap-2 font-mono font-bold">
              <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600" />
              {successMsg}
            </div>
          )}

          <div className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-200/80 font-medium">
            As Chief Section Controller, you have authority to assign Station Master user accounts to specific junction stations across the 90km Ghaziabad–Kanpur corridor. Logged-in Station Masters will be locked to their assigned station workspace.
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="text-indigo-800 border-b border-slate-200 pb-3 uppercase text-[11px]">
                  <th className="pb-3">User Name & Email</th>
                  <th className="pb-3">Current Role</th>
                  <th className="pb-3">Assigned Station</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50 text-slate-800">
                    <td className="py-3 font-bold text-slate-900">
                      <div>{u.full_name}</div>
                      <div className="text-[10px] text-slate-500 font-mono font-normal">{u.email}</div>
                    </td>
                    <td className="py-3">
                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold ${
                        u.role === 'SECTION_CONTROLLER' ? 'bg-indigo-100 text-indigo-800 border border-indigo-300' :
                        u.role === 'STATION_MASTER' ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                        'bg-cyan-100 text-cyan-800 border border-cyan-300'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3">
                      {u.role === 'SECTION_CONTROLLER' ? (
                        <span className="text-slate-400 italic">All Section (Master)</span>
                      ) : (
                        <select
                          value={selectedAssignments[u.id] || u.assigned_station || 'ALJN'}
                          onChange={(e) => handleStationChange(u.id, e.target.value)}
                          className="bg-slate-50 border border-slate-200 text-amber-800 font-bold text-xs rounded-xl px-2.5 py-1.5 focus:outline-none"
                        >
                          {STATIONS.map(s => (
                            <option key={s.id} value={s.id}>{s.id} — {s.name}</option>
                          ))}
                        </select>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      {u.role !== 'SECTION_CONTROLLER' && (
                        <button
                          onClick={() => handleSaveAssignment(u.id)}
                          className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-xl text-xs flex items-center gap-1 ml-auto shadow-sm"
                        >
                          <Save className="w-3.5 h-3.5" /> Assign
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
