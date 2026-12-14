import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { cuisinePhoto, imageUrl, formatPrice, DISH_PHOTO } from '../utils/helpers';

// Live search suggestions shown under the search box (like Zomato).
// Props: query = text typed so far, show = whether the dropdown is open, onSelect = called when a result is clicked
const SearchDropdown = ({ query, show, onSelect }) => {
  const [results, setResults] = useState({ restaurants: [], dishes: [] });
  const [loading, setLoading] = useState(false);

  const text = query.trim();

  // Runs whenever the typed text changes.
  // setTimeout waits 300 ms after the user stops typing, so we don't call the API for every letter.
  useEffect(() => {
    if (text.length < 2) {
      setResults({ restaurants: [], dishes: [] });
      return;
    }

    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await api.get('/search', { params: { q: text } });
        setResults(res.data.data);
      } catch {
        setResults({ restaurants: [], dishes: [] });
      } finally {
        setLoading(false);
      }
    }, 300);

    // Cleanup: if the user types again before 300 ms, cancel the old timer
    return () => clearTimeout(timer);
  }, [text]);

  // Conditional rendering: nothing to show yet
  if (!show || text.length < 2) return null;

  const { restaurants, dishes } = results;
  const nothingFound = !loading && restaurants.length === 0 && dishes.length === 0;

  // onMouseDown preventDefault keeps the input focused, so the click on a result is not lost
  const keepFocus = (e) => e.preventDefault();

  return (
    <div
      onMouseDown={keepFocus}
      className="absolute left-0 right-0 top-full z-30 mt-2 max-h-[28rem] overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-lg"
    >
      {loading && <p className="px-3 py-4 text-sm text-slate-500">Searching...</p>}

      {nothingFound && <p className="px-3 py-4 text-sm text-slate-500">No results for "{text}"</p>}

      {/* Restaurants list */}
      {!loading &&
        restaurants.map((r) => (
          <Link
            key={r._id}
            to={`/restaurants/${r._id}`}
            onClick={onSelect}
            className="flex items-center gap-3 rounded-lg p-2 hover:bg-slate-100"
          >
            <img
              src={imageUrl(r.images?.[0] || r.logoUrl, cuisinePhoto(r.cuisine))}
              alt={r.name}
              className="h-14 w-14 shrink-0 rounded-lg bg-slate-100 object-cover"
            />
            <div className="min-w-0">
              <p className="truncate font-semibold text-slate-900">{r.name}</p>
              <p className="truncate text-sm text-slate-500">
                {r.cuisine.join(', ')} · {r.address?.city}
              </p>
              <p className="text-xs font-medium text-orange-600">Restaurant · View menu & book ›</p>
            </div>
          </Link>
        ))}

      {/* Dishes list */}
      {!loading &&
        dishes.map((d) => (
          <Link
            key={d._id}
            to={`/restaurants/${d.restaurant?._id}`}
            onClick={onSelect}
            className="flex items-center gap-3 rounded-lg p-2 hover:bg-slate-100"
          >
            <img
              src={imageUrl(d.imageUrl, DISH_PHOTO)}
              alt={d.name}
              className="h-14 w-14 shrink-0 rounded-lg bg-slate-100 object-cover"
            />
            <div className="min-w-0">
              <p className="truncate font-semibold text-slate-900">{d.name}</p>
              <p className="truncate text-sm text-slate-500">
                Dish · {formatPrice(d.price, d.restaurant?.currency)} · {d.dietaryType}
              </p>
              <p className="truncate text-xs text-slate-500">
                at <span className="font-medium text-orange-600">{d.restaurant?.name}</span>
                {!d.isAvailable && ' · Currently unavailable'}
              </p>
            </div>
          </Link>
        ))}
    </div>
  );
};

export default SearchDropdown;
