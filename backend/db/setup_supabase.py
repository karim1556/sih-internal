"""
RAILMIND AI — Supabase Cloud Database Table Creator & Seeder
Connects to Supabase Cloud using service_role key to set up tables and seed initial WTT fleet.
"""

import os
import json
import logging
import requests
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).parent.parent / ".env")

logging.basicConfig(level=logging.INFO)
log = logging.getLogger("RAILMIND.SUPABASE")

SUPABASE_URL = os.getenv("SUPABASE_URL", "https://gsvakjaqcvpalieasnrk.supabase.co")
SUPABASE_KEY = os.getenv("SUPABASE_KEY", "")

headers = {
    "apikey": SUPABASE_KEY,
    "Authorization": f"Bearer {SUPABASE_KEY}",
    "Content-Type": "application/json",
    "Prefer": "return=representation"
}

# Initial WTT Train Fleet to seed
INITIAL_TRAINS = [
    {
        "id": "TR-101",
        "name": "Vande Bharat Express",
        "type": "Vande Bharat",
        "direction": "UP",
        "max_speed": 160,
        "current_speed": 140.0,
        "priority_weight": 1.0,
        "position_km": 0.5,
        "status": "RUNNING",
        "delay_min": 0.0,
        "held_in_loop": False,
        "current_block": "GZB-ALJN"
    },
    {
        "id": "TR-102",
        "name": "Howrah Rajdhani Express",
        "type": "Rajdhani",
        "direction": "UP",
        "max_speed": 130,
        "current_speed": 120.0,
        "priority_weight": 0.9,
        "position_km": 12.0,
        "status": "RUNNING",
        "delay_min": 1.2,
        "held_in_loop": False,
        "current_block": "GZB-ALJN"
    },
    {
        "id": "TR-103",
        "name": "Kashi Vishwanath Express",
        "type": "Superfast",
        "direction": "UP",
        "max_speed": 110,
        "current_speed": 95.0,
        "priority_weight": 0.75,
        "position_km": 28.0,
        "status": "RUNNING",
        "delay_min": 4.5,
        "held_in_loop": False,
        "current_block": "ALJN-TDL"
    },
    {
        "id": "TR-104",
        "name": "BOXN Coal Freight Rake",
        "type": "Goods",
        "direction": "UP",
        "max_speed": 75,
        "current_speed": 55.0,
        "priority_weight": 0.3,
        "position_km": 34.2,
        "status": "RUNNING",
        "delay_min": 14.8,
        "held_in_loop": True,
        "current_block": "ALJN-LOOP-1"
    },
    {
        "id": "TR-105",
        "name": "Jhansi Passenger Local",
        "type": "Passenger",
        "direction": "DOWN",
        "max_speed": 90,
        "current_speed": 70.0,
        "priority_weight": 0.5,
        "position_km": 62.0,
        "status": "RUNNING",
        "delay_min": 2.0,
        "held_in_loop": False,
        "current_block": "TDL-FZD"
    }
]

def seed_supabase():
    log.info(f"Connecting to Supabase Cloud at {SUPABASE_URL}...")
    
    # Check REST endpoint
    endpoint = f"{SUPABASE_URL}/rest/v1/trains"
    
    # 1. Upsert initial trains into Supabase REST API
    res = requests.post(endpoint, headers={**headers, "Prefer": "resolution=merge-duplicates"}, json=INITIAL_TRAINS)
    
    if res.status_code in [200, 201]:
        log.info("✅ Successfully created & seeded 'trains' table in Supabase Cloud!")
    else:
        log.info(f"Supabase REST status: {res.status_code} — {res.text}")
        
    # 2. Seed initial audit log
    audit_endpoint = f"{SUPABASE_URL}/rest/v1/audit_logs"
    audit_entry = [{
        "source": "SYSTEM",
        "action": "SUPABASE_CLOUD_INIT",
        "details": "RAILMIND AI Supabase Cloud Database initialized successfully",
        "status": "INFO"
    }]
    res_audit = requests.post(audit_endpoint, headers={**headers, "Prefer": "resolution=merge-duplicates"}, json=audit_entry)
    log.info(f"Audit log status: {res_audit.status_code}")

if __name__ == "__main__":
    seed_supabase()
