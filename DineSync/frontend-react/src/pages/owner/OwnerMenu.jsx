import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import api, { getErrorMessage } from '../../api/axios';
import Loader from '../../components/Loader';
import Alert from '../../components/Alert';
import Modal from '../../components/Modal';
import { DIETARY_TYPES, DISH_PHOTO, formatPrice, imageUrl, MENU_CATEGORIES } from '../../utils/helpers';

const EMPTY_FORM = {
  name: '',
  description: '',
  category: 'Main Course',
  price: '',
  dietaryType: 'Veg',
  isChefSpecial: false
};

// Owner: add, edit, delete menu items (with image upload through Multer)
const OwnerMenu = () => {
  const { restaurant, reload } = useOutletContext();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadMenu = async () => {
    try {
      const res = await api.get(`/menu/restaurant/${restaurant._id}`);
      setItems(res.data.data.menuItems);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMenu();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setImageFile(null);
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setForm({
      name: item.name,
      description: item.description,
      category: item.category,
      price: item.price,
      dietaryType: item.dietaryType,
      isChefSpecial: item.isChefSpecial
    });
    setImageFile(null);
    setShowForm(true);
  };

  // Checkboxes use "checked", other inputs use "value"
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      // FormData is needed to send a file (multipart/form-data) to Multer
      const data = new FormData();
      Object.entries(form).forEach(([key, value]) => data.append(key, value));
      if (imageFile) data.append('image', imageFile);

      if (editingId) {
        await api.put(`/menu/${editingId}`, data);
        setMessage('Menu item updated');
      } else {
        await api.post(`/menu/restaurant/${restaurant._id}`, data);
        setMessage('Menu item added');
      }
      setShowForm(false);
      loadMenu();
      reload();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this dish?')) return;
    try {
      await api.delete(`/menu/${id}`);
      setMessage('Menu item deleted');
      loadMenu();
      reload();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const toggleAvailability = async (id) => {
    try {
      await api.patch(`/menu/${id}/toggle-availability`);
      loadMenu();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <Loader />;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold">Menu Items ({items.length})</h2>
        <button onClick={openAdd} className="btn btn-primary">+ Add Dish</button>
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />
      <Alert type="success" message={message} onClose={() => setMessage('')} />

      {items.length === 0 ? (
        <p className="card text-center text-slate-500">No dishes yet. Add your first one!</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <div key={item._id} className="card flex gap-4">
              <img src={imageUrl(item.imageUrl, DISH_PHOTO)} alt={item.name} className="h-20 w-20 rounded-lg object-cover" />
              <div className="flex-1">
                <div className="flex justify-between gap-2">
                  <h3 className="font-semibold">{item.name}</h3>
                  <span className="font-bold text-orange-600">{formatPrice(item.price, restaurant?.currency)}</span>
                </div>
                <p className="text-xs text-slate-500">{item.category} · {item.dietaryType}{item.isChefSpecial && ' · ⭐ Special'}</p>
                <label className="mt-2 flex items-center gap-2 text-xs">
                  <input type="checkbox" checked={item.isAvailable} onChange={() => toggleAvailability(item._id)} />
                  {item.isAvailable ? 'Available' : 'Sold out'}
                </label>
                <div className="mt-2 flex gap-2">
                  <button onClick={() => openEdit(item)} className="btn btn-outline">Edit</button>
                  <button onClick={() => handleDelete(item._id)} className="btn btn-outline text-red-600">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <Modal title={editingId ? 'Edit Dish' : 'Add Dish'} onClose={() => setShowForm(false)}>
          <form onSubmit={handleSave} className="space-y-3">
            <div>
              <label className="label" htmlFor="name">Name</label>
              <input id="name" name="name" value={form.name} onChange={handleChange} className="input" required />
            </div>
            <div>
              <label className="label" htmlFor="description">Description</label>
              <textarea id="description" name="description" rows="2" value={form.description} onChange={handleChange} className="input" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label" htmlFor="category">Category</label>
                <select id="category" name="category" value={form.category} onChange={handleChange} className="input">
                  {MENU_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="price">Price ($)</label>
                <input id="price" name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange} className="input" required />
              </div>
              <div>
                <label className="label" htmlFor="dietaryType">Dietary type</label>
                <select id="dietaryType" name="dietaryType" value={form.dietaryType} onChange={handleChange} className="input">
                  {DIETARY_TYPES.map((d) => <option key={d}>{d}</option>)}
                </select>
              </div>
              <label className="mt-6 flex items-center gap-2 text-sm">
                <input type="checkbox" name="isChefSpecial" checked={form.isChefSpecial} onChange={handleChange} />
                Chef special
              </label>
            </div>
            <div>
              <label className="label" htmlFor="image">Photo (JPG/PNG/WebP, max 5MB)</label>
              <input id="image" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setImageFile(e.target.files[0])} className="input" />
            </div>
            <div className="flex gap-2 pt-2">
              <button type="submit" disabled={saving} className="btn btn-primary">{saving ? 'Saving...' : 'Save'}</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn btn-outline">Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default OwnerMenu;
