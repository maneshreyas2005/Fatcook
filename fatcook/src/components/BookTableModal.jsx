import { useState, useEffect } from 'react';
import { X, Loader2, Calendar, Users, Phone, CheckCircle2 } from 'lucide-react';
import { submitInquiry } from '../utils/api';

export default function BookTableModal({ isOpen, onClose }) {
  const [form, setForm] = useState({
    type: 'reservation',
    customerName: '',
    phone: '',
    email: '',
    partySize: '4',
    preferredDate: '',
    preferredTime: 'Dinner (7:00 PM – 11:00 PM)',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      const res = await submitInquiry({
        ...form,
        partySize: Number(form.partySize) || 2,
      });
      setSuccessMsg(res?.message || 'Reservation request received!');
      setForm({
        type: 'reservation',
        customerName: '',
        phone: '',
        email: '',
        partySize: '4',
        preferredDate: '',
        preferredTime: 'Dinner (7:00 PM – 11:00 PM)',
        message: '',
      });
    } catch (err) {
      setError(err?.message || 'Unable to submit request. Please call us directly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
      onClick={() => !submitting && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label="Book a Table"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-3rem)] bg-midnight-black border border-white/15 rounded-lg flex flex-col overflow-hidden shadow-2xl"
      >
        <div className="shrink-0 px-5 sm:px-6 py-4 border-b border-white/10 flex items-center justify-between gap-3">
          <div>
            <p className="text-[0.6875rem] font-semibold uppercase tracking-widest text-fatcook-yellow">
              Reservations &amp; Inquiries
            </p>
            <h3 className="text-heading-md font-bold text-logo-white">Book a Table at Fatcook</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-logo-white/60 hover:text-logo-white cursor-pointer shrink-0"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-4">
          {successMsg && (
            <div className="p-3.5 bg-green-500/15 border border-green-500/30 text-green-300 text-body-sm flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}
          {error && (
            <div className="p-3 bg-fatcook-magenta/10 border border-fatcook-magenta/40 text-fatcook-magenta text-body-sm">
              {error}
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-caption text-logo-white/70 mb-1">Inquiry Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
                className="input-field !py-2.5 !text-body-sm"
              >
                <option value="reservation" className="bg-midnight-black">Table Reservation</option>
                <option value="private_dining" className="bg-midnight-black">Private Dining / Celebration</option>
                <option value="catering" className="bg-midnight-black">Catering Inquiry</option>
                <option value="general" className="bg-midnight-black">General Question</option>
              </select>
            </div>
            <div>
              <label className="block text-caption text-logo-white/70 mb-1">Party Size</label>
              <div className="relative">
                <Users className="w-4 h-4 text-logo-white/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={form.partySize}
                  onChange={(e) => setForm((p) => ({ ...p, partySize: e.target.value }))}
                  className="input-field !pl-9 !py-2.5 !text-body-sm"
                />
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-caption text-logo-white/70 mb-1">Your Name *</label>
              <input
                type="text"
                required
                value={form.customerName}
                onChange={(e) => setForm((p) => ({ ...p, customerName: e.target.value }))}
                placeholder="Full name"
                className="input-field !py-2.5 !text-body-sm"
              />
            </div>
            <div>
              <label className="block text-caption text-logo-white/70 mb-1">Phone Number *</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-logo-white/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="+91 98765 43210"
                  className="input-field !pl-9 !py-2.5 !text-body-sm"
                />
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-caption text-logo-white/70 mb-1">Preferred Date</label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-logo-white/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  value={form.preferredDate}
                  onChange={(e) => setForm((p) => ({ ...p, preferredDate: e.target.value }))}
                  className="input-field !pl-9 !py-2.5 !text-body-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-caption text-logo-white/70 mb-1">Dining Slot</label>
              <select
                value={form.preferredTime}
                onChange={(e) => setForm((p) => ({ ...p, preferredTime: e.target.value }))}
                className="input-field !py-2.5 !text-body-sm"
              >
                <option value="Lunch (12:00 PM – 3:30 PM)" className="bg-midnight-black">Lunch (12:00 PM – 3:30 PM)</option>
                <option value="Dinner (7:00 PM – 11:00 PM)" className="bg-midnight-black">Dinner (7:00 PM – 11:00 PM)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-caption text-logo-white/70 mb-1">Special Requests (Jain / Occasion / Seating)</label>
            <textarea
              rows={2}
              value={form.message}
              onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
              placeholder="Birthday setup, Jain preference, high chair..."
              className="input-field !py-2.5 !text-body-sm resize-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 border border-white/20 text-logo-white text-body-sm font-semibold cursor-pointer"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-fatcook-yellow text-midnight-black text-body-sm font-semibold hover:bg-logo-white transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Request Table
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
