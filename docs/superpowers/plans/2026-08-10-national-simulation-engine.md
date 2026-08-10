# National Railway Network Simulation Engine & Real-Time Intelligence Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a server-side, graph-based Railway Network Simulation Engine (`backend/env/network_railway_env.py`) backed by real PPO/CP-SAT decision logic, live conflict detection, disruption propagation, and strategic what-if infrastructure testing, fully powering the `/national` frontend route without any hardcoded mock statistics.

**Architecture:** 
- **Backend Core**: `NetworkRailwayEnv` state machine managing graph nodes (stations/platforms), edges (sections with capacity/headway/speed/status), train agents, simulation clock, conflict predictor, and optimizer recovery planner.
- **Backend API**: `backend/routers/national.py` exposing REST endpoints & WebSocket telemetry.
- **Frontend UI**: `frontend/src/app/national/page.jsx` consuming authoritative backend state with real-time controls, live inspector, disruption triggers, candidate plan selector, and strategic what-if simulator.
- **Testing**: `backend/tests/test_network_env.py` validating safety constraints, disruption propagation, rerouting, and optimization metrics.

**Tech Stack:** Python 3, PyTorch, Google OR-Tools CP-SAT, FastAPI, Next.js 14, Tailwind CSS, Pytest.

## Global Constraints

- **DO NOT MODIFY** the existing Section Controller (`/dashboard`) or core `RailwaySectionEnv` (`backend/env/railway_env.py`).
- All numbers on `/national` MUST be dynamically calculated by the server-side simulation engine.
- Preserve existing PPO policy weights and OR-Tools solvers for decision making.

---

### Task 1: Graph-Based Network Railway Environment (`network_railway_env.py`)

**Files:**
- Create: `backend/env/network_railway_env.py`
- Test: `backend/tests/test_network_env.py`

**Interfaces:**
- Produces: `NetworkRailwayEnv` class with `.reset()`, `.step(actions)`, `.inject_disruption(type, target)`, `.get_state()`, `.predict_conflicts(lookahead_min)`, `.generate_recovery_plans()`, `.run_what_if_scenario(infrastructure_changes)`

- [ ] **Step 1: Write pytest test cases for network simulation engine**

```python
# backend/tests/test_network_env.py
import pytest
from env.network_railway_env import NetworkRailwayEnv

def test_initial_network_state():
    env = NetworkRailwayEnv()
    state = env.get_state()
    assert len(state["stations"]) >= 5
    assert len(state["sections"]) >= 5
    assert len(state["trains"]) >= 5

def test_blocked_section_halts_train():
    env = NetworkRailwayEnv()
    # Inject breakdown on first running train
    train_id = env.trains[0]["id"]
    env.inject_disruption("LOCO_BREAKDOWN", train_id=train_id)
    env.step()
    state = env.get_state()
    target_train = next(t for t in state["trains"] if t["id"] == train_id)
    assert target_train["status"] == "HOLD" or target_train["speed_kmh"] == 0.0

def test_double_tracking_capacity_increase():
    env = NetworkRailwayEnv()
    base_state = env.run_what_if_scenario(infrastructure_changes={})
    double_track_state = env.run_what_if_scenario(infrastructure_changes={"double_track_sections": ["GZB-CNB", "CNB-PRYJ"]})
    assert double_track_state["optimized_metrics"]["throughput"] >= base_state["optimized_metrics"]["throughput"]
```

- [ ] **Step 2: Run pytest to verify initial fail**

Run: `pytest backend/tests/test_network_env.py`
Expected: FAIL with ModuleNotFoundError or AssertionError

- [ ] **Step 3: Implement NetworkRailwayEnv**

Create `backend/env/network_railway_env.py` implementing graph topology, train physics, conflict detection, disruption propagation, and baseline vs PPO/CP-SAT optimization.

- [ ] **Step 4: Run pytest to verify pass**

Run: `pytest backend/tests/test_network_env.py`
Expected: PASS

---

### Task 2: National Router & Real-Time API (`backend/routers/national.py`)

**Files:**
- Create: `backend/routers/national.py`
- Modify: `backend/main.py`

**Interfaces:**
- Produces: 
  - `GET /api/national/state`: Authoritative state
  - `POST /api/national/tick`: Advance simulation
  - `POST /api/national/disrupt`: Inject real disruption
  - `POST /api/national/apply-plan`: Execute recovery plan
  - `POST /api/national/what-if`: Rerun strategic simulation
  - `WS /api/national/ws`: Real-time telemetry

- [ ] **Step 1: Implement national.py router**

```python
# backend/routers/national.py
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from env.network_railway_env import NetworkRailwayEnv

router = APIRouter(prefix="/api/national", tags=["national"])
global_network_env = NetworkRailwayEnv()
# Router implementations ...
```

- [ ] **Step 2: Update main.py to mount national.py**

Replace `routers.national_mock` with `routers.national`.

---

### Task 3: Frontend Live Network Components Integration

**Files:**
- Modify: `frontend/src/components/NationalGridMap.jsx`
- Modify: `frontend/src/components/WhatIfSimulator.jsx`
- Modify: `frontend/src/app/national/page.jsx`

**Interfaces:**
- Consumes: Live `/api/national/*` endpoints
- Renders: Real-time simulation clock, moving trains on graph, conflict alerts, candidate recovery plan approvals, dynamic before/after metrics.

- [ ] **Step 1: Connect NationalGridMap to real backend telemetry & interactive controls**
- [ ] **Step 2: Connect WhatIfSimulator to dynamic `/api/national/what-if` calculations**
- [ ] **Step 3: Build AI Recovery Plan approval panel in `page.jsx`**
