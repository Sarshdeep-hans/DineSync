// Small green "4.3 ★" badge like Zomato. Shows "New" when there are no reviews yet.
const RatingBadge = ({ rating = 0, count = 0 }) => {
  if (!count) {
    return <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-500">New</span>;
  }

  // Colour depends on the rating (conditional styling)
  const colour = rating >= 4 ? 'bg-emerald-600' : rating >= 3 ? 'bg-amber-500' : 'bg-red-500';

  return (
    <span className="flex shrink-0 items-center gap-1">
      <span className={`rounded-md px-2 py-0.5 text-sm font-bold text-white ${colour}`}>{rating.toFixed(1)} ★</span>
      <span className="text-xs text-slate-500">({count})</span>
    </span>
  );
};

export default RatingBadge;
