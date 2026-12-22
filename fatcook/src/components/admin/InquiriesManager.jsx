import { useState, useEffect, useCallback } from 'react';
import { Loader2, Trash2, AlertCircle, Calendar, Users, Phone, Inbox } from 'lucide-react';
import { fetchAdminInquiries, updateInquiry, deleteInquiry } from '../../utils/api';

const STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'new', label: 'New' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

const STATUS_STYLES = {
  new: 'bg-fatcook-yellow/15 text-fatcook-yellow border-fatcook-yellow/35',
  confirmed: 'bg-green-500/15 text-green-400 border-green-500/30',
  completed: 'bg-white/10 text-logo-white/75 border-white/15',
  cancelled: 'bg-red-500/15 text-red-300 border-red-500/30',
};

export default function InquiriesManager({ onToast }) {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [reloadKey, setReloadKey] = useState(0);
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
    fetchAdminInquiries('all')
      .then((res) => {
        if (!active) return;
        setInquiries(Array.isArray(res?.data) ? res.data : []);
        setError('');
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'Failed to load inquiries');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const filtered = filter === 'all' ? inquiries : inquiries.filter((i) => i.status === filter);
  const newCount = inquiries.filter((i) => i.status === 'new').length;

  const handleStatusChange = async (inq, nextStatus) => {
    try {
      const res = await updateInquiry(inq._id, { status: nextStatus });
      if (res?.data) {
        setInquiries((prev) => prev.map((x) => (x._id === inq._id ? res.data : x)));
      }
      notify(`Marked as ${nextStatus}`, 'info');
    } catch (err) {
      notify(err?.message || 'Failed to update status', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteInquiry(deleteTarget._id);
      setInquiries((prev) => prev.filter((x) => x._id !== deleteTarget._id));
      setDeleteTarget(null);
      notify('Inquiry deleted', 'info');
    } catch (err) {
      notify(err?.message || 'Failed to delete inquiry', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-card border border-white/10 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-caption uppercase tracking-wider text-logo-white/50">Reservations &amp; Inquiries</p>
          <h2 className="text-heading-lg font-bold text-logo-white mt-0.5">
            {newCount} New • {inquiries.length} Total Requests
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-3.5 py-2 text-caption font-semibold border cursor-pointer ${
                filter === f.id
                  ? 'bg-fatcook-yellow text-midnight-black border-fatcook-yellow'
                  : 'bg-white/5 text-logo-white/75 border-white/10 hover:border-fatcook-yellow/40'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="bg-card border border-white/10 rounded-lg py-16 flex flex-col items-center">
          <Loader2 className="w-8 h-8 text-fatcook-yellow animate-spin mb-3" />
          <p className="text-body-sm text-logo-white/60">Loading inquiries...</p>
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
          <Inbox className="w-10 h-10 text-logo-white/30 mx-auto mb-3" />
          <p className="text-body-md text-logo-white/70">No inquiries in this view.</p>
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="space-y-3">
          {filtered.map((inq) => (
            <div key={inq._id} className="bg-card border border-white/10 rounded-lg p-5 space-y-3">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-heading-md font-bold text-logo-white">{inq.customerName}</h3>
                    <span className="px-2.5 py-0.5 bg-white/5 border border-white/10 text-caption uppercase text-logo-white/75">
                      {inq.type.replace('_', ' ')}
                    </span>
                    <span className={`px-2.5 py-0.5 text-caption font-semibold border uppercase ${STATUS_STYLES[inq.status] || STATUS_STYLES.new}`}>
                      {inq.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-caption text-logo-white/65 mt-1.5">
                    <a href={`tel:${inq.phone}`} className="inline-flex items-center gap-1 hover:text-fatcook-yellow">
                      <Phone className="w-3.5 h-3.5 text-fatcook-yellow" /> {inq.phone}
                    </a>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-fatcook-magenta" /> {inq.partySize} Guests
                    </span>
                    {inq.preferredDate && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-fatcook-yellow" />
                        {String(inq.preferredDate).slice(0, 10)} • {inq.preferredTime}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    value={inq.status}
                    onChange={(e) => handleStatusChange(inq, e.target.value)}
                    className="input-field !w-auto !py-1.5 !px-3 !text-caption"
                  >
                    <option value="new" className="bg-midnight-black">New</option>
                    <option value="confirmed" className="bg-midnight-black">Confirmed</option>
                    <option value="completed" className="bg-midnight-black">Completed</option>
                    <option value="cancelled" className="bg-midnight-black">Cancelled</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(inq)}
                    className="p-2 bg-white/5 border border-white/10 text-logo-white/80 hover:text-fatcook-magenta cursor-pointer"
                    aria-label="Delete inquiry"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {inq.message && (
                <p className="text-body-sm text-logo-white/75 bg-white/5 p-3 border border-white/10">
                  {inq.message}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => !deleting && setDeleteTarget(null)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md bg-midnight-black border border-white/15 rounded-lg p-6">
            <h3 className="text-heading-md font-bold text-logo-white mb-2">Delete Inquiry?</h3>
            <p className="text-body-sm text-logo-white/70 mb-6">
              Remove request from {deleteTarget.customerName}?
            </p>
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
