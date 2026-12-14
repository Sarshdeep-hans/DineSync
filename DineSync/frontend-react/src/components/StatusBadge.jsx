// Small coloured pill for statuses like pending / confirmed / approved
const colors = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-emerald-100 text-emerald-700',
  approved: 'bg-emerald-100 text-emerald-700',
  completed: 'bg-blue-100 text-blue-700',
  cancelled: 'bg-slate-200 text-slate-600',
  rejected: 'bg-red-100 text-red-700',
  active: 'bg-emerald-100 text-emerald-700',
  inactive: 'bg-red-100 text-red-700'
};

const StatusBadge = ({ status }) => (
  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${colors[status] || 'bg-slate-100 text-slate-600'}`}>
    {status}
  </span>
);

export default StatusBadge;
