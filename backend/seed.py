import asyncio
from config import db
from datetime import datetime

assets = [
    {"id": "solar-01", "type": "solar",   "capacity_kw": 10.0, "current_kw": 7.2,  "status": "generating"},
    {"id": "wind-01",  "type": "wind",    "capacity_kw": 5.0,  "current_kw": 3.1,  "status": "generating"},
    {"id": "batt-01",  "type": "battery", "capacity_kwh": 20.0,"soc_pct": 65.0,    "status": "idle"},
    {"id": "ev-01",    "type": "ev",      "capacity_kwh": 60.0,"soc_pct": 30.0,    "status": "plugged"},
    {"id": "ev-02",    "type": "ev",      "capacity_kwh": 40.0,"soc_pct": 55.0,    "status": "plugged"},
]

grid_state = {
    "timestamp": datetime.utcnow().isoformat(),
    "total_generation_kw": 10.3,
    "total_demand_kw": 8.5,
    "net_kw": 1.8,          # positive = surplus
    "grid_frequency_hz": 49.98,
    "carbon_saved_kg": 0.0,
    "stress_event": False,
}

def seed():
    # Write assets
    for asset in assets:
        db.collection("assets").document(asset["id"]).set(asset)
        print(f"Seeded {asset['id']}")

    # Write grid state
    db.collection("grid").document("current_state").set(grid_state)
    print("Seeded grid/current_state")

if __name__ == "__main__":
    seed()