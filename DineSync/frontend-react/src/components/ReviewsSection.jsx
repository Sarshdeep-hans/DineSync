import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Alert from './Alert';
import StarInput from './StarInput';
import RatingBadge from './RatingBadge';

// Ratings summary, review form (customers only) and list of reviews for one restaurant.
// Props: restaurantId, onRatingChange({ averageRating, reviewCount }) so the page header can update
const ReviewsSection = ({ restaurantId, onRatingChange }) => {
  const { user, isLoggedIn } = useAuth();
  const [data, setData] = useState({ averageRating: 0, reviewCount: 0, breakdown: {}, reviews: [] });
  const [loading, setLoading] = useState(true);

  // Review form (controlled inputs)
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  const loadReviews = async () => {
    try {
      const res = await api.get(`/reviews/restaurant/${restaurantId}`);
      setData(res.data.data);
    } catch {
      // Reviews are extra information; the page still works without them
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restaurantId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSuccess('');

    // Simple validation before calling the API
    if (rating === 0) {
      setFormError('Please choose a star rating.');
      return;
    }

    setSaving(true);
    try {
      const res = await api.post(`/reviews/restaurant/${restaurantId}`, { rating, comment });
      setSuccess(res.data.message);
      setRating(0);
      setComment('');
      onRatingChange?.({ averageRating: res.data.data.averageRating, reviewCount: res.data.data.reviewCount });
      loadReviews();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const { averageRating, reviewCount, breakdown, reviews } = data;

  return (
    <section className="mt-8">
      <h2 className="mb-3 text-xl font-bold">Ratings & Reviews</h2>

      <div className="grid gap-4 md:grid-cols-3">
        {/* Summary: average + bar for each star level */}
        <div className="card">
          <div className="flex items-center gap-3">
            <p className="text-4xl font-extrabold text-slate-900">{reviewCount ? averageRating.toFixed(1) : '–'}</p>
            <div>
              <RatingBadge rating={averageRating} count={reviewCount} />
              <p className="mt-1 text-xs text-slate-500">{reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}</p>
            </div>
          </div>
          <div className="mt-4 space-y-1">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = breakdown[star] || 0;
              const percent = reviewCount ? (count / reviewCount) * 100 : 0;
              return (
                <div key={star} className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="w-6">{star}★</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-amber-400" style={{ width: `${percent}%` }} />
                  </div>
                  <span className="w-5 text-right">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Write a review */}
        <div className="card md:col-span-2">
          <h3 className="mb-2 font-semibold">Write a review</h3>
          {!isLoggedIn ? (
            <p className="text-sm text-slate-500">
              <Link to="/login" className="font-semibold text-orange-600">Log in</Link> as a customer to share your experience.
            </p>
          ) : user?.role !== 'customer' ? (
            <p className="text-sm text-slate-500">Only customers can write reviews.</p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <Alert type="error" message={formError} onClose={() => setFormError('')} />
              <Alert type="success" message={success} onClose={() => setSuccess('')} />
              <StarInput value={rating} onChange={setRating} />
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows="3"
                maxLength={500}
                className="input"
                placeholder="How was the food, service and ambience?"
              />
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">{comment.length}/500 · You can review after a confirmed booking</span>
                <button type="submit" disabled={saving} className="btn btn-primary">
                  {saving ? 'Posting...' : 'Post Review'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* List of reviews */}
      <div className="mt-4 space-y-3">
        {loading ? (
          <p className="text-sm text-slate-500">Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <p className="card text-center text-sm text-slate-500">No reviews yet. Be the first to review!</p>
        ) : (
          reviews.map((review) => (
            <div key={review._id} className="card">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-500 font-bold text-white">
                    {review.customer?.name?.charAt(0) || '?'}
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">{review.customer?.name || 'Customer'}</p>
                    <p className="text-xs text-slate-500">{new Date(review.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </div>
                </div>
                <span className="text-amber-400">
                  {'★'.repeat(review.rating)}
                  <span className="text-slate-300">{'★'.repeat(5 - review.rating)}</span>
                </span>
              </div>
              {review.comment && <p className="mt-2 text-sm text-slate-600">{review.comment}</p>}
            </div>
          ))
        )}
      </div>
    </section>
  );
};

export default ReviewsSection;
