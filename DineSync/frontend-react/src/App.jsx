import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import RestaurantDetails from './pages/RestaurantDetails';
import CustomerDashboard from './pages/CustomerDashboard';
import NotFound from './pages/NotFound';

import OwnerLayout from './pages/owner/OwnerLayout';
import OwnerReservations from './pages/owner/OwnerReservations';
import OwnerMenu from './pages/owner/OwnerMenu';
import OwnerTables from './pages/owner/OwnerTables';
import OwnerProfile from './pages/owner/OwnerProfile';

import AdminLayout from './pages/admin/AdminLayout';
import AdminOverview from './pages/admin/AdminOverview';
import AdminRestaurants from './pages/admin/AdminRestaurants';
import AdminUsers from './pages/admin/AdminUsers';

// All the routes of the app in one place
const App = () => {
  return (
    <Routes>
      {/* Layout route: Navbar + footer wrap every page below */}
      <Route element={<Layout />}>
        {/* Public pages */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        {/* Route parameter: :id is read with useParams() */}
        <Route path="/restaurants/:id" element={<RestaurantDetails />} />

        {/* Customer only */}
        <Route element={<ProtectedRoute roles={['customer']} />}>
          <Route path="/my-bookings" element={<CustomerDashboard />} />
        </Route>

        {/* Owner only, with nested routes: /owner, /owner/menu, /owner/tables, /owner/profile */}
        <Route element={<ProtectedRoute roles={['owner']} />}>
          <Route path="/owner" element={<OwnerLayout />}>
            <Route index element={<OwnerReservations />} />
            <Route path="menu" element={<OwnerMenu />} />
            <Route path="tables" element={<OwnerTables />} />
            <Route path="profile" element={<OwnerProfile />} />
          </Route>
        </Route>

        {/* Admin only, with nested routes */}
        <Route element={<ProtectedRoute roles={['admin']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverview />} />
            <Route path="restaurants" element={<AdminRestaurants />} />
            <Route path="users" element={<AdminUsers />} />
          </Route>
        </Route>

        {/* Any other URL */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
};

export default App;
