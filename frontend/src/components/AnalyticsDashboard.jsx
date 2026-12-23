import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import api from '../api';

const STATUS_ORDER = ['Applied', 'OA', 'Technical', 'HR', 'Selected', 'Rejected'];

const STATUS_COLORS = {
  Applied: '#4f46e5',
  OA: '#d97706',
  Technical: '#2563eb',
  HR: '#7c3aed',
  Selected: '#16a34a',
  Rejected: '#dc2626',
};

export default function AnalyticsDashboard({ refreshTrigger }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/applications/stats');
        setStats(data);
        setError('');
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load analytics');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [refreshTrigger]);

  if (loading) {
    return <div className="card chart-card">Loading placement analytics...</div>;
  }

  if (error) {
    return <div className="error-box">{error}</div>;
  }

  if (!stats) {
    return null;
  }

  const countsByStatus = {};
  stats.statusBreakdown.forEach((item) => {
    countsByStatus[item._id] = item.count;
  });

  const chartData = STATUS_ORDER.map((status) => ({
    status,
    count: countsByStatus[status] || 0,
  }));

  const conversionRate =
    stats.totalApplications > 0
      ? ((stats.totalOffers / stats.totalApplications) * 100).toFixed(1)
      : '0.0';

  return (
    <>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Drives</div>
          <div className="stat-value">{stats.totalDrives}</div>
          <div className="stat-sub">Posted on portal</div>
        </div>

        <div className="stat-card stat-indigo">
          <div className="stat-label">Applications</div>
          <div className="stat-value">{stats.totalApplications}</div>
          <div className="stat-sub">Across all drives</div>
        </div>

        <div className="stat-card stat-green">
          <div className="stat-label">Offers Made</div>
          <div className="stat-value">{stats.totalOffers}</div>
          <div className="stat-sub">Conversion: {conversionRate}%</div>
        </div>

        <div className="stat-card stat-amber">
          <div className="stat-label">Average CTC</div>
          <div className="stat-value">₹{stats.avgCtc} LPA</div>
          <div className="stat-sub">Highest: ₹{stats.highestCtc} LPA</div>
        </div>
      </div>

      <div className="card chart-card">
        <h3>Application Pipeline Breakdown</h3>
        <p className="muted" style={{ marginBottom: '1rem' }}>
          Live count of batch applications at each interview stage
        </p>

        {stats.totalApplications === 0 ? (
          <p className="muted">No applications yet to plot.</p>
        ) : (
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 16, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e5e7eb"
                />
                <XAxis dataKey="status" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.status}
                      fill={STATUS_COLORS[entry.status]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </>
  );
}