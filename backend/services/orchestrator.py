from config import db
from services.gemini import get_dispatch_commands
from datetime import datetime

async def run_orchestration_cycle() -> dict:
    # 1. Fetch current grid state
    grid_doc = db.collection("grid").document("current_state").get()
    grid_state = grid_doc.to_dict()

    # 2. Fetch all assets
    asset_docs = db.collection("assets").stream()
    assets = [doc.to_dict() for doc in asset_docs]

    # 3. Ask Gemini for dispatch commands
    result = await get_dispatch_commands(grid_state, assets)

    # 4. Apply commands back to Firestore assets
    for cmd in result.get("commands", []):
        db.collection("assets").document(cmd["asset_id"]).update({
            "status": cmd["action"],
            "dispatched_kw": cmd.get("power_kw", 0),
        })

    # 5. Log the dispatch decision
    log_entry = {
        "timestamp": datetime.utcnow().isoformat(),
        "grid_state_snapshot": grid_state,
        "commands": result.get("commands", []),
        "grid_health": result.get("grid_health", "stable"),
        "reasoning": result.get("reasoning", ""),
        "carbon_saved_kg": result.get("carbon_saved_kg", 0.0),
    }
    db.collection("dispatch_log").add(log_entry)

    # 6. Update carbon counter on grid state
    current_carbon = grid_state.get("carbon_saved_kg", 0.0)
    db.collection("grid").document("current_state").update({
        "carbon_saved_kg": current_carbon + result.get("carbon_saved_kg", 0.0),
        "grid_health": result.get("grid_health", "stable"),
        "timestamp": datetime.utcnow().isoformat(),
    })

    return {**result, "assets_updated": len(result.get("commands", []))}