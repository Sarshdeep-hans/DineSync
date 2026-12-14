// Five clickable stars for choosing a rating. Props: value (1-5), onChange(newValue)
const StarInput = ({ value, onChange }) => {
  const labels = ['', 'Poor', 'Okay', 'Good', 'Very good', 'Excellent'];

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          className={`text-2xl leading-none transition ${star <= value ? 'text-amber-400' : 'text-slate-300'} hover:scale-110`}
          aria-label={`${star} star${star > 1 ? 's' : ''}`}
        >
          ★
        </button>
      ))}
      {value > 0 && <span className="ml-2 text-sm text-slate-500">{labels[value]}</span>}
    </div>
  );
};

export default StarInput;
