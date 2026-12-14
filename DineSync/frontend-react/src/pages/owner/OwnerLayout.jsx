import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import api, { getErrorMessage } from '../../api/axios';
import Loader from '../../components/Loader';
import Alert from '../../components/Alert';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';

const TABS = [
  { to: '/owner', label: '📅 Reservations', end: true },
  { to: '/owner/menu', label: '🍲 Menu' },
  { to: '/owner/tables', label: '🪑 Tables' },
  { to: '/owner/profile', label: '⚙️ Profile' }
];

// Layout for all owner pages. Loads the owner's restaurant once and
// passes it to the nested pages through <Outlet context={...} />.
const OwnerLayout = () => {
  const [restaurant, setRestaurant] = useState(null);
  const [stats, setStats] = useState({ tableCount: 0, menuItemCount: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const location = useLocation();

  const loadRestaurant = async () => {
    try {
      const res = await api.get('/restaurants/owner/my-restaurant');
      setRestaurant(res.data.data.restaurant);
      if (res.data.data.stats) setStats(res.data.data.stats);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRestaurant();
  }, []);

  const resubmit = async () => {
    try {
      await api.post(`/restaurants/${restaurant._id}/submit-approval`);
      loadRestaurant();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <Loader text="Loading your restaurant..." />;

  const onProfilePage = location.pathname === '/owner/profile';

  return (
    <div>
      <h1 className="text-2xl font-bold">Owner Dashboard</h1>
      <p className="mb-6 text-sm text-slate-500">Manage bookings, menu, tables and your restaurant profile.</p>

      <Alert type="error" message={error} onClose={() => setError('')} />

      {/* Approval status banner */}
      {!restaurant ? (
        <div className="card mb-6 border-blue-200 bg-blue-50 text-sm text-blue-800">
          You have not created your restaurant yet.{' '}
          <Link to="/owner/profile" className="font-semibold underline">Create it now</Link> and it will be sent to the admin for approval.
        </div>
      ) : (
        <div className="card mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-lg font-bold">{restaurant.name}</p>
            <p className="text-sm text-slate-500">
              Approval status: <StatusBadge status={restaurant.approvalStatus} />
            </p>
            {restaurant.approvalStatus === 'pending' && <p className="mt-1 text-xs text-amber-600">Waiting for admin approval. Customers can't see it yet.</p>}
            {restaurant.approvalStatus === 'rejected' && <p className="mt-1 text-xs text-red-600">Rejected: {restaurant.rejectionReason}</p>}
          </div>
          {restaurant.approvalStatus === 'rejected' && (
            <button onClick={resubmit} className="btn btn-primary">Resubmit for Approval</button>
          )}
          {restaurant.approvalStatus === 'approved' && (
            <Link to={`/restaurants/${restaurant._id}`} className="btn btn-outline">View Public Page</Link>
          )}
        </div>
      )}

      {restaurant && (
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <StatCard label="Menu Items" value={stats.menuItemCount} />
          <StatCard label="Tables" value={stats.tableCount} />
          <StatCard label="Seating Capacity" value={restaurant.seatingCapacity} color="text-emerald-600" />
        </div>
      )}

      {/* Tabs are links to the nested routes */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {TABS.map((tab) => (
          <NavLink key={tab.to} to={tab.to} end={tab.end} className={({ isActive }) => `btn ${isActive ? 'btn-primary' : 'btn-outline'}`}>
            {tab.label}
          </NavLink>
        ))}
      </div>

      {/* Nested page renders here. Without a restaurant only the profile page makes sense. */}
      {restaurant || onProfilePage ? (
        <Outlet context={{ restaurant, reload: loadRestaurant }} />
      ) : (
        <p className="card text-center text-slate-500">Create your restaurant profile first.</p>
      )}
    </div>
  );
};

export default OwnerLayout;
