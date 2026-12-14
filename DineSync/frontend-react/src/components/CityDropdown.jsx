import { useEffect, useState } from 'react';
import api from '../api/axios';

// City suggestions under the City box: type "del" -> Delhi, New Delhi, Delhi NCR.
// Props: query = text typed, show = open or closed, onPick = called with the chosen city name
const CityDropdown = ({ query, show, onPick }) => {
  const [cities, setCities] = useState([]);

  // Empty dependency array: load the list of cities only once, when the page opens
  useEffect(() => {
    const loadCities = async () => {
      try {
        const res = await api.get('/search/cities');
        setCities(res.data.data.cities);
      } catch {
        setCities([]);
      }
    };
    loadCities();
  }, []);

  if (!show) return null;

  // filter(): keep cities whose name or state contains the typed text (case-insensitive)
  const text = query.trim().toLowerCase();
  const matches = cities
    .filter((c) => c.city.toLowerCase().includes(text) || (c.state || '').toLowerCase().includes(text))
    // sort(): cities that START with the text come first ("del" -> Delhi before New Delhi)
    .sort((a, b) => Number(b.city.toLowerCase().startsWith(text)) - Number(a.city.toLowerCase().startsWith(text)))
    .slice(0, 8);

  return (
    <div
      onMouseDown={(e) => e.preventDefault()}
      className="absolute left-0 top-full z-30 w-full min-w-64 mt-2 max-h-80 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-lg"
    >
      {matches.length === 0 ? (
        <p className="px-3 py-3 text-sm text-slate-500">No restaurants in "{query}" yet</p>
      ) : (
        matches.map((c) => (
          <button
            type="button"
            key={`${c.city}-${c.state}`}
            onClick={() => onPick(c.city)}
            className="flex w-full items-start gap-2 rounded-lg px-3 py-2 text-left hover:bg-slate-100"
          >
            <span>📍</span>
            <span className="min-w-0">
              <span className="block truncate font-semibold text-slate-900">{c.city}</span>
              <span className="block truncate text-xs text-slate-500">
                {c.state ? `${c.state} · ` : ''}
                {c.count} {c.count === 1 ? 'restaurant' : 'restaurants'}
              </span>
            </span>
          </button>
        ))
      )}
    </div>
  );
};

export default CityDropdown;
