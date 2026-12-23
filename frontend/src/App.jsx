import { useState } from 'react';
import AuthPage from './pages/AuthPage';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import StudentDashboard from './components/StudentDashboard';
import AdminDashboard from './components/AdminDashboard';

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [statsKey, setStatsKey] = useState(0);

  const triggerStatsRefresh = () => {
    setStatsKey((prev) => prev + 1);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (!user) {
    return <AuthPage onAuthSuccess={setUser} />;
  }

  return (
    <div className="container">
      <header className="topbar">
        <h2>Batch Placement Tracker</h2>
        <div className="user-info">
          <span>
            {user.name} ({user.role})
          </span>
          <button onClick={handleLogout} className="btn-outline">
            Logout
          </button>
        </div>
      </header>

      <AnalyticsDashboard refreshTrigger={statsKey} />

      {user.role === 'admin' ? (
        <AdminDashboard onDataChange={triggerStatsRefresh} />
      ) : (
        <StudentDashboard user={user} onDataChange={triggerStatsRefresh} />
      )}
    </div>
  );
}