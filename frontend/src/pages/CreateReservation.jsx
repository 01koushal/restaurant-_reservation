import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Alert from '../components/Alert';

const todayISO = () => new Date().toISOString().split('T')[0];

export default function CreateReservation() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ reservationDate: '', startTime: '', guestCount: 2 });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const { data } = await api.post('/reservations', {
        reservationDate: form.reservationDate,
        startTime: form.startTime,
        guestCount: Number(form.guestCount),
      });
      setSuccess(data.message);
      setTimeout(() => navigate('/reservations'), 1200);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create reservation');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <h1 className="page-title">Book a table</h1>
      <p className="page-subtitle">
        Pick a date, time and party size - we&apos;ll automatically assign the smallest available
        table. Each booking holds the table for one hour.
      </p>

      <Alert message={error} />
      <Alert type="success" message={success} />

      <div className="card" style={{ maxWidth: 460 }}>
        <form className="form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="reservationDate">Date</label>
            <input
              id="reservationDate"
              name="reservationDate"
              type="date"
              min={todayISO()}
              value={form.reservationDate}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="startTime">Time slot</label>
            <input
              id="startTime"
              name="startTime"
              type="time"
              value={form.startTime}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="guestCount">Number of guests</label>
            <input
              id="guestCount"
              name="guestCount"
              type="number"
              min={1}
              max={20}
              value={form.guestCount}
              onChange={handleChange}
              required
            />
          </div>

          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? 'Booking...' : 'Confirm reservation'}
          </button>
        </form>
      </div>
    </div>
  );
}
