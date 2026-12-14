import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import api, { getErrorMessage } from '../../api/axios';
import Loader from '../../components/Loader';
import Alert from '../../components/Alert';
import { TABLE_LOCATIONS } from '../../utils/helpers';

const EMPTY_FORM = { tableNumber: '', capacity: 4, location: 'Indoor', description: '' };

// Owner: add and remove tables. The backend uses tables to auto-assign bookings.
const OwnerTables = () => {
  const { restaurant, reload } = useOutletContext();
  const [tables, setTables] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadTables = async () => {
    try {
      const res = await api.get(`/tables/restaurant/${restaurant._id}`);
      setTables(res.data.data.tables);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTables();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.post(`/tables/restaurant/${restaurant._id}`, { ...form, capacity: Number(form.capacity) });
      setMessage(`Table ${form.tableNumber} added`);
      setForm(EMPTY_FORM);
      loadTables();
      reload();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this table?')) return;
    try {
      await api.delete(`/tables/${id}`);
      setMessage('Table deleted');
      loadTables();
      reload();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <h2 className="mb-4 text-xl font-bold">Tables ({tables.length})</h2>
        <Alert type="error" message={error} onClose={() => setError('')} />
        <Alert type="success" message={message} onClose={() => setMessage('')} />

        {tables.length === 0 ? (
          <p className="card text-center text-slate-500">No tables yet. Add one using the form.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {tables.map((t) => (
              <div key={t._id} className="card flex items-center justify-between">
                <div>
                  <p className="text-lg font-bold">🪑 {t.tableNumber}</p>
                  <p className="text-sm text-slate-500">{t.capacity} seats · {t.location}</p>
                  {t.description && <p className="text-xs text-slate-400">{t.description}</p>}
                </div>
                <button onClick={() => handleDelete(t._id)} className="btn btn-outline text-red-600">Delete</button>
              </div>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={handleAdd} className="card h-fit space-y-3">
        <h3 className="font-bold">Add a table</h3>
        <div>
          <label className="label" htmlFor="tableNumber">Table number</label>
          <input id="tableNumber" name="tableNumber" value={form.tableNumber} onChange={handleChange} className="input" placeholder="T1" required />
        </div>
        <div>
          <label className="label" htmlFor="capacity">Seats</label>
          <input id="capacity" name="capacity" type="number" min="1" max="30" value={form.capacity} onChange={handleChange} className="input" required />
        </div>
        <div>
          <label className="label" htmlFor="location">Location</label>
          <select id="location" name="location" value={form.location} onChange={handleChange} className="input">
            {TABLE_LOCATIONS.map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="description">Note</label>
          <input id="description" name="description" value={form.description} onChange={handleChange} className="input" placeholder="Window side" />
        </div>
        <button type="submit" disabled={saving} className="btn btn-primary w-full">{saving ? 'Adding...' : 'Add Table'}</button>
      </form>
    </div>
  );
};

export default OwnerTables;
