from fastapi import APIRouter

router = APIRouter(prefix="/api/national", tags=["national"])

@router.get("/grid-state")
def get_grid_state():
    nodes = [
        {"id": "NDLS", "name": "New Delhi", "x": 10, "y": 20, "status": "nominal"},
        {"id": "GZB", "name": "Ghaziabad Jn", "x": 22, "y": 25, "status": "nominal"},
        {"id": "CNB", "name": "Kanpur Central", "x": 42, "y": 45, "status": "warning"},
        {"id": "LKO", "name": "Lucknow Jn", "x": 52, "y": 30, "status": "nominal"},
        {"id": "PRYJ", "name": "Prayagraj Jn", "x": 62, "y": 55, "status": "warning"},
        {"id": "BSB", "name": "Varanasi Jn", "x": 78, "y": 45, "status": "nominal"},
        {"id": "DDU", "name": "Pt. DD Upadhyaya", "x": 86, "y": 60, "status": "nominal"},
        {"id": "HWH", "name": "Howrah Jn", "x": 135, "y": 75, "status": "nominal"},
    ]

    edges = [
        {
            "id": "NDLS-GZB",
            "source": "NDLS",
            "target": "GZB",
            "name": "New Delhi → Ghaziabad",
            "capacity": "12 trains/hr",
            "current_trains": 9,
            "occupancy": "75%",
            "status": "nominal",
            "upcoming_conflict": "None",
            "affected_trains": 0,
            "ai_recommendation": "Maintain scheduled line headway",
            "expected_result": "On-Time Dispatch (100%)"
        },
        {
            "id": "GZB-CNB",
            "source": "GZB",
            "target": "CNB",
            "name": "Ghaziabad → Kanpur Central",
            "capacity": "10 trains/hr",
            "current_trains": 8,
            "occupancy": "80%",
            "status": "nominal",
            "upcoming_conflict": "None (Core PPO Active)",
            "affected_trains": 0,
            "ai_recommendation": "Vande Bharat priority green wave active",
            "expected_result": "Delay 0.0 min"
        },
        {
            "id": "CNB-LKO",
            "source": "CNB",
            "target": "LKO",
            "name": "Kanpur → Lucknow",
            "capacity": "6 trains/hr",
            "current_trains": 5,
            "occupancy": "83%",
            "status": "nominal",
            "upcoming_conflict": "None",
            "affected_trains": 0,
            "ai_recommendation": "Bi-directional headway clear",
            "expected_result": "On-Time"
        },
        {
            "id": "CNB-PRYJ",
            "source": "CNB",
            "target": "PRYJ",
            "name": "Kanpur → Prayagraj",
            "capacity": "8 trains/hr",
            "current_trains": 6,
            "occupancy": "74%",
            "status": "warning",
            "upcoming_conflict": "⚠ 12 min Headway Bottleneck",
            "affected_trains": 3,
            "ai_recommendation": "Hold Freight #50102 for 4 min at Kanpur Siding",
            "expected_result": "Network Delay ↓ 18.4%"
        },
        {
            "id": "LKO-BSB",
            "source": "LKO",
            "target": "BSB",
            "name": "Lucknow → Varanasi",
            "capacity": "7 trains/hr",
            "current_trains": 4,
            "occupancy": "57%",
            "status": "nominal",
            "upcoming_conflict": "None",
            "affected_trains": 0,
            "ai_recommendation": "Normal dispatch sequence",
            "expected_result": "Delay 0.0 min"
        },
        {
            "id": "PRYJ-DDU",
            "source": "PRYJ",
            "target": "DDU",
            "name": "Prayagraj → Pt. DD Upadhyaya",
            "capacity": "10 trains/hr",
            "current_trains": 7,
            "occupancy": "70%",
            "status": "nominal",
            "upcoming_conflict": "None",
            "affected_trains": 0,
            "ai_recommendation": "Maintain 2.5km spatial headway",
            "expected_result": "Clear corridor"
        },
        {
            "id": "BSB-DDU",
            "source": "BSB",
            "target": "DDU",
            "name": "Varanasi → Pt. DD Upadhyaya",
            "capacity": "6 trains/hr",
            "current_trains": 3,
            "occupancy": "50%",
            "status": "nominal",
            "upcoming_conflict": "None",
            "affected_trains": 0,
            "ai_recommendation": "Normal operational flow",
            "expected_result": "On-Time"
        },
        {
            "id": "DDU-HWH",
            "source": "DDU",
            "target": "HWH",
            "name": "Pt. DD Upadhyaya → Howrah",
            "capacity": "14 trains/hr",
            "current_trains": 11,
            "occupancy": "78%",
            "status": "nominal",
            "upcoming_conflict": "None",
            "affected_trains": 0,
            "ai_recommendation": "High density dispatch active",
            "expected_result": "Optimal Flow"
        }
    ]

    return {"nodes": nodes, "edges": edges}
