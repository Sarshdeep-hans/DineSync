import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import api, { getErrorMessage } from '../../api/axios';
import Loader from '../../components/Loader';
import Alert from '../../components/Alert';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, formatTime } from '../../utils/helpers';

// Owner: see and act on reservations for the restaurant
const OwnerReservations = () => {
  const { restaurant } = useOutletContext(); // shared from OwnerLayout
  const [reservations, setReservations] = useState([]);
  const [status, setStatus] = useState('');
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [rejectId, setRejectId] = useState(null);
  const [reason, setReason] = useState('');

  const loadReservations = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/reservations/restaurant/${restaurant._id}`, {
        params: { status: status || undefined, date: date || undefined }
      });
      setReservations(res.data.data.reservations);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch when a filter changes
  useEffect(() => {
    loadReservations();
  }, [status, date]);

  const updateStatus = async (id, newStatus, rejectionReason) => {
    setError('');
    try {
      await api.patch(`/reservations/${id}/status`, { status: newStatus, rejectionReason });
      setMessage(`Reservation ${newStatus}`);
      loadReservations();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const confirmReject = async () => {
    await updateStatus(rejectId, 'rejected', reason || 'Declined by restaurant');
    setRejectId(null);
    setReason('');
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-3">
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input w-auto">
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled by guest</option>
          <option value="rejected">Declined</option>
        </select>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input w-auto" />
        {date && <button onClick={() => setDate('')} className="btn btn-outline">Clear date</button>}
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />
      <Alert type="success" message={message} onClose={() => setMessage('')} />

      {loading ? (
        <Loader />
      ) : reservations.length === 0 ? (
        <p className="card text-center text-slate-500">No reservations found.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="p-3">Guest</th>
                <th className="p-3">Date & Time</th>
                <th className="p-3">Guests</th>
                <th className="p-3">Table</th>
                <th className="p-3">Status</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reservations.map((r) => (
                <tr key={r._id} className="border-t border-slate-100">
                  <td className="p-3">
                    <p className="font-medium">{r.customer?.name}</p>
                    <p className="text-xs text-slate-400">{r.customer?.email}</p>
                    {r.specialRequests && <p className="text-xs text-slate-500">“{r.specialRequests}”</p>}
                  </td>
                  <td className="p-3">{formatDate(r.reservationDate)}<br />{formatTime(r.reservationTime)}</td>
                  <td className="p-3">{r.guestCount}</td>
                  <td className="p-3">{r.table ? `${r.table.tableNumber} (${r.table.location})` : '-'}</td>
                  <td className="p-3"><StatusBadge status={r.status} /></td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1">
                      {r.status === 'pending' && (
                        <>
                          <button onClick={() => updateStatus(r._id, 'confirmed')} className="btn btn-success">Confirm</button>
                          <button onClick={() => setRejectId(r._id)} className="btn btn-danger">Decline</button>
                        </>
                      )}
                      {r.status === 'confirmed' && (
                        <button onClick={() => updateStatus(r._id, 'completed')} className="btn btn-outline">Mark Completed</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {rejectId && (
        <Modal title="Decline reservation" onClose={() => setRejectId(null)}>
          <label className="label" htmlFor="reason">Reason (shown to the customer)</label>
          <textarea id="reason" rows="3" value={reason} onChange={(e) => setReason(e.target.value)} className="input" placeholder="Fully booked at that time" />
          <div className="mt-4 flex gap-2">
            <button onClick={confirmReject} className="btn btn-danger">Decline</button>
            <button onClick={() => setRejectId(null)} className="btn btn-outline">Cancel</button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default OwnerReservations;
