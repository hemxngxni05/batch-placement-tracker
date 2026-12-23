import { useEffect, useState } from 'react';
import api from '../api';

export default function StudentDashboard({ user, onDataChange }) {
  const [drives, setDrives] = useState([]);
  const [myApps, setMyApps] = useState([]);
  const [search, setSearch] = useState('');
  const [eligibleOnly, setEligibleOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [applyingId, setApplyingId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [drivesRes, appsRes] = await Promise.all([
          api.get('/drives'),
          api.get('/applications/my'),
        ]);
        setDrives(drivesRes.data);
        setMyApps(appsRes.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const appliedMap = {};
  myApps.forEach((app) => {
    if (app.drive?._id) {
      appliedMap[app.drive._id] = app.status;
    }
  });

  const isEligible = (drive) =>
    user.cgpa >= drive.minCgpa && drive.eligibleBranches.includes(user.branch);

  const filteredDrives = drives.filter((drive) => {
    const q = search.toLowerCase();
    const matchesSearch =
      drive.companyName.toLowerCase().includes(q) ||
      drive.role.toLowerCase().includes(q);
    const matchesEligibility = !eligibleOnly || isEligible(drive);
    return matchesSearch && matchesEligibility;
  });

  const handleApply = async (driveId) => {
    setError('');
    setMessage('');
    setApplyingId(driveId);

    try {
      await api.post('/applications', { driveId });
      const appsRes = await api.get('/applications/my');
      setMyApps(appsRes.data);
      setMessage('Application submitted successfully.');
      onDataChange?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not apply to drive');
    } finally {
      setApplyingId('');
    }
  };

  if (loading) {
    return <div className="card">Loading placement drives...</div>;
  }

  return (
    <>
      <div className="card">
        <div className="section-header">
          <div>
            <h3>Open Placement Drives</h3>
            <p className="muted">
              Your profile: {user.branch} | CGPA: {user.cgpa}
            </p>
          </div>
          <div className="filter-bar">
            <input
              type="text"
              placeholder="Search company or role..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <label className="checkbox-inline">
              <input
                type="checkbox"
                checked={eligibleOnly}
                onChange={(e) => setEligibleOnly(e.target.checked)}
              />
              Eligible only
            </label>
          </div>
        </div>

        {error && <div className="error-box">{error}</div>}
        {message && <div className="success-box">{message}</div>}

        {filteredDrives.length === 0 ? (
          <p className="muted">No drives match your current filters.</p>
        ) : (
          <div className="drives-grid">
            {filteredDrives.map((drive) => {
              const appliedStatus = appliedMap[drive._id];
              const eligible = isEligible(drive);

              return (
                <div className="drive-card" key={drive._id}>
                  <div>
                    <h4>{drive.companyName}</h4>
                    <p className="drive-meta">{drive.role}</p>
                  </div>
                  <div className="drive-meta">
                    <div><strong>CTC:</strong> ₹{drive.ctc} LPA</div>
                    <div><strong>Min CGPA:</strong> {drive.minCgpa}</div>
                    <div>
                      <strong>Branches:</strong> {drive.eligibleBranches.join(', ')}
                    </div>
                    <div>
                      <strong>Deadline:</strong>{' '}
                      {new Date(drive.deadline).toLocaleDateString('en-IN')}
                    </div>
                  </div>
                  <div className="drive-footer">
                    {appliedStatus ? (
                      <span className={`badge badge-${appliedStatus.toLowerCase()}`}>
                        Status: {appliedStatus}
                      </span>
                    ) : (
                      <button
                        className="btn-primary btn-sm"
                        disabled={!eligible || applyingId === drive._id}
                        onClick={() => handleApply(drive._id)}
                      >
                        {!eligible
                          ? 'Not Eligible'
                          : applyingId === drive._id
                          ? 'Applying...'
                          : 'Apply Now'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="card section-gap">
        <h3>My Applications ({myApps.length})</h3>
        {myApps.length === 0 ? (
          <p className="muted">You have not applied to any drives yet.</p>
        ) : (
          <div className="table-wrapper section-gap">
            <table>
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Role</th>
                  <th>CTC</th>
                  <th>Applied On</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {myApps.map((app) => (
                  <tr key={app._id}>
                    <td>{app.drive?.companyName || 'Removed'}</td>
                    <td>{app.drive?.role || '-'}</td>
                    <td>{app.drive ? `₹${app.drive.ctc} LPA` : '-'}</td>
                    <td>
                      {new Date(app.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td>
                      <span className={`badge badge-${app.status.toLowerCase()}`}>
                        {app.status}
                      </span>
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