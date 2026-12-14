import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../../api/axios';
import Loader from '../../components/Loader';
import Alert from '../../components/Alert';
import StatusBadge from '../../components/StatusBadge';

// Admin: every restaurant, filter by status, activate / deactivate listings
const AdminRestaurants = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRestaurants = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/restaurants', { params: { status: status || undefined, search: search || undefined } });
      setRestaurants(res.data.data.restaurants);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRestaurants();
  }, [status]);

  const toggleStatus = async (id) => {
    try {
      await api.patch(`/admin/restaurants/${id}/toggle-status`);
      loadRestaurants();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadRestaurants();
  };

  return (
    <div>
      <form onSubmit={handleSearch} className="mb-4 flex flex-wrap gap-3">
        <input value={search} onChange={(e) => setSearch(e.target.value)} className="input w-64" placeholder="Search name, city, cuisine" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input w-auto">
          <option value="">All statuses</option>
          <option value="approved">Approved</option>
          <option value="pending">Pending</option>
          <option value="rejected">Rejected</option>
        </select>
        <button type="submit" className="btn btn-primary">Search</button>
      </form>

      <Alert type="error" message={error} onClose={() => setError('')} />

      {loading ? (
        <Loader />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="p-3">Restaurant</th>
                <th className="p-3">Owner</th>
                <th className="p-3">City</th>
                <th className="p-3">Approval</th>
                <th className="p-3">Listing</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {restaurants.map((r) => (
                <tr key={r._id} className="border-t border-slate-100">
                  <td className="p-3 font-medium">
                    {r.approvalStatus === 'approved' ? <Link to={`/restaurants/${r._id}`} className="hover:text-orange-600">{r.name}</Link> : r.name}
                  </td>
                  <td className="p-3">{r.owner?.name}<br /><span className="text-xs text-slate-400">{r.owner?.email}</span></td>
                  <td className="p-3">{r.address?.city}</td>
                  <td className="p-3"><StatusBadge status={r.approvalStatus} /></td>
                  <td className="p-3"><StatusBadge status={r.isActive ? 'active' : 'inactive'} /></td>
                  <td className="p-3">
                    <button onClick={() => toggleStatus(r._id)} className={`btn ${r.isActive ? 'btn-outline text-red-600' : 'btn-success'}`}>
                      {r.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {restaurants.length === 0 && <p className="p-6 text-center text-slate-500">No restaurants found.</p>}
        </div>
      )}
    </div>
  );
};

export default AdminRestaurants;
