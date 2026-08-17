"""
RAILMIND AI — Supabase Cloud Database Client Engine
Strict persistent database state for trains, line_blocks, audit_logs, and kpi_metrics
using the official Supabase Python client.
"""

import os
import logging
from pathlib import Path
from typing import Dict, Any, List, Optional
from datetime import datetime
from dotenv import load_dotenv
from supabase import create_client, Client

load_dotenv(Path(__file__).parent.parent / ".env")

log = logging.getLogger("RAILMIND.DB")

SUPABASE_URL = os.getenv("SUPABASE_URL", os.getenv("NEXT_PUBLIC_SUPABASE_URL", ""))
SUPABASE_KEY = os.getenv("SUPABASE_KEY", os.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY", ""))

if not SUPABASE_URL or not SUPABASE_KEY:
    raise ValueError("Missing SUPABASE_URL or SUPABASE_KEY in environment variables.")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

def init_db():
    """
    Since we are using Supabase Cloud, tables must be created via Supabase SQL Editor.
    This function now just verifies the connection by querying the trains table.
    """
    try:
        supabase.table("trains").select("id").limit(1).execute()
        log.info(f"✅ Supabase Cloud Engine connected successfully.")
    except Exception as e:
        log.error(f"❌ Failed to connect to Supabase: {e}")

def seed_initial_fleet(train_fleet: List[Dict[str, Any]], force_reseed: bool = True):
    if force_reseed:
        # Clear existing trains (assuming we can delete all or a subset for demo)
        # Note: Be careful in production, but for this demo it's fine.
        existing = supabase.table("trains").select("id").execute()
        if existing.data:
            ids = [t["id"] for t in existing.data]
            for t_id in ids:
                supabase.table("trains").delete().eq("id", t_id).execute()

        new_trains = []
        for t in train_fleet:
            new_trains.append({
                "id": t["id"],
                "name": t["name"],
                "type": t["type"],
                "direction": t.get("direction", "UP"),
                "max_speed": t.get("max_speed_kmh", t.get("max_speed", 120)),
                "current_speed": t.get("current_speed", 0.0),
                "priority_weight": t.get("priority_weight", 0.5),
                "position_km": t.get("position_km", -1.0),
                "scheduled_entry_min": t.get("scheduled_entry_min", 0.0),
                "scheduled_exit_min": t.get("scheduled_exit_min", 60.0),
                "status": t.get("status", "WAITING"),
                "delay_min": t.get("delay_min", 0.0),
                "held_in_loop": bool(t.get("held_in_loop", False)),
                "current_block": t.get("current_block", "—"),
                "color": t.get("color", "#00F2FE"),
                "length_m": t.get("length_m", 400)
            })
        if new_trains:
            supabase.table("trains").insert(new_trains).execute()
        log.info(f"🌱 Seeded {len(train_fleet)} WTT trains into Supabase database")

def get_all_trains() -> List[Dict[str, Any]]:
    res = supabase.table("trains").select("*").order("scheduled_entry_min").execute()
    trains = []
    for d in res.data:
        d["held_in_loop"] = bool(d.get("held_in_loop"))
        prio = float(d.get("priority_weight", d.get("priority", 0.5)))
        d["priority"] = prio
        d["priority_weight"] = prio
        trains.append(d)
    return trains

def save_train(t: Dict[str, Any]):
    supabase.table("trains").upsert(t).execute()

def update_trains_bulk(trains: List[Dict[str, Any]]):
    for t in trains:
        update_payload = {
            "position_km": t.get("position_km", 0.0),
            "current_speed": t.get("current_speed", 0.0),
            "delay_min": t.get("delay_min", 0.0),
            "status": t.get("status", "WAITING"),
            "held_in_loop": bool(t.get("held_in_loop")),
            "current_block": t.get("current_block", "—")
        }
        supabase.table("trains").update(update_payload).eq("id", t["id"]).execute()

def add_line_block(section_id: str, block_type: str, duration_min: int) -> Dict[str, Any]:
    block_id = f"BLK-{int(datetime.now().timestamp())}"
    block_data = {
        "id": block_id, 
        "section_id": section_id, 
        "block_type": block_type, 
        "duration_min": duration_min, 
        "status": "ACTIVE"
    }
    supabase.table("line_blocks").insert(block_data).execute()
    return block_data

def get_active_line_blocks() -> List[Dict[str, Any]]:
    res = supabase.table("line_blocks").select("*").eq("status", "ACTIVE").execute()
    return res.data

def add_audit_log(source: str, action: str, details: str, status: str = "APPLIED"):
    log_data = {
        "source": source, 
        "action": action, 
        "details": details, 
        "status": status
    }
    try:
        supabase.table("audit_logs").insert(log_data).execute()
    except Exception as e:
        log.warning(f"Failed to write audit log: {e}")

def get_audit_logs(limit: int = 50) -> List[Dict[str, Any]]:
    res = supabase.table("audit_logs").select("*").order("timestamp", desc=True).limit(limit).execute()
    return res.data

# ─── Supabase Cloud RBAC Auth Helpers ──────────────────────────────────────────

def get_user_profile_by_email(email: str) -> Optional[Dict[str, Any]]:
    res = supabase.table("user_profiles").select("*").eq("email", email).execute()
    return res.data[0] if res.data else None

def get_all_user_profiles() -> List[Dict[str, Any]]:
    res = supabase.table("user_profiles").select("*").order("role").execute()
    return res.data

def create_user_profile(user_data: Dict[str, Any]) -> Dict[str, Any]:
    supabase.table("user_profiles").upsert(user_data).execute()
    return user_data

def update_user_profile_station(user_id: str, assigned_station: str) -> Dict[str, Any]:
    update_data = {"assigned_station": assigned_station, "role": "STATION_MASTER"}
    supabase.table("user_profiles").update(update_data).eq("id", user_id).execute()
    return {"id": user_id, "assigned_station": assigned_station, "role": "STATION_MASTER"}
