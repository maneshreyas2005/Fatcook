import { useState, useEffect, useCallback } from 'react';
import { Plus, Loader2, Trash2, Edit, Calendar, X, AlertCircle } from 'lucide-react';
import {
  fetchAdminFestivals,
  createFestival,
  updateFestival,
  toggleFestivalPublish,
  deleteFestival,
} from '../../utils/api';

const EMPTY_FORM = {
  name: '',
  description: '',
  startDate: '',
  endDate: '',
  badgeColor: 'fatcook-yellow',
  priority: '0',
  isPublished: true,
};

const toDateInput = (val) => (val ? String(val).slice(0, 10) : '');

export default function FestivalsManager({ onToast }) {
  const [festivals, setFestivals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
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
    fetchAdminFestivals()
      .then((res) => {
        if (!active) return;
        setFestivals(Array.isArray(res?.data) ? res.data : []);
        setError('');
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'Failed to load festivals');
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
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (f) => {
    setEditing(f);
    setForm({
      name: f.name || '',
      description: f.description || '',
      startDate: toDateInput(f.startDate),
      endDate: toDateInput(f.endDate),
      badgeColor: f.badgeColor || 'fatcook-yellow',
      priority: String(f.priority ?? 0),
      isPublished: Boolean(f.isPublished),
    });
    setImageFile(null);
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.name.trim() || !form.description.trim() || !form.startDate || !form.endDate) {
      return setFormError('Name, description, start date, and end date are required.');
    }

    const fd = new FormData();
    fd.append('name', form.name.trim());
    fd.append('description', form.description.trim());
    fd.append('startDate', form.startDate);
    fd.append('endDate', form.endDate);
    fd.append('badgeColor', form.badgeColor);
    fd.append('priority', form.priority || '0');
    fd.append('isPublished', String(form.isPublished));
    if (imageFile) fd.append('image', imageFile);

    setSaving(true);
    try {
      if (editing) {
        const res = await updateFestival(editing._id, fd);
        setFestivals((prev) => prev.map((f) => (f._id === editing._id ? res.data : f)));
        notify(`Updated "${res.data.name}"`);
      } else {
        const res = await createFestival(fd);
        setFestivals((prev) => [res.data, ...prev]);
        notify(`Created "${res.data.name}"`);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err?.message || 'Failed to save festival offer');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (f) => {
    try {
      const res = await toggleFestivalPublish(f._id);
      if (res?.data) setFestivals((prev) => prev.map((item) => (item._id === f._id ? res.data : item)));
      notify(res?.message || 'Publish status updated', 'info');
    } catch (err) {
      notify(err?.message || 'Failed to update status', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteFestival(deleteTarget._id);
      setFestivals((prev) => prev.filter((f) => f._id !== deleteTarget._id));
      setDeleteTarget(null);
      notify('Festival offer deleted', 'info');
    } catch (err) {
      notify(err?.message || 'Failed to delete festival', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-card border border-white/10 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-caption uppercase tracking-wider text-logo-white/50">Festival Offers</p>
          <h2 className="text-heading-lg font-bold text-logo-white mt-0.5">
            {festivals.filter((f) => f.isPublished).length} Published • {festivals.length} Total
          </h2>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 h-11 px-5 bg-fatcook-yellow text-midnight-black font-semibold text-body-sm hover:bg-logo-white transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create Festival Offer
        </button>
      </div>

      {loading && (
        <div className="bg-card border border-white/10 rounded-lg py-16 flex flex-col items-center">
          <Loader2 className="w-8 h-8 text-fatcook-yellow animate-spin mb-3" />
          <p className="text-body-sm text-logo-white/60">Loading festival offers...</p>
        </div>
      )}

      {!loading && error && (
        <div className="bg-card border border-red-500/30 rounded-lg py-12 px-6 text-center">
          <AlertCircle className="w-9 h-9 text-fatcook-magenta mx-auto mb-3" />
          <p className="text-body-sm text-logo-white/80 mb-4">{error}</p>
          <button type="button" onClick={() => { setLoading(true); setReloadKey((k) => k + 1); }} className="px-5 py-2 bg-fatcook-yellow text-midnight-black font-semibold text-body-sm cursor-pointer">Retry</button>
        </div>
      )}

      {!loading && !error && festivals.length === 0 && (
        <div className="bg-card border border-white/10 rounded-lg py-14 px-6 text-center">
          <Calendar className="w-10 h-10 text-logo-white/30 mx-auto mb-3" />
          <p className="text-body-md text-logo-white/70">No festival offers yet.</p>
        </div>
      )}

      {!loading && !error && festivals.length > 0 && (
        <div className="grid md:grid-cols-2 gap-4">
          {festivals.map((f) => {
            const status = f.status || (f.isPublished ? 'active' : 'draft');
            return (
              <div key={f._id} className="bg-card border border-white/10 rounded-lg p-5 space-y-3">
                {f.imageUrl && (
                  <div className="aspect-[16/7] overflow-hidden bg-midnight-black border border-white/10">
                    <img src={f.imageUrl} alt={f.name} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-heading-md font-bold text-logo-white">{f.name}</h3>
                    <p className="text-caption text-logo-white/50 mt-0.5">
                      {toDateInput(f.startDate)} → {toDateInput(f.endDate)}
                    </p>
                  </div>
                  <span className={`px-2.5 py-1 text-caption font-semibold uppercase ${
                    status === 'active'
                      ? 'bg-green-500/15 text-green-400'
                      : status === 'upcoming'
                        ? 'bg-fatcook-yellow/15 text-fatcook-yellow'
                        : status === 'ended'
                          ? 'bg-red-500/15 text-red-300'
                          : 'bg-white/10 text-logo-white/60'
                  }`}>
                    {status}
                  </span>
                </div>
                <p className="text-body-sm text-logo-white/70">{f.description}</p>
                <div className="flex items-center justify-between pt-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => handleToggle(f)}
                    className="px-3 py-1.5 text-caption font-semibold bg-white/5 border border-white/10 text-logo-white/80 hover:border-fatcook-yellow cursor-pointer"
                  >
                    {f.isPublished ? 'Unpublish' : 'Publish'}
                  </button>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => openEdit(f)} className="p-2 bg-white/5 border border-white/10 text-logo-white/80 hover:text-fatcook-yellow cursor-pointer"><Edit className="w-4 h-4" /></button>
                    <button type="button" onClick={() => setDeleteTarget(f)} className="p-2 bg-white/5 border border-white/10 text-logo-white/80 hover:text-fatcook-magenta cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto" onClick={() => !saving && setModalOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg bg-midnight-black border border-white/15 rounded-lg overflow-hidden my-8">
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-heading-md font-bold text-logo-white">{editing ? 'Edit Festival Offer' : 'Create Festival Offer'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-logo-white/60 hover:text-logo-white cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && <div className="p-3 bg-fatcook-magenta/10 border border-fatcook-magenta/40 text-fatcook-magenta text-body-sm">{formError}</div>}
              <input type="text" required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="Festival Name *" className="input-field !py-2.5 !text-body-sm" />
              <textarea rows={3} required value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} placeholder="Offer Description *" className="input-field !py-2.5 !text-body-sm resize-none" />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-caption text-logo-white/60 mb-1">Start Date *</label>
                  <input type="date" required value={form.startDate} onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))} className="input-field !py-2 !text-body-sm" />
                </div>
                <div>
                  <label className="block text-caption text-logo-white/60 mb-1">End Date *</label>
                  <input type="date" required value={form.endDate} onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))} className="input-field !py-2 !text-body-sm" />
                </div>
              </div>
              <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} className="block w-full text-body-sm text-logo-white/75 file:mr-3 file:py-2 file:px-3 file:border-0 file:bg-white/10 file:text-logo-white file:text-caption" />
              <label className="flex items-center gap-2 text-caption text-logo-white/85 cursor-pointer">
                <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm((p) => ({ ...p, isPublished: e.target.checked }))} className="accent-fatcook-yellow" />
                Publish immediately
              </label>
              <div className="flex justify-end gap-3 pt-2 border-t border-white/10">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 border border-white/20 text-logo-white text-body-sm font-semibold cursor-pointer">Cancel</button>
                <button type="submit" disabled={saving} className="inline-flex items-center gap-2 px-5 py-2 bg-fatcook-yellow text-midnight-black text-body-sm font-semibold cursor-pointer">
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => !deleting && setDeleteTarget(null)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md bg-midnight-black border border-white/15 rounded-lg p-6">
            <h3 className="text-heading-md font-bold text-logo-white mb-2">Delete Festival Offer?</h3>
            <p className="text-body-sm text-logo-white/70 mb-6">Remove &quot;{deleteTarget.name}&quot; permanently?</p>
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
