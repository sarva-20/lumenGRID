from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from config import db
from services.orchestrator import run_orchestration_cycle
from services.forecast import get_solar_forecast, get_wind_forecast
from datetime import datetime

router = APIRouter()

class GridStateUpdate(BaseModel):
    asset_id: str
    field: str
    value: float

class StressEvent(BaseModel):
    solar_drop_pct: float = 50.0
    ev_surge_count: int = 2

class SimulationRequest(BaseModel):
    cycles: int = 5
    generation_drop_per_cycle_pct: float = 5.0
    demand_increase_per_cycle_kw: float = 1.8

@router.get("/state")
async def get_grid_state():
    doc = db.collection("grid").document("current_state").get()
    assets = [d.to_dict() for d in db.collection("assets").stream()]
    return {"grid": doc.to_dict(), "assets": assets}

@router.post("/orchestrate")
async def orchestrate():
    result = await run_orchestration_cycle()
    return result

@router.get("/forecast")
async def forecast():
    solar = await get_solar_forecast()
    wind  = await get_wind_forecast()
    return {"solar": solar, "wind": wind}

@router.get("/log")
async def get_dispatch_log():
    docs = db.collection("dispatch_log").order_by(
        "timestamp", direction="DESCENDING"
    ).limit(10).stream()
    return [d.to_dict() for d in docs]

@router.post("/stress")
async def trigger_stress(event: StressEvent):
    doc = db.collection("grid").document("current_state").get()
    state = doc.to_dict()

    # Drop solar generation
    new_gen = state["total_generation_kw"] * (1 - event.solar_drop_pct / 100)
    # Spike demand from EVs
    new_demand = state["total_demand_kw"] + (event.ev_surge_count * 3.3)

    db.collection("grid").document("current_state").update({
        "total_generation_kw": round(new_gen, 2),
        "total_demand_kw": round(new_demand, 2),
        "net_kw": round(new_gen - new_demand, 2),
        "stress_event": True,
        "timestamp": datetime.utcnow().isoformat(),
    })
    # Auto-orchestrate after stress
    result = await run_orchestration_cycle()
    return {"stress_applied": True, "orchestration": result}

@router.post("/simulate")
async def simulate_cycles(sim: SimulationRequest):
    cycles = max(1, min(sim.cycles, 20))
    cycle_results = []

    for cycle in range(1, cycles + 1):
        doc = db.collection("grid").document("current_state").get()
        state = doc.to_dict() or {}

        current_generation = float(state.get("total_generation_kw", 0.0))
        current_demand = float(state.get("total_demand_kw", 0.0))

        new_gen = max(
            0.0,
            current_generation * (1 - (sim.generation_drop_per_cycle_pct / 100.0)),
        )
        new_demand = current_demand + sim.demand_increase_per_cycle_kw

        db.collection("grid").document("current_state").update({
            "total_generation_kw": round(new_gen, 2),
            "total_demand_kw": round(new_demand, 2),
            "net_kw": round(new_gen - new_demand, 2),
            "stress_event": True,
            "timestamp": datetime.utcnow().isoformat(),
        })

        orchestration = await run_orchestration_cycle()
        cycle_results.append({
            "cycle": cycle,
            "applied_state": {
                "total_generation_kw": round(new_gen, 2),
                "total_demand_kw": round(new_demand, 2),
                "net_kw": round(new_gen - new_demand, 2),
            },
            "orchestration": orchestration,
        })

    return {
        "simulation_ran": True,
        "cycles": cycles,
        "results": cycle_results,
    }

@router.post("/reset")
async def reset_grid():
    db.collection("grid").document("current_state").update({
        "total_generation_kw": 10.3,
        "total_demand_kw": 8.5,
        "net_kw": 1.8,
        "stress_event": False,
        "grid_health": "stable",
        "timestamp": datetime.utcnow().isoformat(),
    })
    return {"reset": True}