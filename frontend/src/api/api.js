const BASE_URL = 'http://localhost:8000';

const MOCK_STATE = {
  grid_health: 'stable',
  total_generation_kw: 15420,
  total_demand_kw: 14800,
  net_kw: 620,
  grid_frequency_hz: 50.02,
  carbon_saved_kg: 8430,
  assets: [
    { asset_id: 'solar-alpha', type: 'solar', status: 'active', current_kw: 4200 },
    { asset_id: 'wind-beta', type: 'wind', status: 'active', current_kw: 8100 },
    { asset_id: 'battery-gamma', type: 'battery', status: 'charging', soc_pct: 64, current_kw: -2000 },
    { asset_id: 'ev-fleet-1', type: 'ev', status: 'discharging', soc_pct: 82, current_kw: 5120 }
  ]
};

const MOCK_LOGS = [
  {
    id: 1,
    timestamp: new Date().toISOString(),
    grid_health: 'stable',
    reasoning: 'Grid operating within normal parameters. Excess solar directed to fleet charging.',
    commands: [
      { asset_id: 'battery-gamma', action: 'CHARGE', power_kw: 2000 },
      { asset_id: 'ev-fleet-1', action: 'DISCHARGE', power_kw: 1000 }
    ]
  },
  {
    id: 2,
    timestamp: new Date(Date.now() - 10000).toISOString(),
    grid_health: 'warning',
    reasoning: 'Brief frequency dip detected. Commanded battery to discharge temporarily.',
    commands: [
      { asset_id: 'battery-gamma', action: 'DISCHARGE', power_kw: 5000 }
    ]
  }
];

// Helper to simulate network delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const fetchGridState = async () => {
  try {
    const res = await fetch(`${BASE_URL}/grid/state`);
    if (!res.ok) throw new Error('Network response was not ok');
    const data = await res.json();

    if (data && data.grid && Array.isArray(data.assets)) {
      return {
        ...data.grid,
        assets: data.assets.map((asset) => ({
          ...asset,
          asset_id: asset.asset_id ?? asset.id,
        })),
      };
    }

    return data;
  } catch (error) {
    console.warn("Backend not reachable. Using mock grid state.", error);
    await delay(300); // simulate latency
    
    // Slight randomization of mock data so polling looks active
    const randomizedState = {
      ...MOCK_STATE,
      total_generation_kw: MOCK_STATE.total_generation_kw + Math.floor(Math.random() * 500 - 250),
      total_demand_kw: MOCK_STATE.total_demand_kw + Math.floor(Math.random() * 400 - 200),
      grid_frequency_hz: 50 + (Math.random() * 0.1 - 0.05)
    };
    randomizedState.net_kw = randomizedState.total_generation_kw - randomizedState.total_demand_kw;
    
    // Optionally flip health based on net
    if (randomizedState.net_kw < -1000) randomizedState.grid_health = 'critical';
    else if (randomizedState.net_kw < 0) randomizedState.grid_health = 'warning';
    
    return randomizedState;
  }
};

export const fetchGridLogs = async () => {
  try {
    const res = await fetch(`${BASE_URL}/grid/log`);
    if (!res.ok) throw new Error('Network response was not ok');
    return await res.json();
  } catch {
    console.warn("Backend not reachable. Using mock grid logs.");
    await delay(300);
    return MOCK_LOGS;
  }
};

export const postAction = async (endpoint, payload = null) => {
  try {
    const options = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    };
    if (payload) {
      options.body = JSON.stringify(payload);
    }
    const res = await fetch(`${BASE_URL}${endpoint}`, options);
    if (!res.ok) throw new Error('Network response was not ok');
    return await res.json();
  } catch {
    console.warn(`Backend not reachable for POST ${endpoint}. Using mock success.`);
    await delay(400);
    return { status: 'success', message: 'Mock action executed' };
  }
};

export const postChat = async (question) => {
  try {
    const res = await fetch(`${BASE_URL}/chat/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question })
    });
    if (!res.ok) throw new Error('Network response was not ok');
    return await res.json();
  } catch {
    console.warn("Backend not reachable. Using mock chat response.");
    await delay(600);
    return {
      answer: `[SYSTEM_MOCK] Received query regarding "${question}". The grid is currently simulated. Please connect the real backend for actual diagnostic capabilities.`
    };
  }
};
