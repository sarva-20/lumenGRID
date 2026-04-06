import { useState, useEffect } from 'react';
import { fetchGridLogs } from '../api/api';

const DispatchLog = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let intervalId;

    const loadLogs = async () => {
      const data = await fetchGridLogs();
      // Assume the backend returns them in latest-first or we sort them here.
      // We'll just set them directly from the mock
      setLogs(data);
      setLoading(false);
    };

    loadLogs();
    intervalId = setInterval(loadLogs, 10000);

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  if (loading) {
    return <div className="p-4 text-center">LOADING DISPATCH LOGS...</div>;
  }

  return (
    <div>
      <h2 style={{ marginBottom: '2rem' }}>OPERATION LOGS</h2>
      
      {logs.length === 0 ? (
        <div className="text-muted">No logs available at this time.</div>
      ) : (
        logs.map((log, index) => (
          <div key={log.id || index} className={`log-entry ${log.grid_health}`}>
            <div className="log-header">
              <span className="log-time">{new Date(log.timestamp).toLocaleString()}</span>
              <span className={`badge ${log.grid_health}`}>{log.grid_health}</span>
            </div>
            
            <div style={{ marginBottom: '1rem', fontStyle: 'italic', color: 'var(--text-muted)' }}>
              " {log.reasoning} "
            </div>
            
            {log.commands && log.commands.length > 0 && (
              <table className="command-table">
                <thead>
                  <tr>
                    <th>Asset ID</th>
                    <th>Action Command</th>
                    <th>Power (kW)</th>
                  </tr>
                </thead>
                <tbody>
                  {log.commands.map((cmd, cIdx) => (
                    <tr key={cIdx}>
                      <td style={{ fontFamily: 'monospace' }}>{cmd.asset_id}</td>
                      <td style={{ fontWeight: 'bold' }}>{cmd.action}</td>
                      <td>{cmd.power_kw}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ))
      )}
    </div>
  );
};

export default DispatchLog;
