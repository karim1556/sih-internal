# Station Master Terminal & Passenger NTES Display Design Specification

> **Date:** 2026-08-11  
> **Target System:** RAIL-OPT AI (RAILMIND AI) Control Platform  
> **Goal:** Build dedicated interactive UI views for Station Master Terminal & Passenger NTES Public Display to complete the multi-stakeholder ecosystem.

---

## 1. Executive Overview

To demonstrate the full multi-stakeholder capability of RAIL-OPT AI during SIH evaluation and pitch demonstrations, we are adding two dedicated interactive UI modules:
1. **Station Master Terminal (`StationMasterTerminalModal.jsx`):** Allows Station Masters at Ghaziabad, Aligarh, Tundla, Firozabad, or Kanpur Central to receive live divert/precedence orders from the Section Controller AI, view station loop/platform track occupancy, toggle physical track points and signals, and acknowledge execution.
2. **Passenger & TTE NTES Display (`PassengerNtesModal.jsx`):** Provides a public-facing digital station display board (mimicking Indian Railways station LED boards) and TTE mobile coach/platform view showing real-time arrival times, delays, platform numbers, and dynamic updates driven by RAIL-OPT AI.

---

## 2. Component Design & Interfaces

### 2.1 Station Master Terminal (`src/components/StationMasterTerminalModal.jsx`)

#### Features:
- **Station Selector Header:** Toggle active station view between `GZB`, `ALJN`, `TDL`, `FZD`, and `CNB`.
- **Live Station Track Layout:** Graphical status of Main Line, Loop Lines (1 to 4), and Platform Bays showing track occupancy (`VACANT`, `OCCUPIED`, `HELD`).
- **Incoming Operational Orders Feed:** Displays real-time dispatch orders from Section Controller AI:
  - *Order Example:* `"Divert PAS-11101 (Jhansi Passenger) to Loop Line 1 to yield Main Line for VB-20102 (Vande Bharat Express)."`
  - *Severity Indicator:* High / Medium / Normal.
- **Track Points & Signal Lever Controls:**
  - Track Point Lever: `NORMAL (Main)` vs `REVERSE (Loop Line)`.
  - Signal Aspect Lever: `GREEN`, `YELLOW`, `DOUBLE_YELLOW`, `RED`.
- **Execution Button:** `"Acknowledge Order & Set Points"` — Sends action to backend (`/override` or `/step`), updates live simulation state, and writes an entry to `audit_logs`.

### 2.2 Passenger & TTE NTES Display (`src/components/PassengerNtesModal.jsx`)

#### Features:
- **Station LED Display Board Styling:** High-contrast dark navy backdrop with glowing amber/cyan LED font styling mimicking official Indian Railways National Train Enquiry System (NTES) station boards.
- **Live Train Board Table:**
  - **Train No. & Name:** e.g., `20102 | VANDE BHARAT EXP`
  - **Scheduled vs. Expected Time:** e.g., `14:30 | 14:30 (On Time)`
  - **Platform Allocation:** e.g., `PF 1`
  - **Status Badge:** `APPROACHING`, `AT PLATFORM`, `DEPARTED`, `HOLD AT LOOP`
- **TTE Mobile View Tab:** Onboard conductor view listing train coach position, delay mins, passenger transfer alerts, and next halt schedule.

### 2.3 Navigation Integration (`Header.jsx` & `Navbar.jsx`)

- Add 2 quick-access control buttons in `Header.jsx`:
  - `[ 🚉 Station Master Console ]`
  - `[ 📱 Passenger NTES Display ]`
- Enables 1-click modal launching from anywhere in the platform during pitch demonstrations.

---

## 3. Data Flow & API Connectivity

```
 ┌───────────────────────────┐         ┌───────────────────────────┐
 │   FastAPI Backend Engine  │         │  Next.js Main Dashboard   │
 │   - WebSocket /ws Feed    │         │  - Section Controller AI  │
 └─────────────┬─────────────┘         └─────────────┬─────────────┘
               │                                     │ Issues Orders
               ▼                                     ▼
 ┌─────────────────────────────────────────────────────────────────┐
 │                  STATION MASTER TERMINAL                        │
 │ - Station Selector (GZB, ALJN, TDL, FZD, CNB)                  │
 │ - Incoming Orders Feed ("Divert PAS-11101 to Loop 1")           │
 │ - Point & Signal Aspect Controls ("Set Points & Acknowledge")   │
 └─────────────────────────────┬───────────────────────────────────┘
                               │ Updates Telemetry & NTES Stream
                               ▼
 ┌─────────────────────────────────────────────────────────────────┐
 │                 PASSENGER & TTE NTES DISPLAY                    │
 │ - Real-time LED Board (Train No, Expected Time, PF No, Status) │
 │ - TTE Mobile View (Coach allocation & delay alerts)             │
 └─────────────────────────────────────────────────────────────────┘
```

---

## 4. Verification Plan

1. **Station Master Flow:** Launch modal, switch station to Aligarh (`ALJN`), trigger a disruption/hold in simulation, verify incoming order appears, click "Acknowledge Order & Set Points", confirm DB audit log entry.
2. **Passenger NTES Flow:** Launch modal, switch station to Kanpur (`CNB`), verify live schedule table updates dynamically as simulation time advances.
3. **Responsive UI & Dark Mode:** Verify visual styling matches existing dark mode / glassmorphism aesthetic.
