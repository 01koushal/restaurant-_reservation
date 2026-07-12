import { useEffect, useState } from 'react';
import api from '../api/axios';
import Alert from '../components/Alert';

const emptyForm = { tableNumber: '', capacity: '' };

export default function ManageTables() {
  const [tables, setTables] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const loadTables = async () => {
    try {
      const { data } = await api.get('/tables');
      setTables(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load tables');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTables();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const payload = { tableNumber: Number(form.tableNumber), capacity: Number(form.capacity) };
      if (editingId) {
        const { data } = await api.put(`/tables/${editingId}`, payload);
        setTables((prev) => prev.map((t) => (t._id === editingId ? data.data : t)));
        setSuccess('Table updated');
      } else {
        const { data } = await api.post('/tables', payload);
        setTables((prev) => [...prev, data.data].sort((a, b) => a.tableNumber - b.tableNumber));
        setSuccess('Table created');
      }
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save table');
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (table) => {
    setEditingId(table._id);
    setForm({ tableNumber: table.tableNumber, capacity: table.capacity });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this table? This cannot be undone.')) return;
    setError('');
    setSuccess('');
    try {
      await api.delete(`/tables/${id}`);
      setTables((prev) => prev.filter((t) => t._id !== id));
      setSuccess('Table deleted');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete table');
    }
  };

  const toggleActive = async (table) => {
    try {
      const { data } = await api.put(`/tables/${table._id}`, { isActive: !table.isActive });
      setTables((prev) => prev.map((t) => (t._id === table._id ? data.data : t)));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update table');
    }
  };

  return (
    <div className="page-container">
      <h1 className="page-title">Manage tables</h1>
      <p className="page-subtitle">Add, edit, or remove tables. Inactive tables are skipped by the booking engine.</p>

      <Alert message={error} />
      <Alert type="success" message={success} />

      <div className="card" style={{ maxWidth: 420, marginBottom: 24 }}>
        <h2 style={{ marginTop: 0 }}>{editingId ? 'Edit table' : 'Add a table'}</h2>
        <form className="form" onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="tableNumber">Table number</label>
              <input
                id="tableNumber"
                name="tableNumber"
                type="number"
                min={1}
                value={form.tableNumber}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="capacity">Capacity</label>
              <input
                id="capacity"
                name="capacity"
                type="number"
                min={1}
                value={form.capacity}
                onChange={handleChange}
                required
              />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              {editingId ? 'Save changes' : 'Add table'}
            </button>
            {editingId && (
              <button className="btn btn-outline" type="button" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {loading ? (
        <div className="card empty-state">Loading...</div>
      ) : tables.length === 0 ? (
        <div className="card empty-state">No tables yet. Add one above.</div>
      ) : (
        <div className="card table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Table #</th>
                <th>Capacity</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {tables.map((t) => (
                <tr key={t._id}>
                  <td>#{t.tableNumber}</td>
                  <td>{t.capacity} seats</td>
                  <td>
                    <span className={`badge badge-${t.isActive ? 'confirmed' : 'cancelled'}`}>
                      {t.isActive ? 'active' : 'inactive'}
                    </span>
                  </td>
                  <td style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-outline btn-sm" type="button" onClick={() => startEdit(t)}>
                      Edit
                    </button>
                    <button className="btn btn-outline btn-sm" type="button" onClick={() => toggleActive(t)}>
                      {t.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                    <button className="btn btn-danger btn-sm" type="button" onClick={() => handleDelete(t._id)}>
                      Delete
                    </button>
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
