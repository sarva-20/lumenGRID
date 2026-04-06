import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import DispatchLog from './pages/DispatchLog';
import Chat from './pages/Chat';

function App() {
  return (
    <Router>
      <div className="app-layout">
        <nav className="top-nav">
          <div className="nav-brand">LumenGrid Core</div>
          <div className="nav-links">
            <NavLink to="/" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')} end>Dashboard</NavLink>
            <NavLink to="/log" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>Dispatch Log</NavLink>
            <NavLink to="/chat" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>Chat</NavLink>
          </div>
        </nav>
        
        <main className="container">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/log" element={<DispatchLog />} />
            <Route path="/chat" element={<Chat />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
