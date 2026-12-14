import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/axios';
import { dashboardPath } from '../utils/helpers';
import Alert from '../components/Alert';

// Demo accounts created by the seed script (shown to make the demo easy)
const DEMO_ACCOUNTS = [
  { label: 'Customer', email: 'customer@dinesync.com', password: 'customer123' },
  { label: 'Owner', email: 'marco@latrattoria.com', password: 'owner123' },
  { label: 'Admin', email: 'admin@dinesync.com', password: 'admin123' }
];

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Client-side form validation before calling the API
  const validate = () => {
    const newErrors = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) newErrors.email = 'Enter a valid email';
    if (!form.password) newErrors.password = 'Password is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      // Go back to the page they came from, or to their dashboard
      navigate(location.state?.from || dashboardPath(user.role), { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <div className="card">
        <h1 className="text-2xl font-bold">Welcome back</h1>
        <p className="mb-6 text-sm text-slate-500">Log in to book tables or manage your restaurant.</p>

        <Alert type="error" message={serverError} />

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" name="email" type="email" value={form.email} onChange={handleChange} className="input" placeholder="you@example.com" />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" name="password" type="password" value={form.password} onChange={handleChange} className="input" placeholder="••••••" />
            {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
          </div>
          <button type="submit" disabled={loading} className="btn btn-primary w-full">
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-slate-500">
          New here?{' '}
          <Link to="/register" className="font-semibold text-orange-600">
            Create an account
          </Link>
        </p>
      </div>

      {/* Quick-fill buttons for the demo accounts */}
      <div className="card mt-4">
        <p className="mb-2 text-sm font-semibold text-slate-700">Demo accounts (click to fill)</p>
        <div className="flex flex-wrap gap-2">
          {DEMO_ACCOUNTS.map((acc) => (
            <button key={acc.label} type="button" className="btn btn-outline" onClick={() => setForm({ email: acc.email, password: acc.password })}>
              {acc.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Login;
