import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Alert from '../components/Alert';

export default function CustomerDashboard() {
  const [profile, setProfile] = useState(null);
  const [reservations, setReservations] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [profileRes, reservationsRes] = await Promise.all([
          api.get('/user/profile'),
          api.get('/reservations'),
        ]);
        setProfile(profileRes.data.data);
        setReservations(reservationsRes.data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const upcoming = reservations.filter(
    (r) => r.status === 'confirmed' && new Date(r.startDateTime) > new Date()
  );

  if (loading) return <div className="page-container">Loading...</div>;

  return (
    <div className="page-container">
      <h1 className="page-title">Welcome{profile ? `, ${profile.name}` : ''}</h1>
      <p className="page-subtitle">Here&apos;s a quick overview of your account.</p>

      <Alert message={error} />

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-value">{reservations.length}</div>
          <div className="stat-label">Total reservations</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{upcoming.length}</div>
          <div className="stat-label">Upcoming reservations</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{profile?.email}</div>
          <div className="stat-label">Account email</div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Quick actions</h2>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/reservations/new" className="btn btn-primary">
            Book a table
          </Link>
          <Link to="/reservations" className="btn btn-outline">
            View my reservations
          </Link>
        </div>
      </div>
    </div>
  );
}
