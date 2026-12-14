import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../api/axios';
import Loader from '../../components/Loader';
import Alert from '../../components/Alert';
import Modal from '../../components/Modal';
import StatCard from '../../components/StatCard';

// Admin: platform numbers + queue of restaurants waiting for approval
const AdminOverview = () => {
  const [stats, setStats] = useState(null);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [rejectId, setRejectId] = useState(null);
  const [reason, setReason] = useState('');

  const loadData = async () => {
    try {
      const [statsRes, pendingRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/restaurants/pending')
      ]);
      setStats(statsRes.data.data);
      setPending(pendingRes.data.data.restaurants);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const review = async (id, action, rejectionReason) => {
    try {
      await api.patch(`/admin/restaurants/${id}/review`, { action, rejectionReason });
      setMessage(action === 'approve' ? 'Restaurant approved and now public' : 'Restaurant rejected');
      loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const confirmReject = async () => {
    await review(rejectId, 'reject', reason || 'Did not meet platform guidelines');
    setRejectId(null);
    setReason('');
  };

  if (loading) return <Loader />;

  return (
    <div>
      <Alert type="error" message={error} onClose={() => setError('')} />
      <Alert type="success" message={message} onClose={() => setMessage('')} />

      {stats && (
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label={`Users (${stats.users.customers} customers, ${stats.users.owners} owners)`} value={stats.users.total} />
          <StatCard label="Approved Restaurants" value={stats.restaurants.approved} color="text-emerald-600" />
          <StatCard label="Pending Approval" value={stats.restaurants.pending} color="text-amber-500" />
          <StatCard label="Total Reservations" value={stats.reservations.total} color="text-blue-600" />
        </div>
      )}

      <h2 className="mb-3 text-xl font-bold">Approval Queue ({pending.length})</h2>
      {pending.length === 0 ? (
        <p className="card text-center text-slate-500">No restaurants waiting for approval. 🎉</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {pending.map((r) => (
            <div key={r._id} className="card">
              <h3 className="text-lg font-bold">{r.name}</h3>
              <p className="text-sm text-slate-500">{r.cuisine.join(', ')} · {r.address?.city}</p>
              <p className="mt-2 line-clamp-3 text-sm text-slate-600">{r.description}</p>
              <p className="mt-2 text-xs text-slate-400">Owner: {r.owner?.name} ({r.owner?.email})</p>
              <div className="mt-4 flex gap-2">
                <button onClick={() => review(r._id, 'approve')} className="btn btn-success">Approve</button>
                <button onClick={() => setRejectId(r._id)} className="btn btn-danger">Reject</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {rejectId && (
        <Modal title="Reject restaurant" onClose={() => setRejectId(null)}>
          <label className="label" htmlFor="reason">Reason (the owner will see this)</label>
          <textarea id="reason" rows="3" value={reason} onChange={(e) => setReason(e.target.value)} className="input" />
          <div className="mt-4 flex gap-2">
            <button onClick={confirmReject} className="btn btn-danger">Reject</button>
            <button onClick={() => setRejectId(null)} className="btn btn-outline">Cancel</button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default AdminOverview;
