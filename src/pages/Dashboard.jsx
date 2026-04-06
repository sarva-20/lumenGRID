import { useState, useEffect } from 'react';
import { fetchGridState, postAction } from '../api/api';

const Dashboard = () => {
  const [gridState, setGridState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    let intervalId;

    const loadData = async () => {
      const data = await fetchGridState();
      setGridState(data);
      setLoading(false);
    };

    loadData();
    intervalId = setInterval(loadData, 5000);

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  const handleAction = async (endpoint, payload = null) => {
    setActionLoading(true);
    await postAction(endpoint, payload);
    // Optimistic UI refresh
    const data = await fetchGridState();
    setGridState(data);
    setActionLoading(false);
  };

  if (loading || !gridState) {
    return <div className="p-4 text-center">INITIALIZING LUMEGRID...</div>;
  }

  return (
    <div>
      <div className="health-container">
        <div>
          <h2>SYSTEM STATUS</h2>
          <div className="text-muted" style={{ fontSize: '0.85rem' }}>Active monitoring engaged</div>
        </div>
        <div className={`badge ${gridState.grid_health}`}>
          {gridState.grid_health}
        </div>
      </div>

      <div className="metrics-row">
        <div className="card metric-card">
          <div className="metric-label">Total Generation</div>
          <div className="metric-value">
            {gridState.total_generation_kw.toLocaleString()} <span className="metric-unit">kW</span>
          </div>
        </div>
        <div className="card metric-card">
          <div className="metric-label">Total Demand</div>
          <div className="metric-value">
            {gridState.total_demand_kw.toLocaleString()} <span className="metric-unit">kW</span>
          </div>
        </div>
        <div className="card metric-card">
          <div className="metric-label">Net Flux</div>
          <div className="metric-value" style={{ color: gridState.net_kw < 0 ? 'var(--status-critical)' : 'inherit' }}>
            {gridState.net_kw > 0 ? '+' : ''}{gridState.net_kw.toLocaleString()} <span className="metric-unit">kW</span>
          </div>
        </div>
      </div>

      <div className="flex justify-between mb-2 gap-4">
        <div className="card flex-1" style={{ flex: 1 }}>
          <div className="metric-label">Grid Frequency</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{gridState.grid_frequency_hz.toFixed(2)} Hz</div>
        </div>
        <div className="card flex-1" style={{ flex: 1 }}>
          <div className="metric-label">Carbon Saved (session)</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--status-stable)' }}>{gridState.carbon_saved_kg.toLocaleString()} kg</div>
        </div>
      </div>

      <h3 className="mt-2 text-muted" style={{ textTransform: 'uppercase', marginBottom: '1rem', marginTop: '2rem' }}>Online Assets</h3>
      <div className="dashboard-grid">
        {gridState.assets.map(asset => (
          <div key={asset.asset_id} className="card">
            <div className="flex justify-between items-center mb-1">
              <strong style={{ textTransform: 'uppercase' }}>{asset.asset_id}</strong>
              <span className="badge" style={{ backgroundColor: 'var(--bg-input)', color: 'var(--text-muted)' }}>{asset.type}</span>
            </div>
            <div className="mb-1" style={{ textTransform: 'uppercase', fontSize: '0.8rem', color: asset.status === 'active' || asset.status === 'charging' ? 'var(--status-stable)' : 'var(--status-warning)' }}>
              Status: {asset.status}
            </div>
            {asset.soc_pct !== undefined && (
              <div className="mb-1">
                <div className="metric-label" style={{ marginBottom: '2px' }}>State of Charge</div>
                <div>{asset.soc_pct}%</div>
              </div>
            )}
            {asset.current_kw !== undefined && (
              <div>
                <div className="metric-label" style={{ marginBottom: '2px' }}>Current Flow</div>
                <div>{asset.current_kw > 0 ? '+' : ''}{asset.current_kw} kW</div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="action-bar">
        <button 
          disabled={actionLoading} 
          onClick={() => handleAction('/grid/orchestrate')}
        >
          Orchestrate
        </button>
        <button 
          disabled={actionLoading} 
          onClick={() => handleAction('/grid/stress', { solar_drop_pct: 50, ev_surge_count: 2 })}
          style={{ borderColor: 'var(--status-warning)', color: 'var(--status-warning)' }}
        >
          Trigger Stress
        </button>
        <button 
          disabled={actionLoading} 
          onClick={() => handleAction('/grid/reset')}
          style={{ borderColor: 'var(--status-critical)', color: 'var(--status-critical)' }}
        >
          Reset Grid
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
