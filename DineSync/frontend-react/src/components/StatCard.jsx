// Reusable number card used on all dashboards
const StatCard = ({ label, value, color = 'text-slate-900' }) => (
  <div className="card">
    <p className={`text-3xl font-extrabold ${color}`}>{value}</p>
    <p className="mt-1 text-sm text-slate-500">{label}</p>
  </div>
);

export default StatCard;
