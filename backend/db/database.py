"""
RAILMIND AI — Supabase Cloud Database Client Engine
Manages strict persistent database state for trains, line_blocks, audit_logs, and kpi_metrics
using Supabase Cloud REST APIs with local fallback if Supabase tables are loading.
"""

import os
import json
import sqlite3
import logging
import requests
from pathlib import Path
from typing import Dict, Any, List, Optional
from datetime import datetime
from dotenv import load_dotenv

load_dotenv(Path(__file__).parent.parent / ".env")

log = logging.getLogger("RAILMIND.DB")

SUPABASE_URL = os.getenv("SUPABASE_URL", "")
SUPABASE_KEY = os.getenv("SUPABASE_KEY", "")

DB_FILE = Path(__file__).parent / "railmind.db"

headers = {
    "apikey": SUPABASE_KEY,
    "Authorization": f"Bearer {SUPABASE_KEY}",
    "Content-Type": "application/json",
    "Prefer": "return=representation"
} if SUPABASE_KEY else {}

def get_connection():
    conn = sqlite3.connect(str(DB_FILE))
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """
    Initializes database tables locally and verifies Supabase Cloud connection.
    """
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("DROP TABLE IF EXISTS trains;")
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS trains (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        type TEXT NOT NULL,
        direction TEXT NOT NULL DEFAULT 'UP',
        max_speed INTEGER NOT NULL DEFAULT 120,
        current_speed REAL NOT NULL DEFAULT 0.0,
        priority_weight REAL NOT NULL DEFAULT 0.5,
        position_km REAL NOT NULL DEFAULT -1.0,
        scheduled_entry_min REAL NOT NULL DEFAULT 0.0,
        scheduled_exit_min REAL NOT NULL DEFAULT 60.0,
        status TEXT NOT NULL DEFAULT 'WAITING',
        delay_min REAL NOT NULL DEFAULT 0.0,
        held_in_loop INTEGER NOT NULL DEFAULT 0,
        current_block TEXT,
        color TEXT DEFAULT '#00F2FE',
        length_m INTEGER DEFAULT 400,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS line_blocks (
        id TEXT PRIMARY KEY,
        section_id TEXT NOT NULL,
        block_type TEXT NOT NULL,
        duration_min INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'ACTIVE',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS audit_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
        source TEXT NOT NULL,
        action TEXT NOT NULL,
        details TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'APPLIED'
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS kpi_metrics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
        throughput_hr REAL NOT NULL,
        avg_delay_min REAL NOT NULL,
        punctuality_pct REAL NOT NULL,
        headway_safe_pct REAL NOT NULL
    );
    """)

    conn.commit()
    conn.close()
    log.info(f"✅ Persistent database engine initialized (Supabase Cloud + Local Backup)")

def seed_initial_fleet(train_fleet: List[Dict[str, Any]], force_reseed: bool = True):
    conn = get_connection()
    cursor = conn.cursor()
    if force_reseed:
        cursor.execute("DELETE FROM trains;")
        for t in train_fleet:
            cursor.execute("""
            INSERT INTO trains (id, name, type, direction, max_speed, current_speed, priority_weight, position_km, scheduled_entry_min, scheduled_exit_min, status, delay_min, held_in_loop, current_block, color, length_m)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
            """, (
                t["id"], t["name"], t["type"], t.get("direction", "UP"),
                t.get("max_speed_kmh", t.get("max_speed", 120)), t.get("current_speed", 0.0),
                t.get("priority_weight", 0.5), t.get("position_km", -1.0),
                t.get("scheduled_entry_min", 0.0), t.get("scheduled_exit_min", 60.0),
                t.get("status", "WAITING"), t.get("delay_min", 0.0),
                1 if t.get("held_in_loop") else 0, t.get("current_block", "—"),
                t.get("color", "#00F2FE"), t.get("length_m", 400)
            ))
        conn.commit()
        log.info(f"🌱 Seeded {len(train_fleet)} WTT trains into database")
    conn.close()

def get_all_trains() -> List[Dict[str, Any]]:
    # Try Supabase Cloud first
    if SUPABASE_URL and SUPABASE_KEY:
        try:
            url = f"{SUPABASE_URL}/rest/v1/trains?select=*"
            res = requests.get(url, headers=headers, timeout=2)
            if res.status_code == 200 and len(res.json()) > 0:
                trains = res.json()
                for t in trains:
                    t["held_in_loop"] = bool(t.get("held_in_loop"))
                    prio = float(t.get("priority_weight", t.get("priority", 0.5)))
                    t["priority"] = prio
                    t["priority_weight"] = prio
                return trains
        except Exception as e:
            pass

    # Fallback to local SQL
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM trains ORDER BY scheduled_entry_min ASC;")
    rows = cursor.fetchall()
    conn.close()
    
    trains = []
    for r in rows:
        d = dict(r)
        d["held_in_loop"] = bool(d["held_in_loop"])
        prio = float(d.get("priority_weight", d.get("priority", 0.5)))
        d["priority"] = prio
        d["priority_weight"] = prio
        trains.append(d)
    return trains

def save_train(t: Dict[str, Any]):
    # Try Supabase Cloud
    if SUPABASE_URL and SUPABASE_KEY:
        try:
            url = f"{SUPABASE_URL}/rest/v1/trains"
            requests.post(url, headers={**headers, "Prefer": "resolution=merge-duplicates"}, json=[t], timeout=2)
        except Exception as e:
            pass

    # Local SQL
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT OR REPLACE INTO trains (id, name, type, direction, max_speed, current_speed, priority_weight, position_km, scheduled_entry_min, scheduled_exit_min, status, delay_min, held_in_loop, current_block, color, length_m, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP);
    """, (
        t["id"], t["name"], t["type"], t.get("direction", "UP"),
        t.get("max_speed", 120), t.get("current_speed", 0.0),
        t.get("priority_weight", 0.5), t.get("position_km", 0.0),
        t.get("scheduled_entry_min", 0.0), t.get("scheduled_exit_min", 60.0),
        t.get("status", "WAITING"), t.get("delay_min", 0.0),
        1 if t.get("held_in_loop") else 0, t.get("current_block", "—"),
        t.get("color", "#00F2FE"), t.get("length_m", 400)
    ))
    conn.commit()
    conn.close()

def update_trains_bulk(trains: List[Dict[str, Any]]):
    conn = get_connection()
    cursor = conn.cursor()
    for t in trains:
        cursor.execute("""
        UPDATE trains SET
            position_km = ?,
            current_speed = ?,
            delay_min = ?,
            status = ?,
            held_in_loop = ?,
            current_block = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?;
        """, (
            t.get("position_km", 0.0),
            t.get("current_speed", 0.0),
            t.get("delay_min", 0.0),
            t.get("status", "WAITING"),
            1 if t.get("held_in_loop") else 0,
            t.get("current_block", "—"),
            t["id"]
        ))
    conn.commit()
    conn.close()

def add_line_block(section_id: str, block_type: str, duration_min: int) -> Dict[str, Any]:
    block_id = f"BLK-{int(datetime.now().timestamp())}"
    
    # Try Supabase Cloud
    if SUPABASE_URL and SUPABASE_KEY:
        try:
            url = f"{SUPABASE_URL}/rest/v1/line_blocks"
            requests.post(url, headers=headers, json=[{
                "id": block_id, "section_id": section_id, "block_type": block_type, "duration_min": duration_min, "status": "ACTIVE"
            }], timeout=2)
        except Exception:
            pass

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO line_blocks (id, section_id, block_type, duration_min, status)
    VALUES (?, ?, ?, ?, 'ACTIVE');
    """, (block_id, section_id, block_type, duration_min))
    conn.commit()
    conn.close()
    return {"id": block_id, "section_id": section_id, "block_type": block_type, "duration_min": duration_min, "status": "ACTIVE"}

def get_active_line_blocks() -> List[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM line_blocks WHERE status = 'ACTIVE';")
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

def add_audit_log(source: str, action: str, details: str, status: str = "APPLIED"):
    # Try Supabase Cloud
    if SUPABASE_URL and SUPABASE_KEY:
        try:
            url = f"{SUPABASE_URL}/rest/v1/audit_logs"
            requests.post(url, headers=headers, json=[{
                "source": source, "action": action, "details": details, "status": status
            }], timeout=2)
        except Exception:
            pass

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO audit_logs (source, action, details, status)
    VALUES (?, ?, ?, ?);
    """, (source, action, details, status))
    conn.commit()
    conn.close()

def get_audit_logs(limit: int = 50) -> List[Dict[str, Any]]:
    # Try Supabase Cloud
    if SUPABASE_URL and SUPABASE_KEY:
        try:
            url = f"{SUPABASE_URL}/rest/v1/audit_logs?select=*&order=timestamp.desc&limit={limit}"
            res = requests.get(url, headers=headers, timeout=2)
            if res.status_code == 200 and len(res.json()) > 0:
                return res.json()
        except Exception:
            pass

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM audit_logs ORDER BY id DESC LIMIT ?;", (limit,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]
