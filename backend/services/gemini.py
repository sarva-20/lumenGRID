import json

from config import client, model_name


def _extract_json(text: str) -> str:
    cleaned = text.strip()
    if cleaned.startswith("```"):
        parts = cleaned.split("```")
        if len(parts) > 1:
            cleaned = parts[1]
        if cleaned.startswith("json"):
            cleaned = cleaned[4:]
    return cleaned.strip()

async def get_dispatch_commands(grid_state: dict, assets: list) -> dict:
    prompt = f"""
You are an AI grid orchestrator for a Virtual Power Plant in India.

Current grid state:
{json.dumps(grid_state, indent=2)}

Connected assets:
{json.dumps(assets, indent=2)}

Rules:
- net_kw > 0 (surplus): charge batteries and EVs
- net_kw < 0 (deficit): discharge batteries, defer EVs
- grid_frequency_hz < 49.9: emergency, discharge all storage

Respond ONLY with this JSON, no markdown:
{{
  "commands": [
    {{"asset_id": "batt-01", "action": "charge", "power_kw": 2.5}}
  ],
  "grid_health": "stable",
  "reasoning": "one sentence",
  "carbon_saved_kg": 0.5
}}
"""
    response = client.models.generate_content(model=model_name, contents=prompt)
    text = response.text or "{}"
    return json.loads(_extract_json(text))


async def chat_with_grid(question: str, grid_state: dict, dispatch_log: list) -> str:
    facts = f"""
FACTS ONLY — cite these exact values in your answer:
- net_kw: {grid_state.get('net_kw')}
- total_generation_kw: {grid_state.get('total_generation_kw')}
- total_demand_kw: {grid_state.get('total_demand_kw')}
- grid_frequency_hz: {grid_state.get('grid_frequency_hz')}
- stress_event: {grid_state.get('stress_event')}
- carbon_saved_kg: {grid_state.get('carbon_saved_kg')}
- last_reasoning: {dispatch_log[-1].get('reasoning') if dispatch_log else 'none'}
- last_commands: {dispatch_log[-1].get('commands') if dispatch_log else 'none'}

RULES: Only use the numbers above. Never say "maximum" or "full" unless the data says so. If unsure, say "data not available."
"""
    prompt = f"{facts}\n\nUser question: {question}\n\nAnswer in 2-3 sentences using only the facts above."
    
    response = client.models.generate_content(model=model_name, contents=prompt)
    return response.text.strip()