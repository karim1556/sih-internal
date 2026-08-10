# 🚂 RAIL-OPT AI — SIH Submission
## Maximizing Section Throughput Using AI-Powered Precise Train Traffic Control (Ministry of Railways)

An **AI-Native Decision-Support System** for Indian Railways Section Controllers powered by **Deep Reinforcement Learning (PyTorch PPO)** and **Google OR-Tools CP-SAT Baseline**.

---

## 📁 Project Structure

```
sih internal/
├── backend/                        # Python FastAPI + PyTorch PPO + OR-Tools Backend
│   ├── main.py                     # FastAPI REST API & WebSocket Server
│   ├── data/section_config.py      # Ghaziabad - Kanpur corridor topology & train fleet data
│   ├── env/railway_env.py          # Custom Gym RailwaySectionEnv (MDP State/Reward)
│   ├── models/ppo_agent.py         # PyTorch PPO Actor-Critic Neural Network + XAI Explainer
│   └── solvers/ortools_baseline.py # Google OR-Tools CP-SAT Constraint Programming Solver
└── frontend/                       # Next.js 14 App Router Control Dashboard
    ├── src/app/page.jsx            # Main Control Room Dashboard
    ├── src/components/             # Track Diagram, Marey Chart, RL Explainer, Benchmarks, Disruption Simulator
    └── src/services/api.js         # REST & WebSocket telemetry API client
```

---

## 🚀 How to Run

### 1. Backend (Python FastAPI)
```bash
cd backend
PYTHONPATH=. python3 -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```
- Endpoint: `http://127.0.0.1:8000/`

### 2. Frontend (Next.js 14)
```bash
cd frontend
npm run dev
```
- Dashboard: `http://localhost:3000/`
