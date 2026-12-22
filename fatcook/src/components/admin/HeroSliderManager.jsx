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
  Image as ImageIcon,
} from 'lucide-react';
import {
  fetchAdminSectionImages,
  uploadAdminSectionImages,
  addAdminSectionImageUrl,
  updateAdminSectionImage,
  reorderAdminSectionImages,
  deleteAdminSectionImage,
} from '../../utils/api';
import { HERO_SLIDES_UPDATED_EVENT } from '../../utils/heroSlides';

export default function HeroSliderManager({ onToast }) {
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [uploading, setUploading] = useState(false);

  // Add URL form
  const [urlInput, setUrlInput] = useState('');
  const [altInput, setAltInput] = useState('');
  const [addingUrl, setAddingUrl] = useState(false);

  // Edit modal
  const [editingSlide, setEditingSlide] = useState(null);
  const [editAlt, setEditAlt] = useState('');
  const [editCaption, setEditCaption] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const notify = useCallback(
    (msg, type = 'success') => {
      if (typeof onToast === 'function') onToast(msg, type);
    },
    [onToast]
  );

  const broadcastUpdate = () => {
    window.dispatchEvent(new CustomEvent(HERO_SLIDES_UPDATED_EVENT));
  };

  const triggerReload = useCallback(() => {
    setLoading(true);
    setError('');
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    fetchAdminSectionImages('hero')
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? [...res.data] : [];
        list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setSlides(list);
        setError('');
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'Failed to load hero slides');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const handleFileUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const res = await uploadAdminSectionImages('hero', files);
      const added = Array.isArray(res?.data) ? res.data : [];
      setSlides((prev) => [...prev, ...added]);
      broadcastUpdate();
      notify(`${added.length} hero slide(s) uploaded`);
    } catch (err) {
      notify(err?.message || 'Failed to upload image(s)', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddUrl = async (e) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    setAddingUrl(true);
    try {
      const res = await addAdminSectionImageUrl({
        sectionId: 'hero',
        imageUrl: trimmed,
        altText: altInput.trim(),
      });
      if (res?.data) {
        setSlides((prev) => [...prev, res.data]);
        broadcastUpdate();
      }
      setUrlInput('');
      setAltInput('');
      notify('Hero slide URL added');
    } catch (err) {
      notify(err?.message || 'Failed to add image URL', 'error');
    } finally {
      setAddingUrl(false);
    }
  };

  const handleToggleActive = async (slide) => {
    try {
      const res = await updateAdminSectionImage(slide._id, { isActive: !slide.isActive });
      if (res?.data) {
        setSlides((prev) => prev.map((s) => (s._id === slide._id ? res.data : s)));
        broadcastUpdate();
        notify(`Slide ${res.data.isActive ? 'activated' : 'hidden'}`, 'info');
      }
    } catch (err) {
      notify(err?.message || 'Failed to update slide', 'error');
    }
  };

  const handleMove = async (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= slides.length) return;
    const reordered = [...slides];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    const withOrder = reordered.map((s, idx) => ({ ...s, order: idx }));
    setSlides(withOrder);

    try {
      await reorderAdminSectionImages(
        'hero',
        withOrder.map((s, idx) => ({ id: s._id, order: idx }))
      );
      broadcastUpdate();
      notify('Slide order updated', 'info');
    } catch (err) {
      setSlides(slides);
      notify(err?.message || 'Failed to reorder slides', 'error');
    }
  };

  const openEdit = (slide) => {
    setEditingSlide(slide);
    setEditAlt(slide.altText || '');
    setEditCaption(slide.caption || '');
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingSlide) return;
    setSavingEdit(true);
    try {
      const res = await updateAdminSectionImage(editingSlide._id, {
        altText: editAlt.trim(),
        caption: editCaption.trim(),
      });
      if (res?.data) {
        setSlides((prev) => prev.map((s) => (s._id === editingSlide._id ? res.data : s)));
        broadcastUpdate();
      }
      setEditingSlide(null);
      notify('Slide details updated');
    } catch (err) {
      notify(err?.message || 'Failed to update slide', 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminSectionImage(deleteTarget._id);
      setSlides((prev) => prev.filter((s) => s._id !== deleteTarget._id));
      broadcastUpdate();
      setDeleteTarget(null);
      notify('Hero slide deleted', 'info');
    } catch (err) {
      notify(err?.message || 'Failed to delete slide', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const activeCount = slides.filter((s) => s.isActive).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-card border border-white/10 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-caption uppercase tracking-wider text-logo-white/50">Hero Slider</p>
          <h2 className="text-heading-lg font-bold text-logo-white mt-0.5">
            {activeCount} Active <span className="text-logo-white/30">•</span> {slides.length} Total Slides
          </h2>
          <p className="text-caption text-logo-white/50 mt-1">
            Auto-rotates every 5 seconds on the homepage in the exact order below.
          </p>
        </div>

        <label className="inline-flex items-center justify-center gap-2 h-11 px-5 bg-fatcook-yellow text-midnight-black font-semibold text-body-sm hover:bg-logo-white transition-colors cursor-pointer whitespace-nowrap">
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          {uploading ? 'Uploading...' : 'Upload Slide(s)'}
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileUpload}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>

      {/* Add Image by URL */}
      <form
        onSubmit={handleAddUrl}
        className="bg-card border border-white/10 rounded-lg p-4 grid sm:grid-cols-[1fr_240px_auto] gap-3 items-center"
      >
        <input
          type="url"
          required
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="Paste high-res image URL (https://...)"
          className="input-field !py-2.5 !text-body-sm"
        />
        <input
          type="text"
          maxLength={200}
          value={altInput}
          onChange={(e) => setAltInput(e.target.value)}
          placeholder="Alt text (optional)"
          className="input-field !py-2.5 !text-body-sm"
        />
        <button
          type="submit"
          disabled={addingUrl}
          className="inline-flex items-center justify-center gap-2 h-10 px-5 bg-fatcook-yellow text-midnight-black font-semibold text-body-sm hover:bg-logo-white transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
        >
          {addingUrl ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          Add URL
        </button>
      </form>

      {/* States */}
      {loading && (
        <div className="bg-card border border-white/10 rounded-lg py-16 flex flex-col items-center justify-center">
          <Loader2 className="w-8 h-8 text-fatcook-yellow animate-spin mb-3" />
          <p className="text-body-sm text-logo-white/60">Loading hero slides...</p>
        </div>
      )}

      {!loading && error && (
        <div className="bg-card border border-red-500/30 rounded-lg py-12 px-6 text-center">
          <AlertCircle className="w-9 h-9 text-fatcook-magenta mx-auto mb-3" />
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

      {!loading && !error && slides.length === 0 && (
        <div className="bg-card border border-white/10 rounded-lg py-14 px-6 text-center">
          <ImageIcon className="w-10 h-10 text-logo-white/30 mx-auto mb-3" />
          <p className="text-body-md text-logo-white/70">No hero slides in database yet. Upload an image or add a URL above.</p>
        </div>
      )}

      {/* Slide List */}
      {!loading && !error && slides.length > 0 && (
        <div className="space-y-3">
          {slides.map((slide, index) => (
            <div
              key={slide._id}
              className="bg-card border border-white/10 hover:border-white/20 rounded-lg p-4 flex flex-col md:flex-row md:items-center gap-4 transition-colors"
            >
              <div className="w-full md:w-44 aspect-[16/9] shrink-0 overflow-hidden bg-midnight-black border border-white/10">
                <img
                  src={slide.imageUrl}
                  alt={slide.altText || `Hero slide ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2.5 mb-1">
                  <span className="px-2 py-0.5 bg-fatcook-yellow/15 text-fatcook-yellow text-caption font-semibold">
                    Slide {index + 1}
                  </span>
                  {slide.caption && (
                    <span className="text-body-sm font-semibold text-logo-white truncate">
                      {slide.caption}
                    </span>
                  )}
                </div>
                <p className="text-body-sm text-logo-white/70 truncate">
                  {slide.altText || 'No alt text set'}
                </p>
                <p className="text-caption text-logo-white/40 truncate mt-1">{slide.imageUrl}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleActive(slide)}
                  className={`px-3 py-1.5 text-caption font-semibold border transition-colors cursor-pointer ${
                    slide.isActive
                      ? 'bg-green-500/15 text-green-400 border-green-500/30 hover:bg-green-500/25'
                      : 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30 hover:bg-yellow-500/25'
                  }`}
                >
                  {slide.isActive ? 'Active' : 'Hidden'}
                </button>

                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => handleMove(index, -1)}
                  className="p-2 bg-white/5 border border-white/10 text-logo-white/75 hover:text-fatcook-yellow disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                  aria-label="Move slide up"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={index === slides.length - 1}
                  onClick={() => handleMove(index, 1)}
                  className="p-2 bg-white/5 border border-white/10 text-logo-white/75 hover:text-fatcook-yellow disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                  aria-label="Move slide down"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(slide)}
                  className="p-2 bg-white/5 border border-white/10 text-logo-white/80 hover:text-fatcook-yellow cursor-pointer"
                  aria-label="Edit slide details"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(slide)}
                  className="p-2 bg-white/5 border border-white/10 text-logo-white/80 hover:text-fatcook-magenta cursor-pointer"
                  aria-label="Delete slide"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {editingSlide && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !savingEdit && setEditingSlide(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-midnight-black border border-white/15 rounded-lg overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-heading-md font-bold text-logo-white">Edit Slide Details</h3>
              <button
                type="button"
                onClick={() => setEditingSlide(null)}
                className="p-1 text-logo-white/60 hover:text-logo-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
              <div>
                <label className="block text-caption text-logo-white/70 mb-1.5">Alt Text</label>
                <input
                  type="text"
                  maxLength={200}
                  value={editAlt}
                  onChange={(e) => setEditAlt(e.target.value)}
                  className="input-field !py-2.5 !text-body-sm"
                />
              </div>
              <div>
                <label className="block text-caption text-logo-white/70 mb-1.5">Caption (optional)</label>
                <input
                  type="text"
                  maxLength={500}
                  value={editCaption}
                  onChange={(e) => setEditCaption(e.target.value)}
                  className="input-field !py-2.5 !text-body-sm"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingSlide(null)}
                  className="px-4 py-2 border border-white/20 text-logo-white text-body-sm font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-fatcook-yellow text-midnight-black text-body-sm font-semibold hover:bg-logo-white cursor-pointer"
                >
                  {savingEdit && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-midnight-black border border-white/15 rounded-lg p-6"
          >
            <h3 className="text-heading-md font-bold text-logo-white mb-2">Delete Hero Slide?</h3>
            <p className="text-body-sm text-logo-white/70 mb-6">
              This will permanently remove this slide from the Hero Slider.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 border border-white/20 text-logo-white text-body-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-2 px-5 py-2 bg-fatcook-magenta text-logo-white text-body-sm font-semibold cursor-pointer"
              >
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
