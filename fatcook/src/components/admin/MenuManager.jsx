import { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Search,
  Loader2,
  Trash2,
  Edit,
  ArrowUp,
  ArrowDown,
  X,
  AlertCircle,
  UtensilsCrossed,
} from 'lucide-react';
import {
  fetchAdminDishes,
  createMenuDish,
  updateMenuDish,
  reorderMenuDishes,
  toggleMenuDishAvailability,
  deleteMenuDish,
} from '../../utils/api';

const CATEGORIES = [
  { id: 'all', label: 'All Categories' },
  { id: 'starters', label: 'Starters & Soups' },
  { id: 'north-indian', label: 'North Indian' },
  { id: 'italian', label: 'Italian' },
  { id: 'mexican', label: 'Mexican' },
  { id: 'oriental', label: 'Oriental' },
  { id: 'desserts', label: 'Desserts' },
];

const MENU_TAGS = ['bestseller', 'chefspecial', 'newarrival', 'seasonal', 'popular', 'vegetarian', 'jain', 'spicy'];

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  discountedPrice: '',
  category: 'north-indian',
  preparationTime: '15-20 minutes',
  tags: [],
  imageUrl: '',
  isVegetarian: true,
  isJain: false,
  isAvailable: true,
};

export default function MenuManager({ onToast }) {
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [reloadKey, setReloadKey] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const notify = useCallback(
    (msg, type = 'success') => {
      if (typeof onToast === 'function') onToast(msg, type);
    },
    [onToast]
  );

  useEffect(() => {
    let active = true;
    fetchAdminDishes()
      .then((res) => {
        if (!active) return;
        setDishes(Array.isArray(res?.data) ? res.data : []);
        setError('');
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'Failed to load menu dishes');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const filtered = dishes.filter((d) => {
    if (categoryFilter !== 'all' && d.category !== categoryFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (d.name || '').toLowerCase().includes(q) ||
      (d.description || '').toLowerCase().includes(q)
    );
  });

  const canReorder = !search.trim() && categoryFilter === 'all' && dishes.length > 1;

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setImageFile(null);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (d) => {
    setEditing(d);
    setForm({
      name: d.name || '',
      description: d.description || '',
      price: d.price !== undefined ? String(d.price) : '',
      discountedPrice: d.discountedPrice ? String(d.discountedPrice) : '',
      category: d.category || 'north-indian',
      preparationTime: d.preparationTime || '15-20 minutes',
      tags: Array.isArray(d.tags) ? d.tags : [],
      imageUrl: d.imageUrl || '',
      isVegetarian: d.isVegetarian !== false,
      isJain: Boolean(d.isJain),
      isAvailable: d.isAvailable !== false,
    });
    setImageFile(null);
    setFormError('');
    setModalOpen(true);
  };

  const toggleTag = (tag) => {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag) ? prev.tags.filter((t) => t !== tag) : [...prev.tags, tag],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.name.trim() || !form.description.trim() || form.price === '') {
      return setFormError('Name, description, and price are required.');
    }

    const fd = new FormData();
    fd.append('name', form.name.trim());
    fd.append('description', form.description.trim());
    fd.append('price', form.price);
    fd.append('discountedPrice', form.discountedPrice);
    fd.append('category', form.category);
    fd.append('preparationTime', form.preparationTime.trim());
    fd.append('tags', JSON.stringify(form.tags));
    fd.append('isVegetarian', String(form.isVegetarian));
    fd.append('isJain', String(form.isJain));
    fd.append('isAvailable', String(form.isAvailable));
    if (imageFile) fd.append('image', imageFile);
    else if (form.imageUrl.trim()) fd.append('imageUrl', form.imageUrl.trim());

    setSaving(true);
    try {
      if (editing) {
        const res = await updateMenuDish(editing._id, fd);
        setDishes((prev) => prev.map((d) => (d._id === editing._id ? res.data : d)));
        notify(`Updated "${res.data.name}"`);
      } else {
        const res = await createMenuDish(fd);
        setDishes((prev) => [...prev, res.data]);
        notify(`Added "${res.data.name}"`);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err?.message || 'Failed to save dish');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (dish) => {
    try {
      const res = await toggleMenuDishAvailability(dish._id);
      setDishes((prev) => prev.map((d) => (d._id === dish._id ? res.data : d)));
      notify(res.message || 'Availability updated', 'info');
    } catch (err) {
      notify(err?.message || 'Failed to toggle availability', 'error');
    }
  };

  const handleMove = async (idx, dir) => {
    if (!canReorder) return;
    const target = idx + dir;
    if (target < 0 || target >= dishes.length) return;
    const copy = [...dishes];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setDishes(copy);
    try {
      const res = await reorderMenuDishes(copy.map((d) => d._id));
      if (Array.isArray(res?.data)) setDishes(res.data);
      notify('Menu order saved', 'info');
    } catch (err) {
      setDishes(dishes);
      notify(err?.message || 'Failed to reorder', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteMenuDish(deleteTarget._id);
      setDishes((prev) => prev.filter((d) => d._id !== deleteTarget._id));
      setDeleteTarget(null);
      notify('Dish deleted', 'info');
    } catch (err) {
      notify(err?.message || 'Failed to delete dish', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-card border border-white/10 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-caption uppercase tracking-wider text-logo-white/50">Our Menu</p>
          <h2 className="text-heading-lg font-bold text-logo-white mt-0.5">
            {dishes.filter((d) => d.isAvailable !== false).length} Available • {dishes.length} Total Dishes
          </h2>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 h-11 px-5 bg-fatcook-yellow text-midnight-black font-semibold text-body-sm hover:bg-logo-white transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Menu Dish
        </button>
      </div>

      {/* Search & Category Filter */}
      <div className="bg-card border border-white/10 rounded-lg p-4 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-logo-white/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search dishes..."
            className="input-field !pl-10 !py-2.5 !text-body-sm"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="input-field md:w-56 !py-2.5 !text-body-sm"
        >
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id} className="bg-midnight-black">
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {loading && (
        <div className="bg-card border border-white/10 rounded-lg py-16 flex flex-col items-center">
          <Loader2 className="w-8 h-8 text-fatcook-yellow animate-spin mb-3" />
          <p className="text-body-sm text-logo-white/60">Loading menu dishes...</p>
        </div>
      )}

      {!loading && error && (
        <div className="bg-card border border-red-500/30 rounded-lg py-12 px-6 text-center">
          <AlertCircle className="w-9 h-9 text-fatcook-magenta mx-auto mb-3" />
          <p className="text-body-sm text-logo-white/80 mb-4">{error}</p>
          <button
            type="button"
            onClick={() => { setLoading(true); setReloadKey((k) => k + 1); }}
            className="px-5 py-2 bg-fatcook-yellow text-midnight-black font-semibold text-body-sm cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="bg-card border border-white/10 rounded-lg py-14 px-6 text-center">
          <UtensilsCrossed className="w-10 h-10 text-logo-white/30 mx-auto mb-3" />
          <p className="text-body-md text-logo-white/70">No dishes match your filter.</p>
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="space-y-3">
          {filtered.map((dish, idx) => (
            <div key={dish._id} className="bg-card border border-white/10 rounded-lg p-4 flex flex-col lg:flex-row lg:items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2.5 mb-1">
                  <h3 className="text-heading-md font-bold text-logo-white">{dish.name}</h3>
                  <span className="text-body-sm font-bold text-fatcook-yellow">
                    ₹{dish.discountedPrice || dish.price}
                  </span>
                  {dish.discountedPrice && dish.discountedPrice < dish.price && (
                    <span className="text-caption text-logo-white/40 line-through">₹{dish.price}</span>
                  )}
                  <span className="px-2 py-0.5 bg-white/5 border border-white/10 text-[0.6875rem] text-logo-white/70">
                    {dish.category}
                  </span>
                </div>
                <p className="text-body-sm text-logo-white/65 line-clamp-2 mb-2">{dish.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {dish.isVegetarian && <span className="px-2 py-0.5 bg-fatcook-yellow text-midnight-black text-[0.6875rem] font-semibold">Veg</span>}
                  {dish.isJain && <span className="px-2 py-0.5 bg-fatcook-magenta text-logo-white text-[0.6875rem] font-semibold">Jain</span>}
                  {(dish.tags || []).map((t) => (
                    <span key={t} className="px-2 py-0.5 bg-white/5 text-[0.6875rem] text-logo-white/60 uppercase">{t}</span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggle(dish)}
                  className={`px-3 py-1.5 text-caption font-semibold border cursor-pointer ${
                    dish.isAvailable !== false
                      ? 'bg-green-500/15 text-green-400 border-green-500/30'
                      : 'bg-red-500/15 text-red-300 border-red-500/30'
                  }`}
                >
                  {dish.isAvailable !== false ? 'Available' : 'Unavailable'}
                </button>
                {canReorder && (
                  <>
                    <button type="button" disabled={idx === 0} onClick={() => handleMove(idx, -1)} className="p-2 bg-white/5 border border-white/10 text-logo-white/75 hover:text-fatcook-yellow disabled:opacity-30 cursor-pointer"><ArrowUp className="w-4 h-4" /></button>
                    <button type="button" disabled={idx === dishes.length - 1} onClick={() => handleMove(idx, 1)} className="p-2 bg-white/5 border border-white/10 text-logo-white/75 hover:text-fatcook-yellow disabled:opacity-30 cursor-pointer"><ArrowDown className="w-4 h-4" /></button>
                  </>
                )}
                <button type="button" onClick={() => openEdit(dish)} className="p-2 bg-white/5 border border-white/10 text-logo-white/80 hover:text-fatcook-yellow cursor-pointer"><Edit className="w-4 h-4" /></button>
                <button type="button" onClick={() => setDeleteTarget(dish)} className="p-2 bg-white/5 border border-white/10 text-logo-white/80 hover:text-fatcook-magenta cursor-pointer"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto" onClick={() => !saving && setModalOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl bg-midnight-black border border-white/15 rounded-lg overflow-hidden my-8">
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-heading-md font-bold text-logo-white">{editing ? 'Edit Menu Dish' : 'Add Menu Dish'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-logo-white/60 hover:text-logo-white cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {formError && <div className="p-3 bg-fatcook-magenta/10 border border-fatcook-magenta/40 text-fatcook-magenta text-body-sm">{formError}</div>}
              <div className="grid sm:grid-cols-2 gap-4">
                <input type="text" required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="Dish Name *" className="input-field !py-2.5 !text-body-sm" />
                <select value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} className="input-field !py-2.5 !text-body-sm">
                  {CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                    <option key={c.id} value={c.id} className="bg-midnight-black">{c.label}</option>
                  ))}
                </select>
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                <input type="number" required min="0" value={form.price} onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))} placeholder="Price (₹) *" className="input-field !py-2.5 !text-body-sm" />
                <input type="number" min="0" value={form.discountedPrice} onChange={(e) => setForm((p) => ({ ...p, discountedPrice: e.target.value }))} placeholder="Discounted ₹ (optional)" className="input-field !py-2.5 !text-body-sm" />
                <input type="text" value={form.preparationTime} onChange={(e) => setForm((p) => ({ ...p, preparationTime: e.target.value }))} placeholder="Prep time" className="input-field !py-2.5 !text-body-sm" />
              </div>
              <textarea rows={2} required value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} placeholder="Description *" className="input-field !py-2.5 !text-body-sm resize-none" />
              <div className="grid sm:grid-cols-2 gap-4">
                <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} className="block w-full text-body-sm text-logo-white/75 file:mr-3 file:py-2 file:px-3 file:border-0 file:bg-white/10 file:text-logo-white file:text-caption" />
                <input type="url" value={form.imageUrl} onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))} placeholder="Or Image URL (optional)" className="input-field !py-2 !text-body-sm" />
              </div>
              <div>
                <p className="text-caption text-logo-white/60 mb-2">Tags</p>
                <div className="flex flex-wrap gap-2">
                  {MENU_TAGS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => toggleTag(t)}
                      className={`px-2.5 py-1 text-caption font-medium border cursor-pointer ${
                        form.tags.includes(t)
                          ? 'bg-fatcook-yellow text-midnight-black border-fatcook-yellow'
                          : 'bg-white/5 text-logo-white/70 border-white/10'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap gap-4 pt-1">
                <label className="flex items-center gap-2 text-caption text-logo-white/85 cursor-pointer"><input type="checkbox" checked={form.isVegetarian} onChange={(e) => setForm((p) => ({ ...p, isVegetarian: e.target.checked }))} className="accent-fatcook-yellow" /> Vegetarian</label>
                <label className="flex items-center gap-2 text-caption text-logo-white/85 cursor-pointer"><input type="checkbox" checked={form.isJain} onChange={(e) => setForm((p) => ({ ...p, isJain: e.target.checked }))} className="accent-fatcook-yellow" /> Jain Friendly</label>
                <label className="flex items-center gap-2 text-caption text-logo-white/85 cursor-pointer"><input type="checkbox" checked={form.isAvailable} onChange={(e) => setForm((p) => ({ ...p, isAvailable: e.target.checked }))} className="accent-fatcook-yellow" /> Available</label>
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 border border-white/20 text-logo-white text-body-sm font-semibold cursor-pointer">Cancel</button>
                <button type="submit" disabled={saving} className="inline-flex items-center gap-2 px-5 py-2 bg-fatcook-yellow text-midnight-black text-body-sm font-semibold cursor-pointer">
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editing ? 'Save Changes' : 'Add Dish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => !deleting && setDeleteTarget(null)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md bg-midnight-black border border-white/15 rounded-lg p-6">
            <h3 className="text-heading-md font-bold text-logo-white mb-2">Delete Dish?</h3>
            <p className="text-body-sm text-logo-white/70 mb-6">Remove &quot;{deleteTarget.name}&quot; from the menu?</p>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setDeleteTarget(null)} className="px-4 py-2 border border-white/20 text-logo-white text-body-sm font-semibold cursor-pointer">Cancel</button>
              <button type="button" disabled={deleting} onClick={handleDelete} className="inline-flex items-center gap-2 px-5 py-2 bg-fatcook-magenta text-logo-white text-body-sm font-semibold cursor-pointer">
                {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
