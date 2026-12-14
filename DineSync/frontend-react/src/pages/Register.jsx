import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/axios';
import { dashboardPath } from '../utils/helpers';
import Alert from '../components/Alert';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'customer'
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Name is required';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) newErrors.email = 'Enter a valid email';
    if (form.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setLoading(true);
    try {
      // Object destructuring + rest: send everything except confirmPassword
      const { confirmPassword, ...payload } = form;
      const user = await register(payload);
      navigate(dashboardPath(user.role), { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // Small helper so each field doesn't repeat the same JSX
  const fieldError = (name) => errors[name] && <p className="mt-1 text-xs text-red-600">{errors[name]}</p>;

  return (
    <div className="mx-auto max-w-md">
      <div className="card">
        <h1 className="text-2xl font-bold">Create your account</h1>
        <p className="mb-6 text-sm text-slate-500">Join as a diner or list your restaurant.</p>

        <Alert type="error" message={serverError} />

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Role picker: two buttons that set form.role */}
          <div className="grid grid-cols-2 gap-2">
            {['customer', 'owner'].map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setForm({ ...form, role })}
                className={`btn ${form.role === role ? 'btn-primary' : 'btn-outline'}`}
              >
                {role === 'customer' ? '🍴 Diner' : '🏪 Restaurant Owner'}
              </button>
            ))}
          </div>

          <div>
            <label className="label" htmlFor="name">Full name</label>
            <input id="name" name="name" value={form.name} onChange={handleChange} className="input" />
            {fieldError('name')}
          </div>
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" name="email" type="email" value={form.email} onChange={handleChange} className="input" />
            {fieldError('email')}
          </div>
          <div>
            <label className="label" htmlFor="phone">Phone (optional)</label>
            <input id="phone" name="phone" value={form.phone} onChange={handleChange} className="input" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="password">Password</label>
              <input id="password" name="password" type="password" value={form.password} onChange={handleChange} className="input" />
              {fieldError('password')}
            </div>
            <div>
              <label className="label" htmlFor="confirmPassword">Confirm</label>
              <input id="confirmPassword" name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} className="input" />
              {fieldError('confirmPassword')}
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary w-full">
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-orange-600">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
