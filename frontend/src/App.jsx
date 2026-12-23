import { useState } from 'react';
import AuthPage from './pages/AuthPage';

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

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

      <div className="card">
        <h3>Welcome, {user.name}!</h3>
        <p>You are logged in as <strong>{user.role}</strong>.</p>
        {user.role === 'student' && (
          <p>Branch: {user.branch} | CGPA: {user.cgpa}</p>
        )}
        <p className="muted">Next step: Drives, Applications & Analytics Dashboard.</p>
      </div>
    </div>
  );
}