import { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Loader2,
  Trash2,
  Edit,
  ArrowUp,
  ArrowDown,
  Upload,
  X,
  AlertCircle,
  Globe,
} from 'lucide-react';
import {
  fetchAdminCuisines,
  createCuisine,
  updateCuisine,
  reorderCuisines,
  toggleCuisinePublish,
  deleteCuisine,
} from '../../utils/api';

const ICON_OPTIONS = ['UtensilsCrossed', 'Pizza', 'Utensils', 'Wheat', 'Sparkles', 'Leaf', 'Award'];
const ACCENT_OPTIONS = [
  { value: 'fatcook-yellow', label: 'Yellow' },
  { value: 'fatcook-magenta', label: 'Magenta' },
  { value: 'warm-amber', label: 'Warm Amber' },
  { value: 'deep-olive', label: 'Deep Olive' },
];

const EMPTY_FORM = {
  name: '',
  description: '',
  imageUrl: '',
  icon: 'UtensilsCrossed',
  accentColor: 'fatcook-yellow',
  popularDishes: '',
  menuCategory: '',
  isPublished: true,
};

export default function CuisinesManager({ onToast }) {
  const [cuisines, setCuisines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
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
    fetchAdminCuisines()
      .then((res) => {
        if (!active) return;
        setCuisines(Array.isArray(res?.data) ? res.data : []);
        setError('');
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'Failed to load cuisines');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setImageFile(null);
    setImagePreview('');
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    setForm({
      name: c.name || '',
      description: c.description || '',
      imageUrl: c.imageUrl || '',
      icon: c.icon || 'UtensilsCrossed',
      accentColor: c.accentColor || 'fatcook-yellow',
      popularDishes: Array.isArray(c.popularDishes) ? c.popularDishes.join(', ') : '',
      menuCategory: c.menuCategory || '',
      isPublished: c.isPublished !== false,
    });
    setImageFile(null);
    setImagePreview(c.imageUrl || '');
    setFormError('');
    setModalOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.name.trim() || !form.description.trim()) {
      return setFormError('Name and description are required.');
    }
    if (!imageFile && !form.imageUrl.trim()) {
      return setFormError('Please upload an image or provide an image URL.');
    }

    const fd = new FormData();
    fd.append('name', form.name.trim());
    fd.append('description', form.description.trim());
    fd.append('icon', form.icon);
    fd.append('accentColor', form.accentColor);
    fd.append('popularDishes', form.popularDishes);
    fd.append('menuCategory', form.menuCategory.trim());
    fd.append('isPublished', String(form.isPublished));
    if (imageFile) fd.append('image', imageFile);
    else fd.append('imageUrl', form.imageUrl.trim());

    setSaving(true);
    try {
      if (editing) {
        const res = await updateCuisine(editing._id, fd);
        setCuisines((prev) => prev.map((c) => (c._id === editing._id ? res.data : c)));
        notify(`Updated "${res.data.name}"`);
      } else {
        const res = await createCuisine(fd);
        setCuisines((prev) => [...prev, res.data]);
        notify(`Created "${res.data.name}"`);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err?.message || 'Failed to save cuisine');
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= cuisines.length) return;
    const copy = [...cuisines];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setCuisines(copy);
    try {
      const res = await reorderCuisines(copy.map((c) => c._id));
      if (Array.isArray(res?.data)) setCuisines(res.data);
      notify('Cuisine order saved', 'info');
    } catch (err) {
      setCuisines(cuisines);
      notify(err?.message || 'Failed to reorder', 'error');
    }
  };

  const handleToggle = async (c) => {
    try {
      const res = await toggleCuisinePublish(c._id);
      setCuisines((prev) => prev.map((item) => (item._id === c._id ? res.data : item)));
      notify(res.message || 'Status updated', 'info');
    } catch (err) {
      notify(err?.message || 'Failed to update status', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteCuisine(deleteTarget._id);
      setCuisines((prev) => prev.filter((c) => c._id !== deleteTarget._id));
      setDeleteTarget(null);
      notify('Cuisine deleted', 'info');
    } catch (err) {
      notify(err?.message || 'Failed to delete cuisine', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-card border border-white/10 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-caption uppercase tracking-wider text-logo-white/50">Our Cuisines</p>
          <h2 className="text-heading-lg font-bold text-logo-white mt-0.5">
            {cuisines.filter((c) => c.isPublished).length} Live • {cuisines.length} Total
          </h2>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 h-11 px-5 bg-fatcook-yellow text-midnight-black font-semibold text-body-sm hover:bg-logo-white transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Cuisine
        </button>
      </div>

      {loading && (
        <div className="bg-card border border-white/10 rounded-lg py-16 flex flex-col items-center">
          <Loader2 className="w-8 h-8 text-fatcook-yellow animate-spin mb-3" />
          <p className="text-body-sm text-logo-white/60">Loading cuisines...</p>
        </div>
      )}

      {!loading && error && (
        <div className="bg-card border border-red-500/30 rounded-lg py-12 px-6 text-center">
          <AlertCircle className="w-9 h-9 text-fatcook-magenta mx-auto mb-3" />
          <p className="text-body-sm text-logo-white/80 mb-4">{error}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setReloadKey((k) => k + 1);
            }}
            className="px-5 py-2 bg-fatcook-yellow text-midnight-black font-semibold text-body-sm cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && cuisines.length === 0 && (
        <div className="bg-card border border-white/10 rounded-lg py-14 px-6 text-center">
          <Globe className="w-10 h-10 text-logo-white/30 mx-auto mb-3" />
          <p className="text-body-md text-logo-white/70">No cuisines configured yet.</p>
        </div>
      )}

      {!loading && !error && cuisines.length > 0 && (
        <div className="space-y-3">
          {cuisines.map((cuisine, idx) => (
            <div
              key={cuisine._id}
              className="bg-card border border-white/10 rounded-lg p-4 flex flex-col lg:flex-row lg:items-center gap-4"
            >
              <div className="w-full lg:w-28 aspect-[4/3] shrink-0 overflow-hidden bg-midnight-black border border-white/10">
                <img src={cuisine.imageUrl} alt={cuisine.name} className="w-full h-full object-cover" />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="text-heading-md font-bold text-logo-white">{cuisine.name}</h3>
                <p className="text-body-sm text-logo-white/65 line-clamp-2 mt-1 mb-2">{cuisine.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {(cuisine.popularDishes || []).map((d) => (
                    <span key={d} className="px-2 py-0.5 bg-white/5 border border-white/10 text-[0.6875rem] text-logo-white/70">
                      {d}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggle(cuisine)}
                  className={`px-3 py-1.5 text-caption font-semibold border cursor-pointer ${
                    cuisine.isPublished
                      ? 'bg-green-500/15 text-green-400 border-green-500/30'
                      : 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30'
                  }`}
                >
                  {cuisine.isPublished ? 'Live' : 'Draft'}
                </button>
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMove(idx, -1)}
                  className="p-2 bg-white/5 border border-white/10 text-logo-white/75 hover:text-fatcook-yellow disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={idx === cuisines.length - 1}
                  onClick={() => handleMove(idx, 1)}
                  className="p-2 bg-white/5 border border-white/10 text-logo-white/75 hover:text-fatcook-yellow disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(cuisine)}
                  className="p-2 bg-white/5 border border-white/10 text-logo-white/80 hover:text-fatcook-yellow cursor-pointer"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(cuisine)}
                  className="p-2 bg-white/5 border border-white/10 text-logo-white/80 hover:text-fatcook-magenta cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto" onClick={() => !saving && setModalOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl bg-midnight-black border border-white/15 rounded-lg overflow-hidden my-8">
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-heading-md font-bold text-logo-white">
                {editing ? 'Edit Cuisine' : 'Add Cuisine'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-logo-white/60 hover:text-logo-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {formError && <div className="p-3 bg-fatcook-magenta/10 border border-fatcook-magenta/40 text-fatcook-magenta text-body-sm">{formError}</div>}
              <div className="grid sm:grid-cols-[160px_1fr] gap-4 items-start">
                <div className="aspect-[3/4] w-full bg-card border border-white/10 overflow-hidden flex items-center justify-center">
                  {imagePreview ? <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" /> : <Upload className="w-6 h-6 text-logo-white/30" />}
                </div>
                <div className="space-y-3">
                  <input type="file" accept="image/*" onChange={handleFileChange} className="block w-full text-body-sm text-logo-white/75 file:mr-3 file:py-2 file:px-3.5 file:border-0 file:bg-white/10 file:text-logo-white file:text-caption file:font-semibold" />
                  <input type="url" value={form.imageUrl} onChange={(e) => { setForm((p) => ({ ...p, imageUrl: e.target.value })); if (!imageFile) setImagePreview(e.target.value.trim()); }} placeholder="Or paste image URL (https://...)" className="input-field !py-2 !text-body-sm" />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <input type="text" required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="Cuisine Name (e.g. Italian)" className="input-field !py-2.5 !text-body-sm" />
                <input type="text" value={form.menuCategory} onChange={(e) => setForm((p) => ({ ...p, menuCategory: e.target.value }))} placeholder="Menu Tab ID (e.g. italian)" className="input-field !py-2.5 !text-body-sm" />
              </div>
              <textarea rows={3} required value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} placeholder="Short cuisine description" className="input-field !py-2.5 !text-body-sm resize-none" />
              <input type="text" value={form.popularDishes} onChange={(e) => setForm((p) => ({ ...p, popularDishes: e.target.value }))} placeholder="Popular dishes (comma-separated)" className="input-field !py-2.5 !text-body-sm" />
              <div className="grid sm:grid-cols-2 gap-4">
                <select value={form.icon} onChange={(e) => setForm((p) => ({ ...p, icon: e.target.value }))} className="input-field !py-2.5 !text-body-sm">
                  {ICON_OPTIONS.map((ic) => <option key={ic} value={ic} className="bg-midnight-black">{ic}</option>)}
                </select>
                <select value={form.accentColor} onChange={(e) => setForm((p) => ({ ...p, accentColor: e.target.value }))} className="input-field !py-2.5 !text-body-sm">
                  {ACCENT_OPTIONS.map((a) => <option key={a.value} value={a.value} className="bg-midnight-black">{a.label}</option>)}
                </select>
              </div>
              <label className="flex items-center gap-2 text-caption text-logo-white/85 cursor-pointer">
                <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm((p) => ({ ...p, isPublished: e.target.checked }))} className="accent-fatcook-yellow" />
                Published (Live)
              </label>
              <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 border border-white/20 text-logo-white text-body-sm font-semibold cursor-pointer">Cancel</button>
                <button type="submit" disabled={saving} className="inline-flex items-center gap-2 px-5 py-2 bg-fatcook-yellow text-midnight-black text-body-sm font-semibold cursor-pointer">
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editing ? 'Save Changes' : 'Create Cuisine'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => !deleting && setDeleteTarget(null)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md bg-midnight-black border border-white/15 rounded-lg p-6">
            <h3 className="text-heading-md font-bold text-logo-white mb-2">Delete Cuisine?</h3>
            <p className="text-body-sm text-logo-white/70 mb-6">Remove &quot;{deleteTarget.name}&quot; permanently?</p>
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
