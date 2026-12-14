import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="py-20 text-center">
    <p className="text-6xl font-extrabold text-orange-500">404</p>
    <p className="mt-2 text-slate-600">This page does not exist.</p>
    <Link to="/" className="btn btn-primary mt-6">
      Back to Home
    </Link>
  </div>
);

export default NotFound;
