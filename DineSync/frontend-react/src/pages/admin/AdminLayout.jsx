import { NavLink, Outlet } from 'react-router-dom';

const TABS = [
  { to: '/admin', label: '📊 Overview & Approvals', end: true },
  { to: '/admin/restaurants', label: '🏪 All Restaurants' },
  { to: '/admin/users', label: '👥 Users' }
];

// Layout for admin pages: heading + tabs, nested page renders in <Outlet />
const AdminLayout = () => (
  <div>
    <h1 className="text-2xl font-bold">Admin Dashboard</h1>
    <p className="mb-6 text-sm text-slate-500">Approve restaurants and manage the platform.</p>
    <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
      {TABS.map((tab) => (
        <NavLink key={tab.to} to={tab.to} end={tab.end} className={({ isActive }) => `btn ${isActive ? 'btn-primary' : 'btn-outline'}`}>
          {tab.label}
        </NavLink>
      ))}
    </div>
    <Outlet />
  </div>
);

export default AdminLayout;
