import { useState, useEffect } from 'react';
import { fetchGridLogs } from '../api/api';

const DispatchLog = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const logList = Array.isArray(logs) ? logs : [];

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
    return <div className="p-4 text-center">Loading dispatch logs...</div>;
  }

  return (
    <div className="log-page">
      <h2 className="section-title page-title">Dispatch Log</h2>
      
      {logList.length === 0 ? (
        <div className="text-muted">No logs available at this time.</div>
      ) : (
        logList.map((log, index) => (
          <div key={log.id || index} className="log-entry card">
            <div className="log-header">
              <span className="log-time">{new Date(log.timestamp).toLocaleString()}</span>
              <span className={`badge ${log.grid_health}`}>{log.grid_health}</span>
            </div>
            
            <div className="log-reasoning">
              " {log.reasoning} "
            </div>
            
            {log.commands && log.commands.length > 0 && (
              <table className="command-table">
                <thead>
                  <tr>
                    <th>Asset</th>
                    <th>Action</th>
                    <th>kW</th>
                  </tr>
                </thead>
                <tbody>
                  {log.commands.map((cmd, cIdx) => (
                    <tr key={cIdx}>
                      <td>{cmd.asset_id}</td>
                      <td className="cmd-action">{cmd.action}</td>
                      <td>{cmd.power_kw ?? '-'}</td>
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
