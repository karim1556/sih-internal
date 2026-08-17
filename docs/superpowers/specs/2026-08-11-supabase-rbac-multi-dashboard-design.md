# Supabase Role-Based Authentication & Multi-Dashboard System Design Specification

> **Date:** 2026-08-11  
> **Target System:** RAIL-OPT AI (RAILMIND AI) Control Platform  
> **Goal:** Transform the single-dashboard interface into an authentic multi-user operational ecosystem with Supabase Authentication, Role-Based Access Control (RBAC), and dedicated role-specific dashboards for Section Controller, Station Masters, and Passengers.

---

## 1. Executive Summary & Operational Concept

In real Indian Railways operations:
- **1 Section Controller** oversees the entire 90km Ghaziabad–Kanpur Central section from the Divisional Control Office.
- **5 Station Masters** operate locally at each junction station (`GZB`, `ALJN`, `TDL`, `FZD`, `CNB`).
- **Passengers & TTEs** access public information terminals to track train arrivals, delays, and platform numbers.

We will integrate **Supabase Auth** with a custom Role-Based Access Control (RBAC) database architecture to provide 3 dedicated role-based portals:
1. **Unified Login Portal (`/login`):** Role-tailored login/registration page.
2. **Section Controller Master Desk (`/dashboard`):** Complete section control room with 3D twin, Marey chart, PPO agent, Groq AI co-pilot, and a new **Station Master Assignment Manager** to assign SM accounts to specific stations.
3. **Station Master Dedicated Terminal (`/station-master`):** Dedicated full-screen portal locked to the Station Master's assigned station (`assigned_station`), featuring station track points, signal aspect levers, and incoming controller AI dispatch orders.
4. **Passenger Public NTES Portal (`/passenger`):** Public LED arrivals/departures board, platform allocations, delay badges, and PA audio announcements.

---

## 2. System Architecture & RBAC Flow

```
                                    ┌─────────────────────────────┐
                                    │     UNIFIED LOGIN PAGE      │
                                    │          (/login)           │
                                    └──────────────┬──────────────┘
                                                   │
                                     Supabase Auth & User Profile Lookup
                                                   │
                   ┌───────────────────────────────┼───────────────────────────────┐
                   ▼                               ▼                               ▼
    ┌─────────────────────────────┐ ┌─────────────────────────────┐ ┌─────────────────────────────┐
    │  SECTION CONTROLLER ROUTE   │ │    STATION MASTER ROUTE     │ │       PASSENGER ROUTE       │
    │         (/dashboard)        │ │      (/station-master)      │ │         (/passenger)        │
    ├─────────────────────────────┤ ├─────────────────────────────┤ ├─────────────────────────────┤
    │ - Full 90km Section Control │ │ - Locked to Assigned Station│ │ - Public Station LED Board  │
    │ - 3D Digital Twin & Marey   │ │   (e.g., ALJN, TDL, GZB)    │ │ - Expected Times & Delays   │
    │ - PPO DRL Optimization      │ │ - Track Points & Signals    │ │ - Platform Assignments      │
    │ - SM Station Assignment Desk│ │ - Executes AI Dispatch Orders│ │ - PA Audio Announcements    │
    └─────────────────────────────┘ └─────────────────────────────┘ └─────────────────────────────┘
```

---

## 3. Database Schema Specifications

### 3.1 `user_profiles` Table (Supabase PostgreSQL / SQLite)

```sql
CREATE TABLE IF NOT EXISTS user_profiles (
    id TEXT PRIMARY KEY,                       -- UUID matching Supabase Auth user ID
    email TEXT UNIQUE NOT NULL,                -- User email
    full_name TEXT NOT NULL,                   -- Display name
    role TEXT NOT NULL DEFAULT 'PASSENGER',    -- 'SECTION_CONTROLLER', 'STATION_MASTER', 'PASSENGER'
    assigned_station TEXT,                     -- 'GZB', 'ALJN', 'TDL', 'FZD', 'CNB' (or NULL)
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
```

### 3.2 Pre-seeded Demo Accounts

| Role | Email | Password | Assigned Station / Permissions |
|---|---|---|---|
| **Section Controller** | `controller@railways.gov.in` | `railmind123` | Master Section Control (All Stations) |
| **Station Master (Aligarh)** | `sm.aligarh@railways.gov.in` | `aligarh123` | Locked to `ALJN` (Aligarh Junction) |
| **Station Master (Tundla)** | `sm.tundla@railways.gov.in` | `tundla123` | Locked to `TDL` (Tundla Junction) |
| **Station Master (Kanpur)** | `sm.kanpur@railways.gov.in` | `kanpur123` | Locked to `CNB` (Kanpur Central) |
| **Passenger** | `passenger@gmail.com` | `passenger123` | Public Read-Only Station Board |

---

## 4. Backend Endpoints & API Integration

### 4.1 New FastAPI Auth Router Endpoints (`backend/routers/auth.py`)

- `POST /api/auth/login` — Verifies credentials, returns JWT token + user profile with role & assigned station.
- `POST /api/auth/register` — Registers new user profile in DB.
- `GET /api/auth/me` — Returns logged-in user profile.
- `POST /api/auth/assign_station` — Controller endpoint to assign/re-assign a Station Master to a station (`{"user_id": "...", "station_id": "ALJN"}`).

---

## 5. Frontend Pages & Route Architecture

### 5.1 New Frontend Page Routes
1. **`frontend/src/app/login/page.jsx`:** Unified Railway Auth Login/Register page.
2. **`frontend/src/app/station-master/page.jsx`:** Dedicated Station Master workspace dashboard.
3. **`frontend/src/app/passenger/page.jsx`:** Public Passenger NTES LED Board page.
4. **`frontend/src/app/dashboard/page.jsx`:** Updated Section Controller Master Desk with Station Assignment Panel.

### 5.2 Navigation & Protected Route Guard (`src/context/AuthContext.jsx`)
- Global Auth Context wrapping the app.
- Checks local session / Supabase token on route change.
- Unauthenticated users attempting to access `/dashboard` or `/station-master` are redirected to `/login`.

---

## 6. Verification & Test Strategy

1. **Test Controller Login:** Log in as `controller@railways.gov.in`. Verify redirection to `/dashboard`. Verify ability to assign `sm.aligarh@railways.gov.in` to `ALJN`.
2. **Test Station Master Login:** Log in as `sm.aligarh@railways.gov.in`. Verify auto-redirection to `/station-master` with header reading *"Station Master Terminal — Aligarh Junction (ALJN)"*. Verify SM cannot access other station levers or section-wide PPO controls.
3. **Test Passenger Login:** Log in as `passenger@gmail.com`. Verify redirection to `/passenger` showing real-time LED arrivals/departures board.
