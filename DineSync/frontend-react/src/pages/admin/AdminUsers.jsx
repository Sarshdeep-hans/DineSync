import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../api/axios';
import Loader from '../../components/Loader';
import Alert from '../../components/Alert';
import StatusBadge from '../../components/StatusBadge';

// Admin: list users by role and block / unblock them
const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/users', { params: { role: role || undefined } });
      setUsers(res.data.data.users);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [role]);

  const toggleStatus = async (id) => {
    try {
      await api.patch(`/admin/users/${id}/toggle-status`);
      loadUsers();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="mb-4">
        <select value={role} onChange={(e) => setRole(e.target.value)} className="input w-auto">
          <option value="">All roles</option>
          <option value="customer">Customers</option>
          <option value="owner">Owners</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />

      {loading ? (
        <Loader />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Role</th>
                <th className="p-3">Joined</th>
                <th className="p-3">Status</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-t border-slate-100">
                  <td className="p-3 font-medium">{u.name}</td>
                  <td className="p-3">{u.email}</td>
                  <td className="p-3 capitalize">{u.role}</td>
                  <td className="p-3">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="p-3"><StatusBadge status={u.isActive ? 'active' : 'inactive'} /></td>
                  <td className="p-3">
                    {u.role !== 'admin' && (
                      <button onClick={() => toggleStatus(u._id)} className={`btn ${u.isActive ? 'btn-outline text-red-600' : 'btn-success'}`}>
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && <p className="p-6 text-center text-slate-500">No users found.</p>}
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
