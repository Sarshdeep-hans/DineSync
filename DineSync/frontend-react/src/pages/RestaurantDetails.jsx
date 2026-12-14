import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import Modal from '../components/Modal';
import RatingBadge from '../components/RatingBadge';
import ReviewsSection from '../components/ReviewsSection';
import TimeSlotPicker from '../components/TimeSlotPicker';
import { cuisinePhoto, DISH_PHOTO, formatDate, formatPrice, formatTime, imageUrl, MENU_CATEGORIES, priceLabel, todayString } from '../utils/helpers';

// Restaurant page: details, menu with category filter, and a booking form
const RestaurantDetails = () => {
  const { id } = useParams(); // value of :id from the URL
  const { user, isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('All');

  // Booking form state
  const [booking, setBooking] = useState({
    reservationDate: todayString(),
    reservationTime: '', // chosen from the time-slot buttons
    guestCount: 2,
    specialRequests: ''
  });
  const [bookingError, setBookingError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(null); // the created reservation
  const [slotRefresh, setSlotRefresh] = useState(0); // changing this reloads the time slots

  // Load restaurant + menu together whenever the id in the URL changes
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError('');
      try {
        // Promise.all runs both requests at the same time
        const [restRes, menuRes] = await Promise.all([
          api.get(`/restaurants/${id}`),
          api.get(`/menu/restaurant/${id}`)
        ]);
        setRestaurant(restRes.data.data.restaurant);
        setMenu(menuRes.data.data.menuItems);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  const handleBookingChange = (e) => {
    setBooking({ ...booking, [e.target.name]: e.target.value });
  };

  const handleBook = async (e) => {
    e.preventDefault();
    setBookingError('');

    if (!isLoggedIn) {
      navigate('/login', { state: { from: `/restaurants/${id}` } });
      return;
    }

    if (!booking.reservationTime) {
      setBookingError('Please pick a time slot.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/reservations', {
        restaurantId: id,
        ...booking,
        guestCount: Number(booking.guestCount)
      });
      setConfirmed(res.data.data.reservation);
      setBooking({ ...booking, reservationTime: '' });
      setSlotRefresh(slotRefresh + 1); // the booked slot may now be full
    } catch (err) {
      setBookingError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader text="Loading restaurant..." />;
  if (error) return <Alert type="error" message={error} />;
  if (!restaurant) return null;

  // Higher-order function: filter the menu by the selected category
  const visibleMenu = category === 'All' ? menu : menu.filter((item) => item.category === category);
  const heroImage = imageUrl(restaurant.images?.[0] || restaurant.logoUrl, cuisinePhoto(restaurant.cuisine));

  return (
    <div>
      <Link to="/" className="text-sm text-slate-500 hover:text-orange-600">
        ← Back to restaurants
      </Link>

      {/* Header */}
      <div className="mt-3 overflow-hidden rounded-2xl bg-white shadow-sm">
        <img src={heroImage} alt={restaurant.name} className="h-64 w-full object-cover" />
        <div className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h1 className="text-3xl font-extrabold">{restaurant.name}</h1>
            <div className="flex items-center gap-3">
              <RatingBadge rating={restaurant.averageRating} count={restaurant.reviewCount} />
              <span className="text-lg font-semibold text-emerald-600">{priceLabel(restaurant.priceRange, restaurant.currency)}</span>
            </div>
          </div>
          <p className="mt-2 text-slate-600">{restaurant.description}</p>
          <div className="mt-4 grid gap-2 text-sm text-slate-600 sm:grid-cols-3">
            <p>📍 {[restaurant.address?.street, restaurant.address?.city, restaurant.address?.state].filter(Boolean).join(', ')}</p>
            <p>🕒 {formatTime(restaurant.operatingHours?.open)} - {formatTime(restaurant.operatingHours?.close)}</p>
            <p>📞 {restaurant.contact?.phone}</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-1">
            {restaurant.cuisine.map((c) => (
              <span key={c} className="rounded-full bg-orange-50 px-2 py-0.5 text-xs font-medium text-orange-700">{c}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Menu */}
        <section className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-bold">Menu</h2>
            <span className="text-sm text-slate-500">{menu.length} dishes</span>
          </div>

          <div className="mb-4 flex flex-wrap gap-2">
            {['All', ...MENU_CATEGORIES].map((cat) => (
              <button key={cat} onClick={() => setCategory(cat)} className={`btn ${category === cat ? 'btn-primary' : 'btn-outline'}`}>
                {cat}
              </button>
            ))}
          </div>

          {visibleMenu.length === 0 ? (
            <p className="card text-center text-slate-500">No dishes in this category.</p>
          ) : (
            <div className="space-y-3">
              {visibleMenu.map((item) => (
                <div key={item._id} className={`card flex gap-4 ${!item.isAvailable ? 'opacity-60' : ''}`}>
                  <img src={imageUrl(item.imageUrl, DISH_PHOTO)} alt={item.name} className="h-20 w-20 rounded-lg object-cover" />
                  <div className="flex-1">
                    <div className="flex justify-between gap-2">
                      <h3 className="font-semibold">{item.name}</h3>
                      <span className="font-bold text-orange-600">{formatPrice(item.price, restaurant.currency)}</span>
                    </div>
                    <p className="text-sm text-slate-500">{item.description}</p>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs">
                      <span className={item.dietaryType === 'Non-Veg' ? 'text-red-600' : 'text-emerald-600'}>
                        {item.dietaryType === 'Non-Veg' ? '🍗' : '🌱'} {item.dietaryType}
                      </span>
                      <span className="text-slate-500">{item.category}</span>
                      {item.isChefSpecial && <span className="text-amber-600">⭐ Chef Special</span>}
                      {!item.isAvailable && <span className="text-red-600">Sold out today</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Booking form */}
        <aside>
          <div className="card sticky top-20">
            <h2 className="mb-4 text-xl font-bold">Book a Table</h2>
            <Alert type="error" message={bookingError} onClose={() => setBookingError('')} />

            {isLoggedIn && user?.role !== 'customer' ? (
              <p className="text-sm text-slate-500">Only customer accounts can make bookings.</p>
            ) : (
              <form onSubmit={handleBook} className="space-y-3">
                <div>
                  <label className="label" htmlFor="reservationDate">Date</label>
                  <input id="reservationDate" type="date" name="reservationDate" min={todayString()} value={booking.reservationDate} onChange={handleBookingChange} className="input" required />
                </div>
                <div>
                  <label className="label" htmlFor="guestCount">Guests</label>
                  <select id="guestCount" name="guestCount" value={booking.guestCount} onChange={handleBookingChange} className="input">
                    {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <p className="label">Pick a time</p>
                  <TimeSlotPicker
                    restaurantId={id}
                    date={booking.reservationDate}
                    guests={Number(booking.guestCount)}
                    value={booking.reservationTime}
                    onChange={(time) => setBooking((b) => ({ ...b, reservationTime: time }))}
                    refreshKey={slotRefresh}
                  />
                </div>
                <div>
                  <label className="label" htmlFor="specialRequests">Special requests</label>
                  <textarea id="specialRequests" name="specialRequests" rows="2" value={booking.specialRequests} onChange={handleBookingChange} className="input" placeholder="Birthday, window seat..." />
                </div>
                <button type="submit" disabled={submitting} className="btn btn-primary w-full">
                  {submitting
                    ? 'Checking availability...'
                    : !isLoggedIn
                      ? 'Login to Book'
                      : booking.reservationTime
                        ? `Reserve for ${formatTime(booking.reservationTime)}`
                        : 'Reserve Table'}
                </button>
              </form>
            )}
          </div>
        </aside>
      </div>

      {/* Ratings & reviews; when a new review is posted, update the rating in the header */}
      <ReviewsSection
        restaurantId={id}
        onRatingChange={(stats) => setRestaurant({ ...restaurant, ...stats })}
      />

      {/* Success popup after booking */}
      {confirmed && (
        <Modal title="🎉 Booking request sent!" onClose={() => setConfirmed(null)}>
          <div className="space-y-1 text-sm text-slate-600">
            <p><strong>Ref:</strong> #{confirmed._id.slice(-6).toUpperCase()}</p>
            <p><strong>Date:</strong> {formatDate(confirmed.reservationDate)} at {formatTime(confirmed.reservationTime)}</p>
            <p><strong>Guests:</strong> {confirmed.guestCount}</p>
            {confirmed.table && <p><strong>Table:</strong> {confirmed.table.tableNumber} ({confirmed.table.location})</p>}
            <p className="pt-2">The restaurant will confirm your booking soon.</p>
          </div>
          <div className="mt-5 flex gap-2">
            <Link to="/my-bookings" className="btn btn-primary">View My Bookings</Link>
            <button onClick={() => setConfirmed(null)} className="btn btn-outline">Close</button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default RestaurantDetails;
