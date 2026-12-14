import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import api, { getErrorMessage } from '../../api/axios';
import Alert from '../../components/Alert';
import { imageUrl } from '../../utils/helpers';

// Converts the restaurant from the API into flat form values
const toForm = (r) => ({
  name: r?.name || '',
  description: r?.description || '',
  cuisine: r?.cuisine?.join(', ') || '',
  priceRange: r?.priceRange || '$$',
  currency: r?.currency || 'INR',
  street: r?.address?.street || '',
  city: r?.address?.city || '',
  state: r?.address?.state || '',
  phone: r?.contact?.phone || '',
  email: r?.contact?.email || '',
  open: r?.operatingHours?.open || '11:00',
  close: r?.operatingHours?.close || '23:00'
});

// Owner: create or edit the restaurant profile, and upload logo/photos
const OwnerProfile = () => {
  const { restaurant, reload } = useOutletContext();
  const [form, setForm] = useState(toForm(restaurant));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [logo, setLogo] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [uploading, setUploading] = useState(false);

  // When the restaurant reloads, refresh the form values
  useEffect(() => {
    setForm(toForm(restaurant));
  }, [restaurant]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');

    // Build the nested object the backend expects
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      cuisine: form.cuisine.split(',').map((c) => c.trim()).filter(Boolean),
      priceRange: form.priceRange,
      currency: form.currency,
      address: { street: form.street, city: form.city, state: form.state },
      contact: { phone: form.phone, email: form.email },
      operatingHours: { open: form.open, close: form.close }
    };

    try {
      if (restaurant) {
        await api.put(`/restaurants/${restaurant._id}`, payload);
        setMessage('Profile updated');
      } else {
        await api.post('/restaurants', payload);
        setMessage('Restaurant created and sent for admin approval');
      }
      reload();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!logo && photos.length === 0) {
      setError('Choose a logo or at least one photo');
      return;
    }
    setUploading(true);
    setError('');
    try {
      const data = new FormData();
      if (logo) data.append('logo', logo);
      // e.target.files is a FileList, so convert it to an array with spread/for...of
      for (const photo of photos) data.append('images', photo);
      await api.post(`/restaurants/${restaurant._id}/media`, data);
      setMessage('Images uploaded');
      setLogo(null);
      setPhotos([]);
      e.target.reset();
      reload();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form onSubmit={handleSave} className="card space-y-3 lg:col-span-2">
        <h2 className="text-xl font-bold">{restaurant ? 'Restaurant Profile' : 'Create Your Restaurant'}</h2>
        <Alert type="error" message={error} onClose={() => setError('')} />
        <Alert type="success" message={message} onClose={() => setMessage('')} />

        <div>
          <label className="label" htmlFor="name">Restaurant name</label>
          <input id="name" name="name" value={form.name} onChange={handleChange} className="input" required />
        </div>
        <div>
          <label className="label" htmlFor="description">Description</label>
          <textarea id="description" name="description" rows="3" value={form.description} onChange={handleChange} className="input" required />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="cuisine">Cuisines (comma separated)</label>
            <input id="cuisine" name="cuisine" value={form.cuisine} onChange={handleChange} className="input" placeholder="Italian, Pizza" required />
          </div>
          <div>
            <label className="label" htmlFor="priceRange">Price range</label>
            <select id="priceRange" name="priceRange" value={form.priceRange} onChange={handleChange} className="input">
              <option value="$">$ (Cheap)</option>
              <option value="$$">$$ (Moderate)</option>
              <option value="$$$">$$$ (Upscale)</option>
              <option value="$$$$">$$$$ (Fine dining)</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="currency">Menu currency</label>
            <select id="currency" name="currency" value={form.currency} onChange={handleChange} className="input">
              <option value="INR">₹ Indian Rupee</option>
              <option value="USD">$ US Dollar</option>
            </select>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <input name="street" value={form.street} onChange={handleChange} className="input" placeholder="Street" />
          <input name="city" value={form.city} onChange={handleChange} className="input" placeholder="City *" required />
          <input name="state" value={form.state} onChange={handleChange} className="input" placeholder="State" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <input name="phone" value={form.phone} onChange={handleChange} className="input" placeholder="Phone *" required />
          <input name="email" type="email" value={form.email} onChange={handleChange} className="input" placeholder="Contact email" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="open">Opens at</label>
            <input id="open" name="open" type="time" value={form.open} onChange={handleChange} className="input" required />
          </div>
          <div>
            <label className="label" htmlFor="close">Closes at</label>
            <input id="close" name="close" type="time" value={form.close} onChange={handleChange} className="input" required />
          </div>
        </div>
        <button type="submit" disabled={saving} className="btn btn-primary">
          {saving ? 'Saving...' : restaurant ? 'Save Changes' : 'Create Restaurant'}
        </button>
      </form>

      {/* Image upload only makes sense once the restaurant exists */}
      {restaurant && (
        <form onSubmit={handleUpload} className="card h-fit space-y-3">
          <h3 className="font-bold">Logo & Photos</h3>
          {restaurant.logoUrl && <img src={imageUrl(restaurant.logoUrl)} alt="logo" className="h-20 w-20 rounded-lg object-cover" />}
          <div>
            <label className="label" htmlFor="logo">Logo</label>
            <input id="logo" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setLogo(e.target.files[0])} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="photos">Photos (up to 6)</label>
            <input id="photos" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => setPhotos([...e.target.files])} className="input" />
          </div>
          <button type="submit" disabled={uploading} className="btn btn-primary w-full">{uploading ? 'Uploading...' : 'Upload'}</button>
          {restaurant.images?.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {restaurant.images.map((img) => (
                <img key={img} src={imageUrl(img)} alt="restaurant" className="h-16 w-full rounded object-cover" />
              ))}
            </div>
          )}
        </form>
      )}
    </div>
  );
};

export default OwnerProfile;
