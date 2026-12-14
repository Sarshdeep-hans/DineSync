import { Link } from 'react-router-dom';
import { cuisinePhoto, imageUrl, priceLabel } from '../utils/helpers';
import RatingBadge from './RatingBadge';

// One restaurant in the home page grid. Receives the restaurant object as a prop.
const RestaurantCard = ({ restaurant }) => {
  const { _id, name, description, cuisine, address, priceRange, currency, operatingHours, averageRating, reviewCount } = restaurant;
  const photo = imageUrl(restaurant.images?.[0] || restaurant.logoUrl, cuisinePhoto(cuisine));

  return (
    <Link to={`/restaurants/${_id}`} className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <img src={photo} alt={name} className="h-44 w-full object-cover" />
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-bold text-slate-900 group-hover:text-orange-600">{name}</h3>
          <RatingBadge rating={averageRating} count={reviewCount} />
        </div>
        <p className="text-sm font-semibold text-emerald-600">{priceLabel(priceRange, currency)}</p>
        <p className="mt-1 line-clamp-2 text-sm text-slate-500">{description}</p>

        {/* Lists and keys: each cuisine tag needs a unique key */}
        <div className="mt-3 flex flex-wrap gap-1">
          {cuisine.map((c) => (
            <span key={c} className="rounded-full bg-orange-50 px-2 py-0.5 text-xs font-medium text-orange-700">
              {c}
            </span>
          ))}
        </div>

        <p className="mt-3 text-xs text-slate-500">
          📍 {address?.city}
          {address?.state ? `, ${address.state}` : ''} · 🕒 {operatingHours?.open} - {operatingHours?.close}
        </p>
      </div>
    </Link>
  );
};

export default RestaurantCard;
