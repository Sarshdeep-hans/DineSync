import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/axios';
import RestaurantCard from '../components/RestaurantCard';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import SearchDropdown from '../components/SearchDropdown';
import CityDropdown from '../components/CityDropdown';


// Home page: search and browse approved restaurants
const Home = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Controlled form inputs (one object holds all filter values)
  const [filters, setFilters] = useState({ search: '', city: '', cuisine: '' });
  // The filters actually sent to the API (changes only when the form is submitted)
  const [appliedFilters, setAppliedFilters] = useState(filters);
  // Whether the live search suggestions dropdown is open
  const [showSuggestions, setShowSuggestions] = useState(false);
  // Cuisines that restaurants on the site actually serve (loaded from the API)
  const [cuisines, setCuisines] = useState([]);
  // Whether the city suggestions dropdown is open
  const [showCities, setShowCities] = useState(false);

  // useEffect with a dependency array: runs on first render and whenever appliedFilters changes
  useEffect(() => {
    const fetchRestaurants = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/restaurants', { params: appliedFilters });
        setRestaurants(res.data.data.restaurants);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    fetchRestaurants();
  }, [appliedFilters]);

  // Load the cuisine list once, when the page opens (empty dependency array)
  useEffect(() => {
    api
      .get('/search/cuisines')
      .then((res) => setCuisines(res.data.data.cuisines))
      .catch(() => setCuisines([]));
  }, []);

  // Choosing a cuisine filters the list straight away (no need to press Search)
  const handleCuisineChange = (e) => {
    const updated = { ...filters, cuisine: e.target.value };
    setFilters(updated);
    setAppliedFilters(updated);
  };

  // One change handler for every input, using the input's "name" attribute
  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setShowSuggestions(false);
    setShowCities(false);
    setAppliedFilters(filters);
  };

  // Picking a city from the dropdown fills the box and searches right away
  const handlePickCity = (city) => {
    const updated = { ...filters, city };
    setFilters(updated);
    setAppliedFilters(updated);
    setShowCities(false);
  };

  const handleReset = () => {
    const empty = { search: '', city: '', cuisine: '' };
    setFilters(empty);
    setAppliedFilters(empty);
  };

  return (
    <div>
      {/* Hero section */}
      <section className="mb-8 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-12 text-white">
        <h1 className="text-3xl font-extrabold sm:text-4xl">Find a table at the best local restaurants</h1>
        <p className="mt-2 max-w-xl text-orange-50">
          Browse menus, check timings and book a table in seconds. No phone calls needed.
        </p>
      </section>

      {/* Search & filter form */}
      <form onSubmit={handleSubmit} className="card mb-6 grid gap-3 md:grid-cols-4">
        {/* Search box with live suggestions dropdown */}
        <div className="relative md:col-span-2">
          <input
            name="search"
            value={filters.search}
            onChange={(e) => {
              handleChange(e);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setShowSuggestions(false)}
            onKeyDown={(e) => e.key === 'Escape' && setShowSuggestions(false)}
            className="input"
            placeholder="Search for a restaurant, cuisine or dish..."
            autoComplete="off"
          />
          <SearchDropdown query={filters.search} show={showSuggestions} onSelect={() => setShowSuggestions(false)} />
        </div>
        {/* City box with city suggestions dropdown */}
        <div className="relative">
          <input
            name="city"
            value={filters.city}
            onChange={(e) => {
              handleChange(e);
              setShowCities(true);
            }}
            onFocus={() => setShowCities(true)}
            onBlur={() => setShowCities(false)}
            onKeyDown={(e) => e.key === 'Escape' && setShowCities(false)}
            className="input"
            placeholder="City (e.g. Delhi, Amritsar)"
            autoComplete="off"
          />
          <CityDropdown query={filters.city} show={showCities} onPick={handlePickCity} />
        </div>
        <select name="cuisine" value={filters.cuisine} onChange={handleCuisineChange} className="input">
          <option value="">All Cuisines</option>
          {cuisines.map((c) => (
            <option key={c.name} value={c.name}>
              {c.name} ({c.count})
            </option>
          ))}
        </select>
        <div className="flex gap-2 md:col-span-4">
          <button type="submit" className="btn btn-primary">
            Search
          </button>
          <button type="button" onClick={handleReset} className="btn btn-outline">
            Reset
          </button>
        </div>
      </form>

      <Alert type="error" message={error} />

      {/* Conditional rendering: loading -> empty -> list */}
      {loading ? (
        <Loader text="Finding restaurants..." />
      ) : restaurants.length === 0 ? (
        <p className="py-12 text-center text-slate-500">No restaurants match your search.</p>
      ) : (
        <>
          <p className="mb-3 text-sm text-slate-500">Showing {restaurants.length} restaurants</p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {restaurants.map((r) => (
              <RestaurantCard key={r._id} restaurant={r} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Home;
