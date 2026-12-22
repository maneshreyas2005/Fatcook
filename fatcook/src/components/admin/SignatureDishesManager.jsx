import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Search,
  Loader2,
  Trash2,
  Edit,
  ArrowUp,
  ArrowDown,
  Star,
  Upload,
  X,
  AlertCircle,
  UtensilsCrossed,
} from 'lucide-react';
import {
  fetchAdminSignatureDishes,
  createSignatureDish,
  updateSignatureDish,
  reorderSignatureDishes,
  toggleDishPublish,
  toggleDishAvailability,
  deleteSignatureDish,
} from '../../utils/api';

const ASPECT_OPTIONS = [
  { value: 'aspect-[4/5]', label: 'Portrait (4:5)' },
  { value: 'aspect-[4/3]', label: 'Landscape (4:3)' },
  { value: 'aspect-square', label: 'Square (1:1)' },
  { value: 'aspect-[3/4]', label: 'Tall (3:4)' },
];

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'published', label: 'Published' },
  { id: 'draft', label: 'Draft' },
  { id: 'unavailable', label: 'Unavailable' },
];

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  tags: '',
  aspectClass: 'aspect-[4/3]',
  imageUrl: '',
  isVegetarian: true,
  isJain: false,
  isFavourite: false,
  isAvailable: true,
  isPublished: true,
};

export default function SignatureDishesManager({ onToast }) {
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [reloadKey, setReloadKey] = useState(0);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDish, setEditingDish] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // Delete confirm modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const notify = useCallback(
    (msg, type = 'success') => {
      if (typeof onToast === 'function') onToast(msg, type);
    },
    [onToast]
  );

  const triggerReload = useCallback(() => {
    setLoading(true);
    setError('');
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    fetchAdminSignatureDishes({ limit: 100 })
      .then((res) => {
        if (!active) return;
        setDishes(Array.isArray(res?.data) ? res.data : []);
        setError('');
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'Failed to load signature dishes');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const filteredDishes = dishes.filter((dish) => {
    if (activeFilter === 'published' && !dish.isPublished) return false;
    if (activeFilter === 'draft' && dish.isPublished) return false;
    if (activeFilter === 'unavailable' && dish.isAvailable !== false) return false;

    const q = search.trim().toLowerCase();
    if (!q) return true;
    const inName = (dish.name || '').toLowerCase().includes(q);
    const inDesc = (dish.description || '').toLowerCase().includes(q);
    const inTags = Array.isArray(dish.tags) && dish.tags.some((t) => t.toLowerCase().includes(q));
    return inName || inDesc || inTags;
  });

  const canReorder = !search.trim() && activeFilter === 'all' && dishes.length > 1;
  const publishedCount = dishes.filter((d) => d.isPublished).length;

  const openCreateModal = () => {
    setEditingDish(null);
    setForm(EMPTY_FORM);
    setImageFile(null);
    setImagePreview('');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (dish) => {
    setEditingDish(dish);
    setForm({
      name: dish.name || '',
      description: dish.description || '',
      price: dish.price !== null && dish.price !== undefined ? String(dish.price) : '',
      tags: Array.isArray(dish.tags) ? dish.tags.join(', ') : '',
      aspectClass: dish.aspectClass || 'aspect-[4/3]',
      imageUrl: dish.imageUrl || '',
      isVegetarian: dish.isVegetarian !== false,
      isJain: Boolean(dish.isJain),
      isFavourite: Boolean(dish.isFavourite),
      isAvailable: dish.isAvailable !== false,
      isPublished: dish.isPublished !== false,
    });
    setImageFile(null);
    setImagePreview(dish.imageUrl || '');
    setFormError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingDish(null);
    setImageFile(null);
    setFormError('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setFormError('Image must be 5MB or smaller.');
      return;
    }
    setFormError('');
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleUrlChange = (value) => {
    setForm((prev) => ({ ...prev, imageUrl: value }));
    if (!imageFile) setImagePreview(value.trim());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const name = form.name.trim();
    const description = form.description.trim();
    if (!name) return setFormError('Dish name is required.');
    if (!description) return setFormError('Description is required.');
    if (!imageFile && !form.imageUrl.trim()) {
      return setFormError('Please upload an image or provide an image URL.');
    }

    const fd = new FormData();
    fd.append('name', name);
    fd.append('description', description);
    fd.append('price', form.price.trim());
    fd.append('tags', form.tags);
    fd.append('aspectClass', form.aspectClass);
    fd.append('isVegetarian', String(form.isVegetarian));
    fd.append('isJain', String(form.isJain));
    fd.append('isFavourite', String(form.isFavourite));
    fd.append('isAvailable', String(form.isAvailable));
    fd.append('isPublished', String(form.isPublished));

    if (imageFile) {
      fd.append('image', imageFile);
    } else {
      fd.append('imageUrl', form.imageUrl.trim());
    }

    setSaving(true);
    try {
      if (editingDish) {
        const res = await updateSignatureDish(editingDish._id, fd);
        setDishes((prev) => prev.map((d) => (d._id === editingDish._id ? res.data : d)));
        notify(`Updated "${res.data.name}"`);
      } else {
        const res = await createSignatureDish(fd);
        setDishes((prev) => [...prev, res.data]);
        notify(`Created "${res.data.name}"`);
      }
      setModalOpen(false);
      setEditingDish(null);
      setImageFile(null);
    } catch (err) {
      setFormError(err?.message || 'Failed to save signature dish.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (dish) => {
    try {
      const res = await toggleDishPublish(dish._id);
      setDishes((prev) => prev.map((d) => (d._id === dish._id ? res.data : d)));
      notify(res.message || 'Publish status updated', 'info');
    } catch (err) {
      notify(err?.message || 'Failed to update publish status', 'error');
    }
  };

  const handleToggleAvailability = async (dish) => {
    try {
      const res = await toggleDishAvailability(dish._id);
      setDishes((prev) => prev.map((d) => (d._id === dish._id ? res.data : d)));
      notify(res.message || 'Availability updated', 'info');
    } catch (err) {
      notify(err?.message || 'Failed to update availability', 'error');
    }
  };

  const handleMove = async (index, direction) => {
    if (!canReorder) return;
    const target = index + direction;
    if (target < 0 || target >= dishes.length) return;

    const reordered = [...dishes];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setDishes(reordered);

    try {
      const res = await reorderSignatureDishes(reordered.map((d) => d._id));
      if (Array.isArray(res?.data)) setDishes(res.data);
      notify('Order saved', 'info');
    } catch (err) {
      setDishes(dishes);
      notify(err?.message || 'Failed to reorder dishes', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteSignatureDish(deleteTarget._id);
      setDishes((prev) => prev.filter((d) => d._id !== deleteTarget._id));
      notify(`Deleted "${deleteTarget.name}"`, 'info');
      setDeleteTarget(null);
    } catch (err) {
      notify(err?.message || 'Failed to delete dish', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-card border border-white/10 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-caption uppercase tracking-wider text-logo-white/50">Signature Dishes</p>
          <h2 className="text-heading-lg font-bold text-logo-white mt-0.5">
            {publishedCount} Live <span className="text-logo-white/30">•</span> {dishes.length} Total
          </h2>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 h-11 px-5 bg-fatcook-yellow text-midnight-black font-semibold text-body-sm hover:bg-logo-white transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Add Signature Dish
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-card border border-white/10 rounded-lg p-4 flex flex-col md:flex-row md:items-center gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-logo-white/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by dish name, description, or tag..."
            className="input-field !pl-10 !py-2.5 !text-body-sm"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setActiveFilter(f.id)}
              className={`px-3.5 py-2 text-caption font-semibold border transition-colors cursor-pointer ${
                activeFilter === f.id
                  ? 'bg-fatcook-yellow text-midnight-black border-fatcook-yellow'
                  : 'bg-white/5 text-logo-white/70 border-white/10 hover:border-fatcook-yellow/40 hover:text-logo-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="bg-card border border-white/10 rounded-lg py-16 flex flex-col items-center justify-center">
          <Loader2 className="w-8 h-8 text-fatcook-yellow animate-spin mb-3" aria-hidden="true" />
          <p className="text-body-sm text-logo-white/60">Loading signature dishes...</p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="bg-card border border-red-500/30 rounded-lg py-12 px-6 text-center">
          <AlertCircle className="w-9 h-9 text-fatcook-magenta mx-auto mb-3" aria-hidden="true" />
          <p className="text-body-sm text-logo-white/80 mb-4">{error}</p>
          <button
            type="button"
            onClick={triggerReload}
            className="px-5 py-2 bg-fatcook-yellow text-midnight-black font-semibold text-body-sm hover:bg-logo-white transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && filteredDishes.length === 0 && (
        <div className="bg-card border border-white/10 rounded-lg py-14 px-6 text-center">
          <UtensilsCrossed className="w-10 h-10 text-logo-white/30 mx-auto mb-3" aria-hidden="true" />
          <p className="text-body-md text-logo-white/70 mb-1">
            {dishes.length === 0 ? 'No signature dishes yet.' : 'No dishes match your search or filter.'}
          </p>
          {dishes.length === 0 && (
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 bg-fatcook-yellow text-midnight-black font-semibold text-body-sm hover:bg-logo-white transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Add Your First Dish
            </button>
          )}
        </div>
      )}

      {/* Dish List */}
      {!loading && !error && filteredDishes.length > 0 && (
        <div className="space-y-3">
          {!canReorder && dishes.length > 1 && (
            <p className="text-caption text-logo-white/45">
              Clear search and select &quot;All&quot; to reorder dishes.
            </p>
          )}

          {filteredDishes.map((dish, index) => (
            <motion.div
              key={dish._id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card border border-white/10 hover:border-white/20 rounded-lg p-4 flex flex-col lg:flex-row lg:items-center gap-4 transition-colors"
            >
              {/* Thumbnail */}
              <div className="w-full lg:w-32 aspect-[4/3] shrink-0 overflow-hidden bg-midnight-black border border-white/10">
                <img
                  src={dish.imageUrl}
                  alt={dish.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2.5 mb-1">
                  <h3 className="text-heading-md font-bold text-logo-white truncate">
                    {dish.name}
                  </h3>
                  {typeof dish.price === 'number' && dish.price > 0 && (
                    <span className="text-body-sm font-bold text-fatcook-yellow">
                      ₹{dish.price}
                    </span>
                  )}
                  {dish.isFavourite && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-fatcook-yellow/15 text-fatcook-yellow text-[0.7rem] font-medium">
                      <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                      Favourite
                    </span>
                  )}
                </div>

                <p className="text-body-sm text-logo-white/65 line-clamp-2 mb-2.5">
                  {dish.description}
                </p>

                <div className="flex flex-wrap items-center gap-1.5">
                  {dish.isVegetarian && (
                    <span className="px-2 py-0.5 bg-fatcook-yellow text-midnight-black text-[0.6875rem] font-semibold">
                      Vegetarian
                    </span>
                  )}
                  {dish.isJain && (
                    <span className="px-2 py-0.5 bg-fatcook-magenta text-logo-white text-[0.6875rem] font-semibold">
                      Jain Friendly
                    </span>
                  )}
                  {(dish.tags || []).map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 bg-white/5 border border-white/10 text-logo-white/70 text-[0.6875rem]"
                    >
                      {tag}
                    </span>
                  ))}
                  <span className="px-2 py-0.5 text-[0.6875rem] text-logo-white/40">
                    {dish.aspectClass || 'aspect-[4/3]'}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap lg:flex-nowrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleTogglePublish(dish)}
                  className={`px-3 py-1.5 text-caption font-semibold border transition-colors cursor-pointer ${
                    dish.isPublished
                      ? 'bg-green-500/15 text-green-400 border-green-500/30 hover:bg-green-500/25'
                      : 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30 hover:bg-yellow-500/25'
                  }`}
                >
                  {dish.isPublished ? 'Live' : 'Draft'}
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleAvailability(dish)}
                  className={`px-3 py-1.5 text-caption font-semibold border transition-colors cursor-pointer ${
                    dish.isAvailable !== false
                      ? 'bg-white/5 text-logo-white/80 border-white/15 hover:border-fatcook-yellow/40'
                      : 'bg-red-500/15 text-red-300 border-red-500/30 hover:bg-red-500/25'
                  }`}
                >
                  {dish.isAvailable !== false ? 'Available' : 'Sold Out'}
                </button>

                {canReorder && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => handleMove(index, -1)}
                      className="p-2 bg-white/5 border border-white/10 text-logo-white/75 hover:text-fatcook-yellow hover:border-fatcook-yellow/40 disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
                      aria-label={`Move ${dish.name} up`}
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={index === dishes.length - 1}
                      onClick={() => handleMove(index, 1)}
                      className="p-2 bg-white/5 border border-white/10 text-logo-white/75 hover:text-fatcook-yellow hover:border-fatcook-yellow/40 disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
                      aria-label={`Move ${dish.name} down`}
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => openEditModal(dish)}
                  className="p-2 bg-white/5 border border-white/10 text-logo-white/80 hover:text-fatcook-yellow hover:border-fatcook-yellow/40 transition-colors cursor-pointer"
                  aria-label={`Edit ${dish.name}`}
                >
                  <Edit className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setDeleteTarget(dish)}
                  className="p-2 bg-white/5 border border-white/10 text-logo-white/80 hover:text-fatcook-magenta hover:border-fatcook-magenta/40 transition-colors cursor-pointer"
                  aria-label={`Delete ${dish.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
            onClick={closeModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl bg-midnight-black border border-white/15 rounded-lg overflow-hidden my-8"
            >
              <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
                <h3 className="text-heading-md font-bold text-logo-white">
                  {editingDish ? 'Edit Signature Dish' : 'Add Signature Dish'}
                </h3>
                <button
                  type="button"
                  onClick={closeModal}
                  className="p-1.5 text-logo-white/60 hover:text-logo-white cursor-pointer"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
                {formError && (
                  <div className="p-3 bg-fatcook-magenta/10 border border-fatcook-magenta/40 text-fatcook-magenta text-body-sm">
                    {formError}
                  </div>
                )}

                {/* Image Preview & Input */}
                <div className="grid sm:grid-cols-[180px_1fr] gap-4 items-start">
                  <div className="aspect-[4/3] w-full bg-card border border-white/10 overflow-hidden flex items-center justify-center">
                    {imagePreview ? (
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <div className="text-center text-logo-white/40 p-3">
                        <Upload className="w-6 h-6 mx-auto mb-1" />
                        <span className="text-caption">No image</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-caption text-logo-white/70 mb-1.5">
                        Upload Image (max 5MB)
                      </label>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handleFileChange}
                        className="block w-full text-body-sm text-logo-white/75 file:mr-3 file:py-2 file:px-3.5 file:border-0 file:bg-white/10 file:text-logo-white file:text-caption file:font-semibold hover:file:bg-fatcook-yellow hover:file:text-midnight-black file:cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="block text-caption text-logo-white/70 mb-1.5">
                        Or Paste Image URL
                      </label>
                      <input
                        type="url"
                        value={form.imageUrl}
                        onChange={(e) => handleUrlChange(e.target.value)}
                        placeholder="https://images.unsplash.com/..."
                        className="input-field !py-2 !text-body-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Name & Price */}
                <div className="grid sm:grid-cols-[1fr_160px] gap-4">
                  <div>
                    <label className="block text-caption text-logo-white/70 mb-1.5">
                      Dish Name *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="e.g. Paneer Peshawari"
                      className="input-field !py-2.5 !text-body-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-caption text-logo-white/70 mb-1.5">
                      Price (₹ INR)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={form.price}
                      onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                      placeholder="385"
                      className="input-field !py-2.5 !text-body-sm"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-caption text-logo-white/70 mb-1.5">
                    Description *
                  </label>
                  <textarea
                    required
                    rows={3}
                    maxLength={600}
                    value={form.description}
                    onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                    placeholder="Short appetizing description..."
                    className="input-field !py-2.5 !text-body-sm resize-none"
                  />
                </div>

                {/* Tags & Aspect Ratio */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-caption text-logo-white/70 mb-1.5">
                      Tags (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={form.tags}
                      onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))}
                      placeholder="North Indian, Signature"
                      className="input-field !py-2.5 !text-body-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-caption text-logo-white/70 mb-1.5">
                      Card Image Ratio
                    </label>
                    <select
                      value={form.aspectClass}
                      onChange={(e) => setForm((p) => ({ ...p, aspectClass: e.target.value }))}
                      className="input-field !py-2.5 !text-body-sm"
                    >
                      {ASPECT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value} className="bg-midnight-black">
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Boolean Flags */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                  {[
                    ['isVegetarian', 'Vegetarian'],
                    ['isJain', 'Jain Friendly'],
                    ['isFavourite', 'Guest Favourite'],
                    ['isAvailable', 'Available'],
                    ['isPublished', 'Published (Live)'],
                  ].map(([key, label]) => (
                    <label
                      key={key}
                      className="flex items-center gap-2.5 p-2.5 bg-white/5 border border-white/10 text-caption font-medium text-logo-white/85 cursor-pointer hover:border-fatcook-yellow/40"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(form[key])}
                        onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.checked }))}
                        className="accent-fatcook-yellow w-4 h-4"
                      />
                      {label}
                    </label>
                  ))}
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={saving}
                    className="px-5 py-2.5 border border-white/20 text-logo-white text-body-sm font-semibold hover:bg-white/5 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-6 py-2.5 bg-fatcook-yellow text-midnight-black text-body-sm font-semibold hover:bg-logo-white transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                    {editingDish ? 'Save Changes' : 'Create Dish'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => !deleting && setDeleteTarget(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-midnight-black border border-white/15 rounded-lg p-6"
            >
              <h3 className="text-heading-md font-bold text-logo-white mb-2">Delete Signature Dish?</h3>
              <p className="text-body-sm text-logo-white/70 mb-6">
                Are you sure you want to permanently remove <span className="text-logo-white font-semibold">&quot;{deleteTarget.name}&quot;</span>? This cannot be undone.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setDeleteTarget(null)}
                  className="px-4 py-2 border border-white/20 text-logo-white text-body-sm font-semibold hover:bg-white/5 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleConfirmDelete}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-fatcook-magenta text-logo-white text-body-sm font-semibold hover:bg-fatcook-magenta/85 disabled:opacity-60 cursor-pointer"
                >
                  {deleting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
