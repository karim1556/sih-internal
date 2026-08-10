# National Railway Intelligence Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the "Future Scope" National Network Digital Twin and What-If Simulator as an isolated extension, completely preserving the existing Section Controller core.

**Architecture:** We will add a mock API router to the FastAPI backend to serve national-scale graph data, and build a dedicated Next.js `/national` route for the hackathon pitch visuals. 

**Tech Stack:** Next.js 14, Tailwind CSS, React (for UI graph/node mapping), FastAPI (Python).

## Global Constraints

- **DO NOT MODIFY** the core RL algorithms, OR-Tools baseline, or any existing Section Controller logic.
- All new UI must live in a separate route (`/national`) or isolated components.
- Existing pages should only receive a non-intrusive navigation link to the new feature.
- Follow existing Tailwind styling (dark mode, glassmorphism).

---

### Task 1: National Mock API Endpoint (Backend Extension)

**Files:**
- Create: `backend/routers/national_mock.py`
- Modify: `backend/main.py` (Add router inclusion)

**Interfaces:**
- Produces: `GET /api/national/grid-state` returning mock nodes (stations/junctions), edges (tracks), and simulated trains for the digital twin.

- [ ] **Step 1: Create the mock router**

```python
# backend/routers/national_mock.py
from fastapi import APIRouter
import json
import os

router = APIRouter(prefix="/api/national", tags=["national"])

@router.get("/grid-state")
def get_grid_state():
    # Return a generated realistic static dataset of major Indian Railway junctions and tracks
    # Real coordinates mapped to a 2D plane for the frontend
    nodes = [
        {"id": "NDLS", "name": "New Delhi", "x": 20, "y": 20, "status": "nominal"},
        {"id": "GZB", "name": "Ghaziabad", "x": 25, "y": 25, "status": "nominal"},
        {"id": "CNB", "name": "Kanpur Central", "x": 45, "y": 45, "status": "nominal"},
        {"id": "LKO", "name": "Lucknow", "x": 50, "y": 35, "status": "nominal"},
        {"id": "PRYJ", "name": "Prayagraj", "x": 60, "y": 55, "status": "nominal"},
        {"id": "BSB", "name": "Varanasi", "x": 75, "y": 50, "status": "nominal"},
        {"id": "DDU", "name": "Pt. DD Upadhyaya", "x": 80, "y": 60, "status": "nominal"},
        {"id": "HWH", "name": "Howrah", "x": 140, "y": 70, "status": "nominal"},
        {"id": "CSMT", "name": "Mumbai CSMT", "x": 10, "y": 120, "status": "nominal"},
        {"id": "MAS", "name": "Chennai Central", "x": 50, "y": 160, "status": "nominal"}
    ]
    edges = [
        {"source": "NDLS", "target": "GZB", "capacity": 100},
        {"source": "GZB", "target": "CNB", "capacity": 100},
        {"source": "CNB", "target": "LKO", "capacity": 60},
        {"source": "CNB", "target": "PRYJ", "capacity": 90},
        {"source": "LKO", "target": "BSB", "capacity": 70},
        {"source": "PRYJ", "target": "DDU", "capacity": 95},
        {"source": "BSB", "target": "DDU", "capacity": 80},
        {"source": "DDU", "target": "HWH", "capacity": 120},
        {"source": "NDLS", "target": "CSMT", "capacity": 85},
        {"source": "CSMT", "target": "MAS", "capacity": 70}
    ]
    return {"nodes": nodes, "edges": edges}
```

- [ ] **Step 2: Include router in main.py**

Modify `backend/main.py` to simply import and include the new router, taking care not to touch existing routes.

```python
# Add this near other router inclusions in backend/main.py
from routers.national_mock import router as national_router
app.include_router(national_router)
```

### Task 2: National Grid Map Component (Frontend)

**Files:**
- Create: `frontend/src/components/NationalGridMap.jsx`

**Interfaces:**
- Consumes: `GET /api/national/grid-state`
- Produces: `<NationalGridMap />` React component

- [ ] **Step 1: Create the visual graph component**

```jsx
// frontend/src/components/NationalGridMap.jsx
'use client';
import { useEffect, useState } from 'react';

export default function NationalGridMap() {
  const [gridData, setGridData] = useState({ nodes: [], edges: [] });

  useEffect(() => {
    fetch('http://localhost:8000/api/national/grid-state')
      .then(res => res.json())
      .then(data => setGridData(data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="w-full h-96 bg-slate-900 rounded-xl border border-slate-700 relative overflow-hidden p-4">
      <h3 className="text-emerald-400 font-bold mb-4">Level 3: National Digital Twin</h3>
      <div className="relative w-full h-full flex items-center justify-between px-10">
        {/* Simple visual mock of the grid */}
        {gridData.nodes.map((node, i) => (
          <div key={node.id} className="flex flex-col items-center relative z-10">
            <div className={`w-8 h-8 rounded-full ${node.status === 'nominal' ? 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]' : 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)]'}`}></div>
            <span className="text-slate-300 text-xs mt-2 font-mono">{node.name}</span>
          </div>
        ))}
        {/* Connecting lines */}
        <div className="absolute top-1/2 left-14 right-14 h-1 bg-slate-600 -z-0 -translate-y-4"></div>
      </div>
    </div>
  );
}
```

### Task 3: What-If Simulator Dashboard (Frontend)

**Files:**
- Create: `frontend/src/components/WhatIfSimulator.jsx`

**Interfaces:**
- Produces: `<WhatIfSimulator />` React component

- [ ] **Step 1: Create the simulator controls component**

```jsx
// frontend/src/components/WhatIfSimulator.jsx
'use client';
import { useState } from 'react';

export default function WhatIfSimulator() {
  const [scenario, setScenario] = useState('Nominal');
  
  const metrics = {
    'Nominal': { delay: '0 min', throughput: '98%', energy: '100%' },
    'Breakdown': { delay: '12 min', throughput: '85%', energy: '92%' },
    'DoubleTrack': { delay: '0 min', throughput: '135%', energy: '115%' }
  };

  const currentMetrics = metrics[scenario];

  return (
    <div className="w-full bg-slate-800 rounded-xl border border-slate-700 p-6 mt-4">
      <h3 className="text-cyan-400 font-bold mb-4">Level 4: What-If Infrastructure & Disruption Simulator</h3>
      
      <div className="flex gap-4 mb-6">
        <button onClick={() => setScenario('Nominal')} className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded text-sm transition-colors">Normal Operations</button>
        <button onClick={() => setScenario('Breakdown')} className="px-4 py-2 bg-red-900/50 hover:bg-red-800/50 text-red-200 border border-red-700/50 rounded text-sm transition-colors">Simulate Train Breakdown</button>
        <button onClick={() => setScenario('DoubleTrack')} className="px-4 py-2 bg-emerald-900/50 hover:bg-emerald-800/50 text-emerald-200 border border-emerald-700/50 rounded text-sm transition-colors">Invest: Double Track CNB-PRYJ</button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-slate-900 p-4 rounded-lg border border-slate-700">
          <div className="text-slate-400 text-xs mb-1">Network Delay</div>
          <div className="text-2xl font-mono text-white">{currentMetrics.delay}</div>
        </div>
        <div className="bg-slate-900 p-4 rounded-lg border border-slate-700">
          <div className="text-slate-400 text-xs mb-1">Capacity Throughput</div>
          <div className="text-2xl font-mono text-white">{currentMetrics.throughput}</div>
        </div>
        <div className="bg-slate-900 p-4 rounded-lg border border-slate-700">
          <div className="text-slate-400 text-xs mb-1">Energy Utilization</div>
          <div className="text-2xl font-mono text-white">{currentMetrics.energy}</div>
        </div>
      </div>
    </div>
  );
}
```

### Task 4: National Page & Navigation (Frontend)

**Files:**
- Create: `frontend/src/app/national/page.jsx`
- Modify: `frontend/src/app/layout.jsx` or main navigation header.

- [ ] **Step 1: Create the new National Route page**

```jsx
// frontend/src/app/national/page.jsx
import NationalGridMap from '@/components/NationalGridMap';
import WhatIfSimulator from '@/components/WhatIfSimulator';
import Link from 'next/link';

export default function NationalDashboard() {
  return (
    <main className="min-h-screen bg-black text-white p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8 border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-500">
              RAIL-OPT Global Grid
            </h1>
            <p className="text-slate-400 mt-1 text-sm">National Multimodal Transportation Intelligence Platform</p>
          </div>
          <Link href="/" className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm transition-colors border border-slate-700">
            ← Back to Section Controller
          </Link>
        </div>
        
        <NationalGridMap />
        <WhatIfSimulator />
        
      </div>
    </main>
  );
}
```

- [ ] **Step 2: Add navigation link to main layout**

Modify the main dashboard (likely `frontend/src/app/page.jsx` or a header component) to include a clear, non-intrusive link to the new Future Scope page.

```jsx
// Inside the main layout or header of the existing app:
<a href="/national" className="ml-auto px-4 py-2 bg-indigo-900/40 text-indigo-300 border border-indigo-700/50 rounded-lg hover:bg-indigo-800/40 transition-colors text-sm font-semibold">
  🚀 View Future Scope: National Grid
</a>
```
