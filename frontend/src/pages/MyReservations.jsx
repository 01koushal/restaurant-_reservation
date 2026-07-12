import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Alert from '../components/Alert';

const formatDate = (isoDate) =>
  new Date(isoDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

export default function MyReservations() {
  const [reservations, setReservations] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  const loadReservations = async () => {
    try {
      const { data } = await api.get('/reservations');
      setReservations(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load reservations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReservations();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this reservation?')) return;
    setCancellingId(id);
    setError('');
    setSuccess('');
    try {
      await api.delete(`/reservations/${id}`);
      setSuccess('Reservation cancelled');
      setReservations((prev) =>
        prev.map((r) => (r._id === id ? { ...r, status: 'cancelled' } : r))
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel reservation');
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) return <div className="page-container">Loading...</div>;

  return (
    <div className="page-container">
      <div className="section-header">
        <div>
          <h1 className="page-title">My reservations</h1>
          <p className="page-subtitle">All the tables you&apos;ve booked, past and upcoming.</p>
        </div>
        <Link to="/reservations/new" className="btn btn-primary">
          New reservation
        </Link>
      </div>

      <Alert message={error} />
      <Alert type="success" message={success} />

      {reservations.length === 0 ? (
        <div className="card empty-state">You haven&apos;t made any reservations yet.</div>
      ) : (
        <div className="card table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th>Guests</th>
                <th>Table</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {reservations.map((r) => (
                <tr key={r._id}>
                  <td>{formatDate(r.reservationDate)}</td>
                  <td>
                    {r.startTime} - {r.endTime}
                  </td>
                  <td>{r.guestCount}</td>
                  <td>
                    #{r.table?.tableNumber} ({r.table?.capacity} seats)
                  </td>
                  <td>
                    <span className={`badge badge-${r.status}`}>{r.status}</span>
                  </td>
                  <td>
                    {r.status === 'confirmed' && (
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleCancel(r._id)}
                        disabled={cancellingId === r._id}
                        type="button"
                      >
                        {cancellingId === r._id ? 'Cancelling...' : 'Cancel'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

