import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import AuthorDashboard from './components/AuthorDashboard';
import ReviewerDashboard from './components/ReviewerDashboard';
import AdminDashboard from './components/AdminDashboard';
import { LayoutDashboard, LogOut, FileText, UserCircle } from 'lucide-react';
import './index.css';

const ProtectedRoute = ({ children, roleRequired }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/" />;
  if (roleRequired && user.role !== roleRequired) return <Navigate to="/dashboard" />;
  return children;
};

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = require('react-router-dom').useNavigate;

  return (
    <div className="dashboard-layout">
      <div className="sidebar">
        <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ padding: '0.5rem', background: 'var(--accent-gradient)', borderRadius: '8px' }}>
            <FileText color="white" />
          </div>
          <h1 style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Savant Review</h1>
        </div>

        <div style={{ flex: 1 }}>
          <Link to="/dashboard" className="nav-link active">
            <LayoutDashboard size={20} /> Dashboard
          </Link>
          {/* Add more links based on roles if needed */}
        </div>

        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', padding: '0.5rem', marginBottom: '1rem' }}>
            <UserCircle size={32} color="var(--text-secondary)" />
            <div>
              <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{user?.name}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{user?.role}</div>
            </div>
          </div>
          <button className="nav-link" style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }} onClick={logout}>
            <LogOut size={20} /> Sign Out
          </button>
        </div>
      </div>
      {children}
    </div>
  );
};

const DashboardRouter = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/" />;

  if (user.role === 'AUTHOR') return <Layout><AuthorDashboard /></Layout>;
  if (user.role === 'REVIEWER') return <Layout><ReviewerDashboard /></Layout>;
  if (user.role === 'ADMIN') return <Layout><AdminDashboard /></Layout>;
  return <Navigate to="/" />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/dashboard" element={<DashboardRouter />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;