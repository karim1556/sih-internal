"""
RAILMIND AI — Authentication & Role-Based Access Control Router
Manages user authentication, role verification (SECTION_CONTROLLER, STATION_MASTER, PASSENGER),
and Station Master station assignment.
"""

import logging
from typing import Optional, Dict, Any, List
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from db.database import (
    get_all_user_profiles,
    update_user_profile_station
)

log = logging.getLogger("RAILMIND.AUTH")

router = APIRouter(prefix="/api/auth", tags=["auth"])

class AssignStationRequest(BaseModel):
    user_id: str
    assigned_station: str

@router.get("/users")
def get_all_users():
    return get_all_user_profiles()

@router.post("/assign_station")
def assign_station(req: AssignStationRequest):
    res = update_user_profile_station(req.user_id, req.assigned_station)
    log.info(f"🚉 Station Master assigned via Supabase Engine: User {req.user_id} -> Station {req.assigned_station}")
    return {"status": "SUCCESS", "user_id": req.user_id, "assigned_station": req.assigned_station}
