# Supabase Role-Based Auth & Multi-Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement Supabase Auth, RBAC user profiles, a unified `/login` page, and dedicated role routes for Section Controller (`/dashboard`), Station Masters (`/station-master`), and Passengers (`/passenger`).

**Architecture:** Create auth database tables in SQLite/Supabase, build FastAPI `/api/auth` endpoints, create React `AuthContext.jsx`, and build dedicated page routes (`/login`, `/station-master/page.jsx`, `/passenger/page.jsx`).

**Tech Stack:** Next.js 14, FastAPI (Python), SQLite3 / Supabase REST API, Tailwind CSS, Lucide React icons.

## Global Constraints

- Follow existing dark mode / glassmorphism aesthetic (`bg-slate-950`, `border-slate-800`, `text-slate-100`).
- Pre-seed standard demo login accounts for immediate SIH evaluator testing.
- Maintain zero breaking changes to existing simulation endpoints or PPO agent inference.

---

### Task 1: Backend Database & Auth Router (`backend/routers/auth.py`)

**Files:**
- Create: `backend/routers/auth.py`
- Modify: `backend/db/database.py`
- Modify: `backend/main.py`

**Interfaces:**
- Produces: `POST /api/auth/login`, `POST /api/auth/register`, `GET /api/auth/me`, `POST /api/auth/assign_station`

- [ ] **Step 1: Update `database.py` to add `user_profiles` table and seed demo accounts**

Add SQL table initialization in `database.py`:
```python
cursor.execute("""
CREATE TABLE IF NOT EXISTS user_profiles (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'PASSENGER',
    assigned_station TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
""")
```

- [ ] **Step 2: Create `backend/routers/auth.py` with login & assignment handlers**

Create FastAPI router handling authentication and station assignment logic.

- [ ] **Step 3: Include auth router in `backend/main.py`**

- [ ] **Step 4: Commit Task 1**

```bash
git add backend/routers/auth.py backend/db/database.py backend/main.py
git commit -m "feat: add user_profiles database table and backend auth router"
```

---

### Task 2: Frontend Auth Context & Unified Login Page (`src/app/login/page.jsx`)

**Files:**
- Create: `frontend/src/context/AuthContext.jsx`
- Create: `frontend/src/app/login/page.jsx`

**Interfaces:**
- Produces: Global `<AuthProvider>` and `/login` page with role selection tabs (Section Controller / Station Master / Passenger).

- [ ] **Step 1: Create `AuthContext.jsx`**

Manages logged-in user state (`user`, `role`, `assigned_station`), stores token in `localStorage`, and provides `login()`, `logout()`, `assignStation()` helpers.

- [ ] **Step 2: Create `/login/page.jsx`**

High-end Indian Railways Login & Registration page with 1-click quick-login buttons for SIH evaluators.

- [ ] **Step 3: Commit Task 2**

```bash
git add frontend/src/context/AuthContext.jsx frontend/src/app/login/page.jsx
git commit -m "feat: add AuthContext and unified Railway Login page"
```

---

### Task 3: Dedicated Station Master Workspace Page (`src/app/station-master/page.jsx`)

**Files:**
- Create: `frontend/src/app/station-master/page.jsx`

**Interfaces:**
- Produces: Dedicated page route for Station Masters, locked to their assigned station (e.g. `ALJN`), rendering full-screen track point switches, signal aspect levers, live approach rakes, and controller dispatch orders.

- [ ] **Step 1: Create `/station-master/page.jsx`**

Renders full-page Station Master terminal locked to `user.assigned_station`. Includes station selector override if user is a Section Controller.

- [ ] **Step 2: Commit Task 3**

```bash
git add frontend/src/app/station-master/page.jsx
git commit -m "feat: add dedicated Station Master page route"
```

---

### Task 4: Dedicated Passenger Public NTES Board Page (`src/app/passenger/page.jsx`)

**Files:**
- Create: `frontend/src/app/passenger/page.jsx`

**Interfaces:**
- Produces: Public-facing Passenger NTES LED Board page with station search, dynamic arrival/departure times, platform numbers, audio announcements, and TTE portal.

- [ ] **Step 1: Create `/passenger/page.jsx`**

Renders public LED Display Board with station selector, delay metrics, and PA announcement audio simulation.

- [ ] **Step 2: Commit Task 4**

```bash
git add frontend/src/app/passenger/page.jsx
git commit -m "feat: add dedicated Passenger NTES Public Display page route"
```

---

### Task 5: Integrate Station Master Assignment Desk into Controller Dashboard (`frontend/src/components/StationAssignmentModal.jsx`)

**Files:**
- Create: `frontend/src/components/StationAssignmentModal.jsx`
- Modify: `frontend/src/app/dashboard/page.jsx`

**Interfaces:**
- Produces: Modal on the Section Controller dashboard allowing the Controller to assign/re-assign Station Master accounts to specific stations.

- [ ] **Step 1: Create `StationAssignmentModal.jsx` and hook into `/dashboard`**

- [ ] **Step 2: Verify all 3 role flows and commit**

```bash
git add frontend/src/components/StationAssignmentModal.jsx frontend/src/app/dashboard/page.jsx
git commit -m "feat: add Station Assignment Modal for Section Controller"
```
