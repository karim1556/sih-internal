"""
RAILMIND AI — Authoritative Server-Side Network Simulation Router
Provides REST endpoints and WebSockets connecting the frontend (/national)
directly to the NetworkRailwayEnv graph simulation engine.
"""

from fastapi import APIRouter, WebSocket, WebSocketDisconnect, HTTPException
from pydantic import BaseModel
from typing import Optional, Dict, Any, List
import asyncio
import time
from env.network_railway_env import NetworkRailwayEnv

router = APIRouter(prefix="/api/national", tags=["national"])

# Single authoritative network simulation engine instance
network_env = NetworkRailwayEnv()

# Pydantic Schemas
class DisruptionRequest(BaseModel):
    disruption_type: str  # LOCO_BREAKDOWN, SIGNAL_FAILURE, TRACK_BLOCK, HEAVY_FOG, JUNCTION_FAILURE
    target_id: Optional[str] = None

class ApplyPlanRequest(BaseModel):
    plan_id: str

class WhatIfRequest(BaseModel):
    double_track_sections: Optional[List[str]] = []
    add_platforms: Optional[List[str]] = []

class StepRequest(BaseModel):
    ticks: int = 1


@router.get("/grid-state")
@router.get("/state")
def get_national_state():
    """Return the authoritative SimulationState derived directly from simulation engine state."""
    return network_env.get_state()


@router.post("/start")
def start_simulation():
    network_env.is_running = True
    return {"status": "SUCCESS", "message": "Simulation clock resumed", "is_running": True}


@router.post("/pause")
def pause_simulation():
    network_env.is_running = False
    return {"status": "SUCCESS", "message": "Simulation clock paused", "is_running": False}


@router.post("/reset")
def reset_simulation():
    network_env.reset()
    return {"status": "SUCCESS", "message": "Simulation reset to initial state", "state": network_env.get_state()}


@router.post("/tick")
def step_simulation(req: Optional[StepRequest] = None):
    ticks = req.ticks if req else 1
    for _ in range(ticks):
        network_env.step()
    return network_env.get_state()


@router.post("/disrupt")
def inject_disruption(req: DisruptionRequest):
    event = network_env.inject_disruption(req.disruption_type, req.target_id)
    # Run conflict detection & generate plans
    plans = network_env.generate_recovery_plans()
    return {
        "status": "SUCCESS",
        "event": event,
        "plans": plans,
        "state": network_env.get_state()
    }


@router.get("/recovery-plans")
def get_recovery_plans():
    plans = network_env.generate_recovery_plans()
    return {"plans": plans}


@router.post("/apply-plan")
def apply_recovery_plan(req: ApplyPlanRequest):
    success = network_env.apply_recovery_plan(req.plan_id)
    if not success:
        raise HTTPException(status_code=400, detail="Failed to apply recovery plan")
    return {
        "status": "SUCCESS",
        "applied_plan_id": req.plan_id,
        "state": network_env.get_state()
    }


@router.post("/what-if")
def run_what_if_scenario(req: WhatIfRequest):
    infra_changes = {
        "double_track_sections": req.double_track_sections or [],
        "add_platforms": req.add_platforms or []
    }
    result = network_env.run_what_if_scenario(infra_changes)
    return result


@router.websocket("/ws")
async def websocket_national(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            # Advance 1 tick if running
            if network_env.is_running:
                network_env.step()
            state = network_env.get_state()
            await websocket.send_json(state)
            await asyncio.sleep(1.0 / max(1, network_env.speed_multiplier))
    except WebSocketDisconnect:
        pass
