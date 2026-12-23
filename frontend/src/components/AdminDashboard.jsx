import { useEffect, useState } from 'react';
import api from '../api';

const BRANCH_OPTIONS = ['CSE', 'DSAI', 'ECE'];
const STATUS_OPTIONS = ['Applied', 'OA', 'Technical', 'HR', 'Selected', 'Rejected'];

export default function AdminDashboard({ onDataChange }) {
  const [drives, setDrives] = useState([]);
  const [applications, setApplications] = useState([]);
  const [form, setForm] = useState({
    companyName: '',
    role: '',
    ctc: '',
    minCgpa: '',
    deadline: '',
    eligibleBranches: ['CSE', 'DSAI', 'ECE'],
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [drivesRes, appsRes] = await Promise.all([
          api.get('/drives'),
          api.get('/applications'),
        ]);
        setDrives(drivesRes.data);
        setApplications(appsRes.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load admin data');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleBranchToggle = (branch) => {
    setForm((prev) => {
      const exists = prev.eligibleBranches.includes(branch);
      return {
        ...prev,
        eligibleBranches: exists
          ? prev.eligibleBranches.filter((b) => b !== branch)
          : [...prev.eligibleBranches, branch],
      };
    });
  };

  const handleCreateDrive = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (form.eligibleBranches.length === 0) {
      setError('Select at least one eligible branch.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/drives', {
        companyName: form.companyName,
        role: form.role,
        ctc: Number(form.ctc),
        minCgpa: Number(form.minCgpa) || 0,
        eligibleBranches: form.eligibleBranches,
        deadline: form.deadline,
      });

      setDrives((prev) => [data, ...prev]);
      setForm({
        companyName: '',
        role: '',
        ctc: '',
        minCgpa: '',
        deadline: '',
        eligibleBranches: ['CSE', 'DSAI', 'ECE'],
      });
      setMessage('Placement drive posted successfully.');
      onDataChange?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post drive');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (appId, newStatus) => {
    setError('');
    setMessage('');
    setUpdatingId(appId);

    try {
      await api.patch(`/applications/${appId}/status`, { status: newStatus });
      setApplications((prev) =>
        prev.map((app) =>
          app._id === appId ? { ...app, status: newStatus } : app
        )
      );
      setMessage(`Updated status to ${newStatus}.`);
      onDataChange?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdatingId('');
    }
  };

  if (loading) {
    return <div className="card">Loading admin panel...</div>;
  }

  return (
    <>
      <div className="card">
        <h3>Post a New Placement Drive</h3>
        <p className="muted" style={{ marginBottom: '1rem' }}>
          Active drives: {drives.length}
        </p>

        {error && <div className="error-box">{error}</div>}
        {message && <div className="success-box">{message}</div>}

        <form onSubmit={handleCreateDrive}>
          <div className="form-row">
            <input
              name="companyName"
              placeholder="Company Name (e.g. Razorpay)"
              value={form.companyName}
              onChange={handleChange}
              required
            />
            <input
              name="role"
              placeholder="Role (e.g. Backend Intern)"
              value={form.role}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-row">
            <input
              name="ctc"
              type="number"
              step="0.1"
              min="0"
              placeholder="CTC in LPA"
              value={form.ctc}
              onChange={handleChange}
              required
            />
            <input
              name="minCgpa"
              type="number"
              step="0.1"
              min="0"
              max="10"
              placeholder="Min CGPA"
              value={form.minCgpa}
              onChange={handleChange}
              required
            />
            <input
              name="deadline"
              type="date"
              value={form.deadline}
              onChange={handleChange}
              required
            />
          </div>

          <div className="checkbox-group">
            <strong>Eligible Branches:</strong>
            {BRANCH_OPTIONS.map((branch) => (
              <label key={branch}>
                <input
                  type="checkbox"
                  checked={form.eligibleBranches.includes(branch)}
                  onChange={() => handleBranchToggle(branch)}
                />
                {branch}
              </label>
            ))}
          </div>

          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Posting...' : 'Post Drive'}
          </button>
        </form>
      </div>

      <div className="card section-gap">
        <h3>Student Applications ({applications.length})</h3>
        {applications.length === 0 ? (
          <p className="muted">No student applications yet.</p>
        ) : (
          <div className="table-wrapper section-gap">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Branch / CGPA</th>
                  <th>Company</th>
                  <th>Role</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app._id}>
                    <td>
                      <div>{app.student?.name || 'Unknown'}</div>
                      <div className="drive-meta">{app.student?.email}</div>
                    </td>
                    <td>
                      {app.student?.branch} ({app.student?.cgpa})
                    </td>
                    <td>{app.drive?.companyName || 'Removed'}</td>
                    <td>{app.drive?.role || '-'}</td>
                    <td>
                      <select
                        className="status-select"
                        value={app.status}
                        disabled={updatingId === app._id}
                        onChange={(e) =>
                          handleStatusChange(app._id, e.target.value)
                        }
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}