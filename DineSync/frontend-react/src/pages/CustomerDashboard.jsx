import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { formatDate, formatTime } from '../utils/helpers';

const TABS = ['all', 'pending', 'confirmed', 'cancelled'];

// Customer dashboard: list of my reservations with cancel option
const CustomerDashboard = () => {
  const { user } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [tab, setTab] = useState('all');

  const loadReservations = async () => {
    try {
      const res = await api.get('/reservations/my');
      setReservations(res.data.data.reservations);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // Empty dependency array: run once when the page opens
  useEffect(() => {
    loadReservations();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this reservation?')) return;
    try {
      await api.patch(`/reservations/${id}/cancel`);
      setMessage('Reservation cancelled');
      loadReservations();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  // Count reservations by status with reduce
  const counts = reservations.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, {});

  const visible = tab === 'all' ? reservations : reservations.filter((r) => r.status === tab);

  if (loading) return <Loader text="Loading your bookings..." />;

  return (
    <div>
      <h1 className="text-2xl font-bold">My Bookings</h1>
      <p className="mb-6 text-sm text-slate-500">Welcome, {user.name}. Here are all your table reservations.</p>

      <Alert type="error" message={error} onClose={() => setError('')} />
      <Alert type="success" message={message} onClose={() => setMessage('')} />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Reservations" value={reservations.length} />
        <StatCard label="Confirmed" value={counts.confirmed || 0} color="text-emerald-600" />
        <StatCard label="Pending" value={counts.pending || 0} color="text-amber-500" />
        <StatCard label="Cancelled / Declined" value={(counts.cancelled || 0) + (counts.rejected || 0)} color="text-red-500" />
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`btn capitalize ${tab === t ? 'btn-primary' : 'btn-outline'}`}>
            {t}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="card text-center text-slate-500">
          No reservations here yet. <Link to="/" className="font-semibold text-orange-600">Find a restaurant</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((r) => (
            <div key={r._id} className="card flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">{r.restaurant?.name || 'Restaurant removed'}</h3>
                  <StatusBadge status={r.status} />
                </div>
                <p className="text-sm text-slate-500">
                  📅 {formatDate(r.reservationDate)} · 🕒 {formatTime(r.reservationTime)} · 👥 {r.guestCount} guests
                  {r.table && ` · 🪑 Table ${r.table.tableNumber}`}
                </p>
                {r.specialRequests && <p className="text-xs text-slate-400">Note: {r.specialRequests}</p>}
                {r.status === 'rejected' && r.rejectionReason && <p className="text-xs text-red-600">Reason: {r.rejectionReason}</p>}
              </div>
              {['pending', 'confirmed'].includes(r.status) && (
                <button onClick={() => handleCancel(r._id)} className="btn btn-outline text-red-600">
                  Cancel
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CustomerDashboard;
