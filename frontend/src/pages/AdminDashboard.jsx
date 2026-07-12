import { useEffect, useState } from 'react';
import api from '../api/axios';
import Alert from '../components/Alert';

const formatDate = (isoDate) =>
  new Date(isoDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

const emptyEditForm = { reservationDate: '', startTime: '', guestCount: '' };

export default function AdminDashboard() {
  const [reservations, setReservations] = useState([]);
  const [dateFilter, setDateFilter] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(emptyEditForm);
  const [busyId, setBusyId] = useState(null);

  const loadReservations = async (date = dateFilter) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/admin/reservations', { params: date ? { date } : {} });
      setReservations(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load reservations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReservations('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    loadReservations(dateFilter);
  };

  const clearFilter = () => {
    setDateFilter('');
    loadReservations('');
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this reservation?')) return;
    setBusyId(id);
    setError('');
    setSuccess('');
    try {
      await api.delete(`/admin/reservations/${id}`);
      setSuccess('Reservation cancelled');
      setReservations((prev) => prev.map((r) => (r._id === id ? { ...r, status: 'cancelled' } : r)));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel reservation');
    } finally {
      setBusyId(null);
    }
  };

  const startEdit = (r) => {
    setEditingId(r._id);
    setEditForm({
      reservationDate: new Date(r.reservationDate).toISOString().split('T')[0],
      startTime: r.startTime,
      guestCount: r.guestCount,
    });
    setError('');
    setSuccess('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm(emptyEditForm);
  };

  const handleEditChange = (e) => setEditForm({ ...editForm, [e.target.name]: e.target.value });

  const saveEdit = async (id) => {
    setBusyId(id);
    setError('');
    setSuccess('');
    try {
      const { data } = await api.put(`/admin/reservations/${id}`, {
        reservationDate: editForm.reservationDate,
        startTime: editForm.startTime,
        guestCount: Number(editForm.guestCount),
      });
      setSuccess('Reservation updated');
      setReservations((prev) => prev.map((r) => (r._id === id ? data.data : r)));
      cancelEdit();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update reservation');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="page-container">
      <h1 className="page-title">Admin dashboard</h1>
      <p className="page-subtitle">View, filter, update and cancel every reservation in the system.</p>

      <Alert message={error} />
      <Alert type="success" message={success} />

      <form className="filter-bar" onSubmit={handleFilterSubmit}>
        <div className="form-group">
          <label htmlFor="dateFilter">Filter by date</label>
          <input
            id="dateFilter"
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          />
        </div>
        <button className="btn btn-outline" type="submit">
          Apply filter
        </button>
        {dateFilter && (
          <button className="btn btn-outline" type="button" onClick={clearFilter}>
            Clear
          </button>
        )}
      </form>

      {loading ? (
        <div className="card empty-state">Loading...</div>
      ) : reservations.length === 0 ? (
        <div className="card empty-state">No reservations found.</div>
      ) : (
        <div className="card table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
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
                  <td>
                    {r.customer?.name}
                    <br />
                    <small style={{ color: 'var(--color-text-muted)' }}>{r.customer?.email}</small>
                  </td>

                  {editingId === r._id ? (
                    <>
                      <td>
                        <input
                          type="date"
                          name="reservationDate"
                          value={editForm.reservationDate}
                          onChange={handleEditChange}
                          required
                        />
                      </td>
                      <td>
                        <input
                          type="time"
                          name="startTime"
                          value={editForm.startTime}
                          onChange={handleEditChange}
                          required
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          name="guestCount"
                          min={1}
                          value={editForm.guestCount}
                          onChange={handleEditChange}
                          style={{ width: 70 }}
                          required
                        />
                      </td>
                      <td>
                        #{r.table?.tableNumber} ({r.table?.capacity})
                      </td>
                      <td>
                        <span className={`badge badge-${r.status}`}>{r.status}</span>
                      </td>
                      <td style={{ display: 'flex', gap: 6 }}>
                        <button
                          className="btn btn-primary btn-sm"
                          type="button"
                          disabled={busyId === r._id}
                          onClick={() => saveEdit(r._id)}
                        >
                          Save
                        </button>
                        <button className="btn btn-outline btn-sm" type="button" onClick={cancelEdit}>
                          Cancel
                        </button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td>{formatDate(r.reservationDate)}</td>
                      <td>
                        {r.startTime} - {r.endTime}
                      </td>
                      <td>{r.guestCount}</td>
                      <td>
                        #{r.table?.tableNumber} ({r.table?.capacity})
                      </td>
                      <td>
                        <span className={`badge badge-${r.status}`}>{r.status}</span>
                      </td>
                      <td style={{ display: 'flex', gap: 6 }}>
                        {r.status === 'confirmed' && (
                          <>
                            <button
                              className="btn btn-outline btn-sm"
                              type="button"
                              onClick={() => startEdit(r)}
                            >
                              Edit
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              type="button"
                              disabled={busyId === r._id}
                              onClick={() => handleCancel(r._id)}
                            >
                              Cancel
                            </button>
                          </>
                        )}
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}




