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

  const statusClass = (status) => {
    const normalized = (status || '').toLowerCase();
    if (normalized.includes('critical') || normalized.includes('error')) return 'critical';
    if (normalized.includes('defer') || normalized.includes('warning') || normalized.includes('discharge')) return 'warning';
    return 'stable';
  };

  if (loading || !gridState) {
    return <div className="p-4 text-center">Loading LumenGrid dashboard...</div>;
  }

  const healthClass = (gridState.grid_health || 'stable').toLowerCase();
  const assets = Array.isArray(gridState.assets) ? gridState.assets : [];

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h1 className="wordmark">LumenGrid</h1>
          <p className="subtext">Real-time virtual power plant monitoring</p>
        </div>
        <div className={`health-pill ${healthClass}`}>
          {String(gridState.grid_health || 'stable').toUpperCase()}
        </div>
      </header>

      <section className="metrics-row metrics-row-3">
        <div className="card metric-card">
          <div className="metric-label">Total Generation</div>
          <div className="metric-value">
            {Number(gridState.total_generation_kw || 0).toLocaleString()} <span className="metric-unit">kW</span>
          </div>
          <div className="metric-note">Current generation across all assets</div>
        </div>
        <div className="card metric-card">
          <div className="metric-label">Total Demand</div>
          <div className="metric-value">
            {Number(gridState.total_demand_kw || 0).toLocaleString()} <span className="metric-unit">kW</span>
          </div>
          <div className="metric-note">Current consumption requirement</div>
        </div>
        <div className="card metric-card">
          <div className="metric-label">Net Flux</div>
          <div className={`metric-value ${Number(gridState.net_kw || 0) < 0 ? 'danger-text' : ''}`}>
            {Number(gridState.net_kw || 0) > 0 ? '+' : ''}{Number(gridState.net_kw || 0).toLocaleString()} <span className="metric-unit">kW</span>
          </div>
          <div className="metric-note">Generation minus demand</div>
        </div>
      </section>

      <section className="metrics-row metrics-row-2">
        <div className="card metric-card">
          <div className="metric-label">Grid Frequency</div>
          <div className="metric-value medium">
            {Number(gridState.grid_frequency_hz || 0).toFixed(2)} <span className="metric-unit">Hz</span>
          </div>
        </div>
        <div className="card metric-card">
          <div className="metric-label">Carbon Saved</div>
          <div className="metric-value medium eco-text">
            <span className="leaf-icon" aria-hidden="true">🍃</span>
            {Number(gridState.carbon_saved_kg || 0).toLocaleString()} <span className="metric-unit">kg</span>
          </div>
        </div>
      </section>

      <section className="assets-section">
        <h3 className="section-title">Online Assets</h3>
      <div className="assets-grid">
        {assets.map(asset => (
          <div key={asset.asset_id} className="card asset-card">
            <div className="asset-head">
              <strong className="asset-name">{asset.asset_id}</strong>
              <span className="type-badge">{asset.type}</span>
            </div>
            <div className="asset-status-row">
              <span className={`status-dot ${statusClass(asset.status)}`} />
              <span className="asset-status-text">{asset.status}</span>
            </div>
            {asset.soc_pct !== undefined && (
              <div className="asset-metric-block">
                <div className="metric-label">State of Charge</div>
                <div className="metric-value medium">
                  {asset.soc_pct} <span className="metric-unit">%</span>
                </div>
              </div>
            )}
            {asset.current_kw !== undefined && (
              <div className="asset-metric-block">
                <div className="metric-label">Current Flow</div>
                <div className="metric-value medium">
                  {asset.current_kw > 0 ? '+' : ''}{asset.current_kw} <span className="metric-unit">kW</span>
                </div>
              </div>
            )}
          </div>
        ))}
        {assets.length === 0 && (
          <div className="card asset-card">
            <div className="asset-name">No assets found</div>
            <div className="asset-status-text">Waiting for asset data from backend.</div>
          </div>
        )}
      </div>
      </section>

      <div className="action-bar card">
        <button
          className="btn-amber"
          disabled={actionLoading} 
          onClick={() => handleAction('/grid/orchestrate')}
        >
          Orchestrate
        </button>
        <button
          className="btn-outline-amber"
          disabled={actionLoading} 
          onClick={() => handleAction('/grid/stress', { solar_drop_pct: 50, ev_surge_count: 2 })}
        >
          Trigger Stress
        </button>
        <button
          className="btn-outline-danger"
          disabled={actionLoading} 
          onClick={() => handleAction('/grid/reset')}
        >
          Reset Grid
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
