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

const CATEGORIES = ['Interior', 'Food', 'Atmosphere', 'General'];
const SIZES = [
  { value: 'small', label: 'Small (3:4)' },
  { value: 'medium', label: 'Medium (4:5)' },
  { value: 'large', label: 'Large (4:5 Span 2)' },
];

export default function GalleryManager({ onToast }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [uploading, setUploading] = useState(false);

  const [urlInput, setUrlInput] = useState('');
  const [altInput, setAltInput] = useState('');
  const [catInput, setCatInput] = useState('Food');
  const [sizeInput, setSizeInput] = useState('medium');
  const [addingUrl, setAddingUrl] = useState(false);

  const [editing, setEditing] = useState(null);
  const [editAlt, setEditAlt] = useState('');
  const [editCategory, setEditCategory] = useState('Food');
  const [editSize, setEditSize] = useState('medium');
  const [savingEdit, setSavingEdit] = useState(false);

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
    fetchAdminSectionImages('gallery')
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? [...res.data] : [];
        list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setItems(list);
        setError('');
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'Failed to load gallery');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const handleUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const res = await uploadAdminSectionImages('gallery', files);
      const added = Array.isArray(res?.data) ? res.data : [];
      setItems((prev) => [...prev, ...added]);
      notify(`${added.length} gallery photo(s) uploaded`);
    } catch (err) {
      notify(err?.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddUrl = async (e) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    setAddingUrl(true);
    try {
      const res = await addAdminSectionImageUrl({
        sectionId: 'gallery',
        imageUrl: urlInput.trim(),
        altText: altInput.trim() || 'Fatcook gallery image',
        category: catInput,
        size: sizeInput,
      });
      if (res?.data) setItems((prev) => [...prev, res.data]);
      setUrlInput('');
      setAltInput('');
      notify('Gallery photo added');
    } catch (err) {
      notify(err?.message || 'Failed to add photo', 'error');
    } finally {
      setAddingUrl(false);
    }
  };

  const handleToggle = async (item) => {
    try {
      const res = await updateAdminSectionImage(item._id, { isActive: !item.isActive });
      if (res?.data) setItems((prev) => prev.map((x) => (x._id === item._id ? res.data : x)));
      notify(`Photo ${res.data.isActive ? 'visible' : 'hidden'}`, 'info');
    } catch (err) {
      notify(err?.message || 'Update failed', 'error');
    }
  };

  const handleMove = async (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    const withOrder = copy.map((item, i) => ({ ...item, order: i }));
    setItems(withOrder);
    try {
      await reorderAdminSectionImages(
        'gallery',
        withOrder.map((item, i) => ({ id: item._id, order: i }))
      );
      notify('Gallery order updated', 'info');
    } catch (err) {
      setItems(items);
      notify(err?.message || 'Reorder failed', 'error');
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setSavingEdit(true);
    try {
      const res = await updateAdminSectionImage(editing._id, {
        altText: editAlt.trim(),
        category: editCategory,
        size: editSize,
      });
      if (res?.data) setItems((prev) => prev.map((x) => (x._id === editing._id ? res.data : x)));
      setEditing(null);
      notify('Gallery photo updated');
    } catch (err) {
      notify(err?.message || 'Update failed', 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminSectionImage(deleteTarget._id);
      setItems((prev) => prev.filter((x) => x._id !== deleteTarget._id));
      setDeleteTarget(null);
      notify('Gallery photo deleted', 'info');
    } catch (err) {
      notify(err?.message || 'Delete failed', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-card border border-white/10 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-caption uppercase tracking-wider text-logo-white/50">Restaurant Gallery</p>
          <h2 className="text-heading-lg font-bold text-logo-white mt-0.5">
            {items.filter((i) => i.isActive).length} Active • {items.length} Total Photos
          </h2>
        </div>
        <label className="inline-flex items-center justify-center gap-2 h-11 px-5 bg-fatcook-yellow text-midnight-black font-semibold text-body-sm hover:bg-logo-white transition-colors cursor-pointer">
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          {uploading ? 'Uploading...' : 'Upload Photo(s)'}
          <input type="file" multiple accept="image/*" onChange={handleUpload} disabled={uploading} className="hidden" />
        </label>
      </div>

      <form onSubmit={handleAddUrl} className="bg-card border border-white/10 rounded-lg p-4 grid sm:grid-cols-2 lg:grid-cols-[1fr_180px_140px_140px_auto] gap-3 items-center">
        <input type="url" required value={urlInput} onChange={(e) => setUrlInput(e.target.value)} placeholder="Paste image URL (https://...)" className="input-field !py-2.5 !text-body-sm" />
        <input type="text" value={altInput} onChange={(e) => setAltInput(e.target.value)} placeholder="Alt text" className="input-field !py-2.5 !text-body-sm" />
        <select value={catInput} onChange={(e) => setCatInput(e.target.value)} className="input-field !py-2.5 !text-body-sm">
          {CATEGORIES.map((c) => <option key={c} value={c} className="bg-midnight-black">{c}</option>)}
        </select>
        <select value={sizeInput} onChange={(e) => setSizeInput(e.target.value)} className="input-field !py-2.5 !text-body-sm">
          {SIZES.map((s) => <option key={s.value} value={s.value} className="bg-midnight-black">{s.label}</option>)}
        </select>
        <button type="submit" disabled={addingUrl} className="inline-flex items-center justify-center gap-2 h-10 px-5 bg-fatcook-yellow text-midnight-black font-semibold text-body-sm cursor-pointer">
          {addingUrl ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          Add
        </button>
      </form>

      {loading && (
        <div className="bg-card border border-white/10 rounded-lg py-16 flex flex-col items-center">
          <Loader2 className="w-8 h-8 text-fatcook-yellow animate-spin mb-3" />
          <p className="text-body-sm text-logo-white/60">Loading gallery...</p>
        </div>
      )}

      {!loading && error && (
        <div className="bg-card border border-red-500/30 rounded-lg py-12 px-6 text-center">
          <AlertCircle className="w-9 h-9 text-fatcook-magenta mx-auto mb-3" />
          <p className="text-body-sm text-logo-white/80 mb-4">{error}</p>
          <button type="button" onClick={() => { setLoading(true); setReloadKey((k) => k + 1); }} className="px-5 py-2 bg-fatcook-yellow text-midnight-black font-semibold text-body-sm cursor-pointer">Retry</button>
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="bg-card border border-white/10 rounded-lg py-14 px-6 text-center">
          <ImageIcon className="w-10 h-10 text-logo-white/30 mx-auto mb-3" />
          <p className="text-body-md text-logo-white/70">No gallery photos yet.</p>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item, idx) => (
            <div key={item._id} className="bg-card border border-white/10 rounded-lg overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-midnight-black overflow-hidden relative">
                <img src={item.imageUrl} alt={item.altText || 'Gallery'} className="w-full h-full object-cover" />
                <span className="absolute top-2 left-2 px-2 py-0.5 bg-midnight-black/75 text-fatcook-yellow text-[0.6875rem] font-semibold">
                  {item.category || 'General'}
                </span>
              </div>
              <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                <p className="text-body-sm text-logo-white/80 line-clamp-2">{item.altText || 'No description'}</p>
                <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => handleToggle(item)}
                    className={`px-2.5 py-1 text-caption font-semibold border cursor-pointer ${
                      item.isActive ? 'bg-green-500/15 text-green-400 border-green-500/30' : 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30'
                    }`}
                  >
                    {item.isActive ? 'Visible' : 'Hidden'}
                  </button>
                  <div className="flex items-center gap-1">
                    <button type="button" disabled={idx === 0} onClick={() => handleMove(idx, -1)} className="p-1.5 bg-white/5 border border-white/10 text-logo-white/75 disabled:opacity-30 cursor-pointer"><ArrowUp className="w-3.5 h-3.5" /></button>
                    <button type="button" disabled={idx === items.length - 1} onClick={() => handleMove(idx, 1)} className="p-1.5 bg-white/5 border border-white/10 text-logo-white/75 disabled:opacity-30 cursor-pointer"><ArrowDown className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => { setEditing(item); setEditAlt(item.altText || ''); setEditCategory(item.category || 'Food'); setEditSize(item.size || 'medium'); }} className="p-1.5 bg-white/5 border border-white/10 text-logo-white/80 hover:text-fatcook-yellow cursor-pointer"><Edit className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => setDeleteTarget(item)} className="p-1.5 bg-white/5 border border-white/10 text-logo-white/80 hover:text-fatcook-magenta cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => !savingEdit && setEditing(null)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md bg-midnight-black border border-white/15 rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-heading-md font-bold text-logo-white">Edit Gallery Photo</h3>
              <button type="button" onClick={() => setEditing(null)} className="text-logo-white/60 hover:text-logo-white cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
              <input type="text" value={editAlt} onChange={(e) => setEditAlt(e.target.value)} placeholder="Alt text" className="input-field !py-2.5 !text-body-sm" />
              <select value={editCategory} onChange={(e) => setEditCategory(e.target.value)} className="input-field !py-2.5 !text-body-sm">
                {CATEGORIES.map((c) => <option key={c} value={c} className="bg-midnight-black">{c}</option>)}
              </select>
              <select value={editSize} onChange={(e) => setEditSize(e.target.value)} className="input-field !py-2.5 !text-body-sm">
                {SIZES.map((s) => <option key={s.value} value={s.value} className="bg-midnight-black">{s.label}</option>)}
              </select>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border border-white/20 text-logo-white text-body-sm font-semibold cursor-pointer">Cancel</button>
                <button type="submit" disabled={savingEdit} className="px-5 py-2 bg-fatcook-yellow text-midnight-black text-body-sm font-semibold cursor-pointer">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => !deleting && setDeleteTarget(null)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md bg-midnight-black border border-white/15 rounded-lg p-6">
            <h3 className="text-heading-md font-bold text-logo-white mb-2">Delete Photo?</h3>
            <p className="text-body-sm text-logo-white/70 mb-6">This will permanently remove this photo from Gallery.</p>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setDeleteTarget(null)} className="px-4 py-2 border border-white/20 text-logo-white text-body-sm font-semibold cursor-pointer">Cancel</button>
              <button type="button" disabled={deleting} onClick={handleDelete} className="px-5 py-2 bg-fatcook-magenta text-logo-white text-body-sm font-semibold cursor-pointer">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
