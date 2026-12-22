import { useState, useEffect, useCallback } from 'react';
import { Plus, Loader2, Trash2, Edit, Tag, X, AlertCircle } from 'lucide-react';
import {
  fetchAdminDiscounts,
  createDiscount,
  updateDiscount,
  toggleDiscountPublish,
  deleteDiscount,
} from '../../utils/api';

const EMPTY_FORM = {
  name: '',
  description: '',
  code: '',
  discountType: 'percentage',
  discountValue: '10',
  minOrderAmount: '0',
  validFrom: '',
  validUntil: '',
  isPublished: true,
};

const toDateInput = (val) => (val ? String(val).slice(0, 10) : '');

export default function DiscountsManager({ onToast }) {
  const [discounts, setDiscounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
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
    fetchAdminDiscounts()
      .then((res) => {
        if (!active) return;
        setDiscounts(Array.isArray(res?.data) ? res.data : []);
        setError('');
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'Failed to load discounts');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (d) => {
    setEditing(d);
    setForm({
      name: d.name || '',
      description: d.description || '',
      code: d.code || '',
      discountType: d.discountType || 'percentage',
      discountValue: String(d.discountValue ?? 10),
      minOrderAmount: String(d.minOrderAmount ?? 0),
      validFrom: toDateInput(d.validFrom),
      validUntil: toDateInput(d.validUntil),
      isPublished: Boolean(d.isPublished),
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const code = form.code.trim().toUpperCase();
    if (!/^[A-Z0-9]+$/.test(code)) {
      return setFormError('Discount code must be uppercase letters and numbers only (no spaces).');
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      code,
      discountType: form.discountType,
      discountValue: Number(form.discountValue),
      minOrderAmount: Number(form.minOrderAmount || 0),
      validFrom: form.validFrom,
      validUntil: form.validUntil,
      isPublished: Boolean(form.isPublished),
    };

    setSaving(true);
    try {
      if (editing) {
        const res = await updateDiscount(editing._id, payload);
        setDiscounts((prev) => prev.map((d) => (d._id === editing._id ? res.data : d)));
        notify(`Updated "${res.data.name}"`);
      } else {
        const res = await createDiscount(payload);
        setDiscounts((prev) => [res.data, ...prev]);
        notify(`Created "${res.data.name}"`);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err?.message || 'Failed to save discount');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (d) => {
    try {
      const res = await toggleDiscountPublish(d._id);
      if (res?.data) setDiscounts((prev) => prev.map((item) => (item._id === d._id ? res.data : item)));
      notify(res?.message || 'Status updated', 'info');
    } catch (err) {
      notify(err?.message || 'Failed to update status', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteDiscount(deleteTarget._id);
      setDiscounts((prev) => prev.filter((d) => d._id !== deleteTarget._id));
      setDeleteTarget(null);
      notify('Discount deleted', 'info');
    } catch (err) {
      notify(err?.message || 'Failed to delete discount', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-card border border-white/10 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-caption uppercase tracking-wider text-logo-white/50">Special Discounts</p>
          <h2 className="text-heading-lg font-bold text-logo-white mt-0.5">
            {discounts.filter((d) => d.isPublished).length} Published • {discounts.length} Total
          </h2>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 h-11 px-5 bg-fatcook-yellow text-midnight-black font-semibold text-body-sm hover:bg-logo-white transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create Discount
        </button>
      </div>

      {loading && (
        <div className="bg-card border border-white/10 rounded-lg py-16 flex flex-col items-center">
          <Loader2 className="w-8 h-8 text-fatcook-yellow animate-spin mb-3" />
          <p className="text-body-sm text-logo-white/60">Loading discounts...</p>
        </div>
      )}

      {!loading && error && (
        <div className="bg-card border border-red-500/30 rounded-lg py-12 px-6 text-center">
          <AlertCircle className="w-9 h-9 text-fatcook-magenta mx-auto mb-3" />
          <p className="text-body-sm text-logo-white/80 mb-4">{error}</p>
          <button type="button" onClick={() => { setLoading(true); setReloadKey((k) => k + 1); }} className="px-5 py-2 bg-fatcook-yellow text-midnight-black font-semibold text-body-sm cursor-pointer">Retry</button>
        </div>
      )}

      {!loading && !error && discounts.length === 0 && (
        <div className="bg-card border border-white/10 rounded-lg py-14 px-6 text-center">
          <Tag className="w-10 h-10 text-logo-white/30 mx-auto mb-3" />
          <p className="text-body-md text-logo-white/70">No special discounts yet.</p>
        </div>
      )}

      {!loading && !error && discounts.length > 0 && (
        <div className="grid md:grid-cols-2 gap-4">
          {discounts.map((d) => {
            const status = d.status || (d.isPublished ? 'active' : 'draft');
            return (
              <div key={d._id} className="bg-card border border-white/10 rounded-lg p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-heading-lg font-bold text-fatcook-yellow">
                        {d.discountType === 'flat' ? `₹${d.discountValue} OFF` : `${d.discountValue}% OFF`}
                      </span>
                      <span className="px-2.5 py-0.5 bg-fatcook-yellow text-midnight-black text-caption font-bold">
                        {d.code}
                      </span>
                    </div>
                    <h3 className="text-heading-md font-semibold text-logo-white mt-1">{d.name}</h3>
                  </div>
                  <span className={`px-2.5 py-1 text-caption font-semibold uppercase ${
                    status === 'active'
                      ? 'bg-green-500/15 text-green-400'
                      : status === 'upcoming'
                        ? 'bg-fatcook-yellow/15 text-fatcook-yellow'
                        : status === 'expired'
                          ? 'bg-red-500/15 text-red-300'
                          : 'bg-white/10 text-logo-white/60'
                  }`}>
                    {status}
                  </span>
                </div>
                <p className="text-body-sm text-logo-white/70">{d.description}</p>
                <p className="text-caption text-logo-white/50">
                  Valid: {toDateInput(d.validFrom)} → {toDateInput(d.validUntil)}
                  {d.minOrderAmount > 0 ? ` • Min order ₹${d.minOrderAmount}` : ''}
                </p>
                <div className="flex items-center justify-between pt-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => handleToggle(d)}
                    className="px-3 py-1.5 text-caption font-semibold bg-white/5 border border-white/10 text-logo-white/80 hover:border-fatcook-yellow cursor-pointer"
                  >
                    {d.isPublished ? 'Unpublish' : 'Publish'}
                  </button>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => openEdit(d)} className="p-2 bg-white/5 border border-white/10 text-logo-white/80 hover:text-fatcook-yellow cursor-pointer"><Edit className="w-4 h-4" /></button>
                    <button type="button" onClick={() => setDeleteTarget(d)} className="p-2 bg-white/5 border border-white/10 text-logo-white/80 hover:text-fatcook-magenta cursor-pointer"><Trash2 className="w-4 h-4" /></button>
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
              <h3 className="text-heading-md font-bold text-logo-white">{editing ? 'Edit Discount' : 'Create Discount'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-logo-white/60 hover:text-logo-white cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && <div className="p-3 bg-fatcook-magenta/10 border border-fatcook-magenta/40 text-fatcook-magenta text-body-sm">{formError}</div>}
              <div className="grid sm:grid-cols-2 gap-4">
                <input type="text" required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="Discount Name *" className="input-field !py-2.5 !text-body-sm" />
                <input type="text" required maxLength={20} value={form.code} onChange={(e) => setForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))} placeholder="CODE (e.g. FAMILY15) *" className="input-field !py-2.5 !text-body-sm uppercase" />
              </div>
              <textarea rows={2} required value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} placeholder="Description *" className="input-field !py-2.5 !text-body-sm resize-none" />
              <div className="grid grid-cols-3 gap-3">
                <select value={form.discountType} onChange={(e) => setForm((p) => ({ ...p, discountType: e.target.value }))} className="input-field !py-2 !text-body-sm">
                  <option value="percentage" className="bg-midnight-black">Percentage %</option>
                  <option value="flat" className="bg-midnight-black">Flat ₹</option>
                </select>
                <input type="number" required min="1" max="100" value={form.discountValue} onChange={(e) => setForm((p) => ({ ...p, discountValue: e.target.value }))} placeholder="Value" className="input-field !py-2 !text-body-sm" />
                <input type="number" min="0" value={form.minOrderAmount} onChange={(e) => setForm((p) => ({ ...p, minOrderAmount: e.target.value }))} placeholder="Min ₹" className="input-field !py-2 !text-body-sm" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-caption text-logo-white/60 mb-1">Valid From *</label>
                  <input type="date" required value={form.validFrom} onChange={(e) => setForm((p) => ({ ...p, validFrom: e.target.value }))} className="input-field !py-2 !text-body-sm" />
                </div>
                <div>
                  <label className="block text-caption text-logo-white/60 mb-1">Valid Until *</label>
                  <input type="date" required value={form.validUntil} onChange={(e) => setForm((p) => ({ ...p, validUntil: e.target.value }))} className="input-field !py-2 !text-body-sm" />
                </div>
              </div>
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
            <h3 className="text-heading-md font-bold text-logo-white mb-2">Delete Discount?</h3>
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
