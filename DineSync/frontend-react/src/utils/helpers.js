import { SERVER_URL } from '../api/axios';

// Where each role goes after logging in
export const dashboardPath = (role) => {
  if (role === 'admin') return '/admin';
  if (role === 'owner') return '/owner';
  return '/my-bookings';
};

// Uploaded images are stored as "/uploads/..." on the server
export const imageUrl = (path, fallback) => {
  if (!path) return fallback;
  if (path.startsWith('http')) return path;
  return `${SERVER_URL}${path}`;
};

// Picks a stock photo based on cuisine when a restaurant has no image
export const cuisinePhoto = (cuisine = []) => {
  const text = cuisine.join(' ').toLowerCase();
  const photos = {
    italian: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=700&q=80',
    japanese: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=700&q=80',
    indian: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=700&q=80',
    french: 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=700&q=80'
  };
  const key = Object.keys(photos).find((k) => text.includes(k));
  return key
    ? photos[key]
    : 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=700&q=80';
};

export const DISH_PHOTO =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80';

// "2026-12-25" -> "Fri, 25 Dec 2026"
export const formatDate = (dateStr) =>
  new Date(`${dateStr}T00:00:00`).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

// Indian restaurants use rupees (₹350), others dollars ($12.50)
export const formatPrice = (price, currency = 'INR') =>
  currency === 'USD' ? `$${Number(price || 0).toFixed(2)}` : `₹${Math.round(Number(price || 0))}`;

// "$$" -> "₹₹" for Indian restaurants
export const priceLabel = (priceRange = '$$', currency = 'INR') =>
  currency === 'USD' ? priceRange : priceRange.replace(/\$/g, '₹');

// "19:30" -> "7:30 PM"
export const formatTime = (timeStr = '') => {
  const [h, m] = timeStr.split(':').map(Number);
  if (isNaN(h)) return timeStr;
  const ampm = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${ampm}`;
};

// Today's date as YYYY-MM-DD (used as the min value of the date input)
export const todayString = () => new Date().toISOString().split('T')[0];

export const MENU_CATEGORIES = ['Appetizer', 'Main Course', 'Dessert', 'Beverage', 'Side Dish', 'Chef Special'];
export const DIETARY_TYPES = ['Veg', 'Non-Veg', 'Vegan', 'Gluten-Free'];
export const TABLE_LOCATIONS = ['Indoor', 'Outdoor', 'Rooftop', 'Booth', 'Bar', 'Private Dining'];
