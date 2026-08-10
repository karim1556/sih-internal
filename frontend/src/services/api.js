/**
 * RAILMIND AI — Frontend API Service
 * Connects to FastAPI backend at localhost:8000
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

async function apiCall(path, options = {}) {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    if (!res.ok) throw new Error(`API Error: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error(`[RAILMIND API] ${path} failed:`, err.message);
    throw err;
  }
}

// ── Core Endpoints ──

export async function fetchState() {
  return apiCall('/state');
}

export async function resetSim() {
  return apiCall('/reset', { method: 'POST' });
}

export async function runOptimize() {
  return apiCall('/optimize', { method: 'POST' });
}

export async function stepSim(actions = null) {
  return apiCall('/step', {
    method: 'POST',
    body: actions ? JSON.stringify(actions) : undefined,
  });
}

// ── Disruption ──

export async function injectDisruption(disruptionType, trainId = null) {
  return apiCall('/disrupt', {
    method: 'POST',
    body: JSON.stringify({
      disruption_type: disruptionType,
      train_id: trainId,
    }),
  });
}

// ── Controller Override ──

export async function controllerOverride(trainId, action, reason = '') {
  return apiCall('/override', {
    method: 'POST',
    body: JSON.stringify({
      train_id: trainId,
      action: action,
      reason: reason,
    }),
  });
}

// ── Benchmark ──

export async function fetchBenchmark() {
  return apiCall('/benchmark', { method: 'POST' });
}

// ── Audit Log ──

export async function fetchAuditLog() {
  return apiCall('/audit');
}

// ── New Endpoints ──

export async function fetchKpiHistory() {
  return apiCall('/kpi-history');
}

export async function fetchBlockUtilization() {
  return apiCall('/block-utilization');
}

export async function runWhatIf(disruptionType, trainId = null) {
  return apiCall('/what-if', {
    method: 'POST',
    body: JSON.stringify({
      disruption_type: disruptionType,
      train_id: trainId,
    }),
  });
}

// ── WebSocket ──

export function createTelemetrySocket(onMessage) {
  const wsUrl = API_BASE.replace('http', 'ws') + '/ws';
  const ws = new WebSocket(wsUrl);

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      onMessage(data);
    } catch (e) {
      console.error('[RAILMIND WS] Parse error:', e);
    }
  };

  ws.onerror = (e) => console.error('[RAILMIND WS] Error:', e);
  ws.onclose = () => console.log('[RAILMIND WS] Connection closed');

  return ws;
}

export async function compareScenarios() {
  return apiCall('/compare_scenarios', { method: 'POST' });
}

export async function dispatchTrain(trainData) {
  return apiCall('/dispatch_train', {
    method: 'POST',
    body: JSON.stringify(trainData),
  });
}

export async function fetchTimetable() {
  return apiCall('/timetable');
}

export async function grantLineBlock(blockData) {
  return apiCall('/grant_block', {
    method: 'POST',
    body: JSON.stringify(blockData),
  });
}

export async function fetchGroqProposal() {
  return apiCall('/groq/proposal', { method: 'POST' });
}

export async function approveGroqProposal(proposalData) {
  return apiCall('/groq/approve_proposal', {
    method: 'POST',
    body: JSON.stringify(proposalData),
  });
}

export async function sendGroqChat(query) {
  return apiCall('/groq/chat', {
    method: 'POST',
    body: JSON.stringify({ query }),
  });
}

