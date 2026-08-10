"""
Indian Railways Section Topology & Fleet Data Configuration
Section: Ghaziabad (GZB) - Kanpur Central (CNB) Corridor (90km)
High-density mixed passenger & freight traffic
"""

SECTION_NAME = "Ghaziabad (GZB) - Kanpur Central (CNB) High-Density Corridor"
SECTION_LENGTH_KM = 90.0

STATIONS = [
    {
        "id": "GZB",
        "name": "Ghaziabad Jn",
        "km": 0.0,
        "platforms": 4,
        "has_loop": True,
        "loop_capacity": 2,
        "code": "GZB"
    },
    {
        "id": "ALJN",
        "name": "Aligarh Jn",
        "km": 35.0,
        "platforms": 3,
        "has_loop": True,
        "loop_capacity": 2,
        "code": "ALJN"
    },
    {
        "id": "TDL",
        "name": "Tundla Jn",
        "km": 60.0,
        "platforms": 4,
        "has_loop": True,
        "loop_capacity": 3,
        "code": "TDL"
    },
    {
        "id": "FZD",
        "name": "Firozabad",
        "km": 72.0,
        "platforms": 2,
        "has_loop": True,
        "loop_capacity": 1,
        "code": "FZD"
    },
    {
        "id": "CNB",
        "name": "Kanpur Central",
        "km": 90.0,
        "platforms": 5,
        "has_loop": True,
        "loop_capacity": 4,
        "code": "CNB"
    }
]

BLOCK_SECTIONS = [
    {"id": "B1", "start_km": 0.0, "end_km": 12.0, "max_speed_kmh": 130, "gradient": "0.0%"},
    {"id": "B2", "start_km": 12.0, "end_km": 25.0, "max_speed_kmh": 130, "gradient": "+0.4%"},
    {"id": "B3", "start_km": 25.0, "end_km": 35.0, "max_speed_kmh": 110, "gradient": "-0.2%"},
    {"id": "B4", "start_km": 35.0, "end_km": 48.0, "max_speed_kmh": 130, "gradient": "0.0%"},
    {"id": "B5", "start_km": 48.0, "end_km": 60.0, "max_speed_kmh": 120, "gradient": "+0.3%"},
    {"id": "B6", "start_km": 60.0, "end_km": 72.0, "max_speed_kmh": 110, "gradient": "0.0%"},
    {"id": "B7", "start_km": 72.0, "end_km": 82.0, "max_speed_kmh": 130, "gradient": "-0.1%"},
    {"id": "B8", "start_km": 82.0, "end_km": 90.0, "max_speed_kmh": 100, "gradient": "0.0%"}
]

TRAIN_FLEET = [
    {
        "id": "VB-20102",
        "name": "Vande Bharat Express",
        "type": "Vande Bharat",
        "priority_weight": 1.0,
        "max_speed_kmh": 160,
        "length_m": 400,
        "direction": "UP",
        "scheduled_entry_min": 0.0,
        "scheduled_exit_min": 45.0,
        "color": "#00F2FE"
    },
    {
        "id": "RAJ-12302",
        "name": "Howrah Rajdhani Express",
        "type": "Rajdhani",
        "priority_weight": 0.95,
        "max_speed_kmh": 130,
        "length_m": 550,
        "direction": "UP",
        "scheduled_entry_min": 20.0,
        "scheduled_exit_min": 70.0,
        "color": "#FF007F"
    },
    {
        "id": "G-901",
        "name": "BOXN Coal Freight Rake",
        "type": "Goods",
        "priority_weight": 0.20,
        "max_speed_kmh": 65,
        "length_m": 700,
        "direction": "DOWN",
        "scheduled_entry_min": 10.0,
        "scheduled_exit_min": 105.0,
        "color": "#10B981"
    },
    {
        "id": "SF-12258",
        "name": "Kashi Vishwanath Express",
        "type": "Superfast",
        "priority_weight": 0.80,
        "max_speed_kmh": 110,
        "length_m": 600,
        "direction": "UP",
        "scheduled_entry_min": 40.0,
        "scheduled_exit_min": 95.0,
        "color": "#8B5CF6"
    },
    {
        "id": "PAS-11101",
        "name": "Jhansi Passenger Local",
        "type": "Passenger",
        "priority_weight": 0.50,
        "max_speed_kmh": 80,
        "length_m": 450,
        "direction": "UP",
        "scheduled_entry_min": 60.0,
        "scheduled_exit_min": 135.0,
        "color": "#F59E0B"
    },
    {
        "id": "G-902",
        "name": "BTPN Petroleum Rake",
        "type": "Goods",
        "priority_weight": 0.25,
        "max_speed_kmh": 60,
        "length_m": 650,
        "direction": "DOWN",
        "scheduled_entry_min": 35.0,
        "scheduled_exit_min": 130.0,
        "color": "#06B6D4"
    },
    {
        "id": "PAS-14115",
        "name": "Allahabad Fast Local",
        "type": "Passenger",
        "priority_weight": 0.50,
        "max_speed_kmh": 80,
        "length_m": 500,
        "direction": "UP",
        "scheduled_entry_min": 75.0,
        "scheduled_exit_min": 150.0,
        "color": "#EC4899"
    },
    {
        "id": "VIP-S501",
        "name": "Inspection Special Car",
        "type": "Special",
        "priority_weight": 0.90,
        "max_speed_kmh": 120,
        "length_m": 200,
        "direction": "UP",
        "scheduled_entry_min": 90.0,
        "scheduled_exit_min": 155.0,
        "color": "#3B82F6"
    }
]
