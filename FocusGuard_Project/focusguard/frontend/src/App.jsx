import { BrowserRouter, Routes, Route, Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import Auth from './pages/Auth.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Usage from './pages/Usage.jsx';
import Limits from './pages/Limits.jsx';
import Insights from './pages/Insights.jsx';

function Protected() {
  const nav = useNavigate();
  if (!localStorage.getItem('token')) return <Navigate to="/login" replace />;
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const logout = () => { localStorage.clear(); nav('/login'); };
  return (
    <div className="shell">
      <aside>
        <h1 className="logo">FocusGuard</h1>
        <nav>
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/usage">Screen time</NavLink>
          <NavLink to="/limits">App limits</NavLink>
          <NavLink to="/ai">AI coach &amp; reports</NavLink>
        </nav>
        <div className="me">{user.name}<button className="link" onClick={logout}>Log out</button></div>
      </aside>
      <main><Outlet /></main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Auth mode="login" />} />
        <Route path="/signup" element={<Auth mode="signup" />} />
        <Route element={<Protected />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/usage" element={<Usage />} />
          <Route path="/limits" element={<Limits />} />
          <Route path="/ai" element={<Insights />} />
        </Route>
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}
