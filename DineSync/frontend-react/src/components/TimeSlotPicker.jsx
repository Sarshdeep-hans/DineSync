import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/axios';
import { formatTime } from '../utils/helpers';

// Shows bookable time slots as buttons. Booked or past slots are greyed out.
// Props: restaurantId, date, guests, value (selected "19:30"), onChange(time), refreshKey (change it to reload)
const TimeSlotPicker = ({ restaurantId, date, guests, value, onChange, refreshKey }) => {
  const [slots, setSlots] = useState([]);
  const [closedMessage, setClosedMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Re-fetch whenever the date, number of guests or refreshKey changes
  useEffect(() => {
    const loadSlots = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/reservations/availability/${restaurantId}`, {
          params: { date, guests }
        });
        const data = res.data.data;
        setSlots(data.slots);
        setClosedMessage(data.closed ? data.message : '');

        // If the chosen time is no longer free, clear it
        const stillFree = data.slots.some((s) => s.time === value && s.available);
        if (value && !stillFree) onChange('');
      } catch (err) {
        setError(getErrorMessage(err));
        setSlots([]);
      } finally {
        setLoading(false);
      }
    };
    if (restaurantId && date) loadSlots();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restaurantId, date, guests, refreshKey]);

  if (loading) return <p className="text-sm text-slate-500">Checking free tables...</p>;
  if (error) return <p className="text-sm text-red-600">{error}</p>;
  if (closedMessage) return <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">😴 {closedMessage}. Please pick another date.</p>;
  if (slots.length === 0) return <p className="text-sm text-slate-500">No time slots on this day.</p>;

  const freeCount = slots.filter((s) => s.available).length;

  return (
    <div>
      <div className="grid max-h-56 grid-cols-3 gap-2 overflow-y-auto pr-1">
        {slots.map((slot) => {
          const selected = slot.time === value;
          return (
            <button
              key={slot.time}
              type="button"
              disabled={!slot.available}
              onClick={() => onChange(slot.time)}
              title={slot.available ? 'Available' : slot.reason}
              className={`rounded-lg border px-2 py-2 text-xs font-semibold transition ${
                selected
                  ? 'border-orange-500 bg-orange-500 text-white'
                  : slot.available
                    ? 'border-slate-300 bg-white text-slate-700 hover:border-orange-500 hover:text-orange-600'
                    : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through'
              }`}
            >
              {formatTime(slot.time)}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-slate-500">
        {freeCount} of {slots.length} slots free · greyed out = booked or past
      </p>
    </div>
  );
};

export default TimeSlotPicker;
