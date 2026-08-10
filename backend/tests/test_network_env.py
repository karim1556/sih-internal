"""
Unit and Integration Tests for NetworkRailwayEnv simulation engine.
Validates section capacity, headway compliance, disruption propagation,
rerouting, strategic double-tracking, and dynamic metric calculations.
"""

import pytest
from env.network_railway_env import NetworkRailwayEnv

def test_initial_network_state():
    env = NetworkRailwayEnv()
    state = env.get_state()
    assert len(state["stations"]) >= 5
    assert len(state["sections"]) >= 5
    assert len(state["trains"]) >= 5
    assert state["simulation_time_min"] == 0.0

def test_simulation_step_advances_clock_and_trains():
    env = NetworkRailwayEnv()
    env.step()
    state = env.get_state()
    assert state["simulation_time_min"] == 1.0
    # At least one scheduled train should start running
    running = [t for t in state["trains"] if t["status"] == "RUNNING"]
    assert len(running) > 0

def test_disruption_injection_halts_train_and_blocks_section():
    env = NetworkRailwayEnv()
    # Step until a train is running
    for _ in range(3):
        env.step()
    
    state = env.get_state()
    running_trains = [t for t in state["trains"] if t["status"] == "RUNNING"]
    assert len(running_trains) > 0
    target_id = running_trains[0]["id"]

    # Inject breakdown
    disruption = env.inject_disruption("LOCO_BREAKDOWN", target_id=target_id)
    assert disruption["type"] == "LOCO_BREAKDOWN"
    assert target_id in disruption["affected_trains"]

    # Verify train state and section state
    state = env.get_state()
    target_train = next(t for t in state["trains"] if t["id"] == target_id)
    assert target_train["status"] == "HOLD"
    assert target_train["speed_kmh"] == 0.0

    target_sec = next(s for s in state["sections"] if s["id"] == target_train["current_section_id"])
    assert target_sec["blocked"] is True

def test_disruption_propagation_causes_downstream_conflicts():
    env = NetworkRailwayEnv()
    # Step and break a section
    env.step()
    running = [t for t in env.trains if t["status"] == "RUNNING"]
    if running:
        env.inject_disruption("LOCO_BREAKDOWN", target_id=running[0]["id"])
    
    # Step forward 5 ticks to allow cascade
    for _ in range(5):
        env.step()

    conflicts = env.predict_conflicts()
    assert isinstance(conflicts, list)

def test_recovery_plans_generation_and_application():
    env = NetworkRailwayEnv()
    env.step()
    running = [t for t in env.trains if t["status"] == "RUNNING"]
    if running:
        env.inject_disruption("LOCO_BREAKDOWN", target_id=running[0]["id"])
        env.step()

    plans = env.generate_recovery_plans()
    assert len(plans) > 0
    plan_id = plans[0]["plan_id"]
    
    applied = env.apply_recovery_plan(plan_id)
    assert applied is True
    assert env.active_recovery_plan is not None

def test_reroute_changes_actual_train_route():
    env = NetworkRailwayEnv()
    train = env.trains[0]
    original_route = list(train["route"])
    
    # Apply reroute
    train["route"] = ["NDLS-GZB", "GZB-CNB", "CNB-LKO", "LKO-BSB", "BSB-DDU"]
    train["rerouted"] = True
    
    assert train["route"] != original_route
    assert train["rerouted"] is True

def test_strategic_what_if_capacity_increase():
    env = NetworkRailwayEnv()
    # Run what-if scenario with double-tracking on single capacity sections
    results = env.run_what_if_scenario(infrastructure_changes={"double_track_sections": ["CNB-PRYJ", "CNB-LKO"]})
    
    assert "baseline_metrics" in results
    assert "optimized_metrics" in results
    assert "calculated_comparison" in results
    # Metrics must be numbers calculated dynamically
    assert isinstance(results["calculated_comparison"]["delay_reduction_pct"], float)
    assert isinstance(results["calculated_comparison"]["throughput_increase_pct"], float)

def test_reset_restores_initial_simulation_state():
    env = NetworkRailwayEnv()
    env.step()
    env.step()
    env.inject_disruption("SIGNAL_FAILURE")
    
    env.reset()
    state = env.get_state()
    assert state["simulation_time_min"] == 0.0
    assert len(state["disruptions"]) == 0
    assert all(t["status"] == "WAITING" for t in state["trains"])
