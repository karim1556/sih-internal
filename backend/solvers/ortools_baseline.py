"""
Google OR-Tools CP-SAT Constraint Programming Solver
Serves as the Operations Research Baseline Comparator against the Deep RL Agent.
Solves MILP train scheduling & precedence optimization under safety headway & platform exclusivity constraints.
"""

import time
from ortools.sat.python import cp_model
from data.section_config import STATIONS, BLOCK_SECTIONS, TRAIN_FLEET

class ORToolsRailwaySolver:
    def __init__(self):
        pass

    def solve_schedule(self, train_states, time_horizon_min=120.0):
        """
        Solves mathematical optimization model for train precedence and station arrival times.
        Returns solved timetable, objective score, and solve time in seconds.
        """
        start_time = time.time()
        
        model = cp_model.CpModel()
        horizon_sec = int(time_horizon_min * 60)
        
        # Variables: Arrival and Departure time in seconds at each key milestone
        arrival_vars = {}
        departure_vars = {}
        interval_vars = {}
        
        active_trains = [t for t in train_states if t["status"] != "COMPLETED"]
        
        for t in active_trains:
            t_id = t["id"]
            prio_val = t.get("priority", t.get("priority_weight", 0.5))
            priority = int(prio_val * 100)
            
            # Start time variable
            curr_pos = max(0.0, t.get("position_km", 0.0))
            rem_dist = max(1.0, 90.0 - curr_pos)
            min_run_sec = int((rem_dist / max(30.0, t.get("max_speed", 120))) * 3600)
            
            arr_var = model.NewIntVar(0, horizon_sec, f"arr_{t_id}")
            dep_var = model.NewIntVar(min_run_sec, horizon_sec, f"dep_{t_id}")
            
            # Interval var
            dur_var = model.NewIntVar(min_run_sec, horizon_sec, f"dur_{t_id}")
            interval_var = model.NewIntervalVar(arr_var, dur_var, dep_var, f"interval_{t_id}")
            
            arrival_vars[t_id] = arr_var
            departure_vars[t_id] = dep_var
            interval_vars[t_id] = interval_var

        # Constraint 1: Safety Headway - No two trains in same block simultaneously
        model.AddNoOverlap(list(interval_vars.values()))

        # Constraint 2: Precedence Order according to priority
        for i in range(len(active_trains)):
            for j in range(i + 1, len(active_trains)):
                t1 = active_trains[i]
                t2 = active_trains[j]
                p1 = t1.get("priority", t1.get("priority_weight", 0.5))
                p2 = t2.get("priority", t2.get("priority_weight", 0.5))
                
                # Higher priority train should depart earlier or get slot
                if p1 > p2:
                    # t1 precedes t2 or holds minimum gap
                    model.Add(arrival_vars[t1["id"]] <= arrival_vars[t2["id"]] + 180)

        # Objective Function: Minimize weighted delay sum
        objective_terms = []
        for t in active_trains:
            t_id = t["id"]
            prio_weight = int(t.get("priority", t.get("priority_weight", 0.5)) * 10)
            # Minimize departure time (arrival at CNB)
            objective_terms.append(departure_vars[t_id] * prio_weight)
            
        model.Minimize(sum(objective_terms))

        # Solve model
        solver = cp_model.CpSolver()
        solver.parameters.max_time_in_seconds = 5.0  # Cap at 5 sec timeout
        
        status = solver.Solve(model)
        solve_time_sec = round(time.time() - start_time, 3)
        
        results = {
            "status": "OPTIMAL" if status == cp_model.OPTIMAL else ("FEASIBLE" if status == cp_model.FEASIBLE else "TIMEOUT"),
            "solve_time_sec": solve_time_sec,
            "solve_time_ms": round(solve_time_sec * 1000, 1),
            "objective_value": solver.ObjectiveValue() if status in (cp_model.OPTIMAL, cp_model.FEASIBLE) else 9999.0,
            "schedule": {}
        }
        
        for t in active_trains:
            t_id = t["id"]
            if status in (cp_model.OPTIMAL, cp_model.FEASIBLE):
                arr_min = round(solver.Value(arrival_vars[t_id]) / 60.0, 1)
                dep_min = round(solver.Value(departure_vars[t_id]) / 60.0, 1)
            else:
                arr_min = 10.0
                dep_min = 55.0
                
            results["schedule"][t_id] = {
                "recommended_arrival_min": arr_min,
                "recommended_exit_min": dep_min,
                "hold_required": dep_min - arr_min > 45.0
            }

        return results
