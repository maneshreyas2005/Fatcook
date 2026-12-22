import { useState, useEffect, useCallback } from 'react';
import { Loader2, Save, Plus, Trash2, AlertCircle } from 'lucide-react';
import { fetchAdminSettings, updateAdminSettings } from '../../utils/api';

const FEATURE_ICONS = ['Utensils', 'Truck', 'Globe', 'Star', 'Clock', 'MapPin', 'Phone'];

export default function VisitUsManager({ onToast }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [address, setAddress] = useState({
    line1: '',
    line2: '',
    city: '',
    state: '',
    pincode: '',
    googleMapsUrl: '',
    googleMapsEmbedUrl: '',
  });
  const [hours, setHours] = useState({
    lunch: { open: '12:00 PM', close: '3:30 PM' },
    dinner: { open: '7:00 PM', close: '11:00 PM' },
    note: 'Open 7 days a week',
  });
  const [phones, setPhones] = useState(['']);
  const [email, setEmail] = useState('hello@fatcook.in');
  const [whatsappNumber, setWhatsappNumber] = useState('7276007766');
  const [platformLinks, setPlatformLinks] = useState({ zomato: '', swiggy: '' });
  const [visitFeatures, setVisitFeatures] = useState([]);

  const notify = useCallback(
    (msg, type = 'success') => {
      if (typeof onToast === 'function') onToast(msg, type);
    },
    [onToast]
  );

  useEffect(() => {
    let active = true;
    fetchAdminSettings()
      .then((res) => {
        if (!active) return;
        const d = res?.data;
        if (d) {
          setAddress({
            line1: d.address?.line1 || '',
            line2: d.address?.line2 || '',
            city: d.address?.city || '',
            state: d.address?.state || '',
            pincode: d.address?.pincode || '',
            googleMapsUrl: d.address?.googleMapsUrl || '',
            googleMapsEmbedUrl: d.address?.googleMapsEmbedUrl || '',
          });
          setHours({
            lunch: {
              open: d.hours?.lunch?.open || '12:00 PM',
              close: d.hours?.lunch?.close || '3:30 PM',
            },
            dinner: {
              open: d.hours?.dinner?.open || '7:00 PM',
              close: d.hours?.dinner?.close || '11:00 PM',
            },
            note: d.hours?.note || 'Open 7 days a week',
          });
          setPhones(
            Array.isArray(d.phoneNumbers) && d.phoneNumbers.length > 0
              ? d.phoneNumbers.map((p) => p.number || '').filter(Boolean)
              : ['7276007766', '9158287274']
          );
          setEmail(d.email || 'hello@fatcook.in');
          setWhatsappNumber(d.whatsappNumber || '7276007766');
          setPlatformLinks({
            zomato: d.platformLinks?.zomato || '',
            swiggy: d.platformLinks?.swiggy || '',
          });
          setVisitFeatures(Array.isArray(d.visitFeatures) ? d.visitFeatures : []);
        }
        setError('');
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'Failed to load Visit Us settings');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateAdminSettings({
        address,
        hours,
        phoneNumbers: phones
          .map((n) => n.trim())
          .filter(Boolean)
          .map((number, idx) => ({ number, label: idx === 0 ? 'Primary' : `Line ${idx + 1}` })),
        email: email.trim(),
        whatsappNumber: whatsappNumber.trim(),
        platformLinks,
        visitFeatures: visitFeatures.filter((f) => f.title.trim() && f.description.trim()),
      });
      notify('Visit Us details saved');
    } catch (err) {
      notify(err?.message || 'Failed to save Visit Us details', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-card border border-white/10 rounded-lg py-16 flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 text-fatcook-yellow animate-spin mb-3" />
        <p className="text-body-sm text-logo-white/60">Loading Visit Us details...</p>
      </div>
    );
  }

  if (error) {
    return (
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
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="bg-card border border-white/10 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-caption uppercase tracking-wider text-logo-white/50">Visit Us</p>
          <h2 className="text-heading-lg font-bold text-logo-white mt-0.5">Location, Hours & Contact</h2>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 h-11 px-6 bg-fatcook-yellow text-midnight-black font-semibold text-body-sm hover:bg-logo-white transition-colors disabled:opacity-60 cursor-pointer"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Changes
        </button>
      </div>

      {/* Address & Google Maps */}
      <div className="bg-card border border-white/10 rounded-lg p-6 space-y-4">
        <h3 className="text-heading-md font-semibold text-logo-white">Address & Map</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <input
            type="text"
            value={address.line1}
            onChange={(e) => setAddress((a) => ({ ...a, line1: e.target.value }))}
            placeholder="Address Line 1"
            className="input-field !py-2.5 !text-body-sm"
          />
          <input
            type="text"
            value={address.line2}
            onChange={(e) => setAddress((a) => ({ ...a, line2: e.target.value }))}
            placeholder="Address Line 2 (Landmark)"
            className="input-field !py-2.5 !text-body-sm"
          />
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          <input
            type="text"
            value={address.city}
            onChange={(e) => setAddress((a) => ({ ...a, city: e.target.value }))}
            placeholder="City"
            className="input-field !py-2.5 !text-body-sm"
          />
          <input
            type="text"
            value={address.state}
            onChange={(e) => setAddress((a) => ({ ...a, state: e.target.value }))}
            placeholder="State"
            className="input-field !py-2.5 !text-body-sm"
          />
          <input
            type="text"
            value={address.pincode}
            onChange={(e) => setAddress((a) => ({ ...a, pincode: e.target.value }))}
            placeholder="Pincode"
            className="input-field !py-2.5 !text-body-sm"
          />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-caption text-logo-white/70 mb-1.5">Google Maps Link (Get Directions)</label>
            <input
              type="url"
              value={address.googleMapsUrl}
              onChange={(e) => setAddress((a) => ({ ...a, googleMapsUrl: e.target.value }))}
              placeholder="https://maps.app.goo.gl/..."
              className="input-field !py-2.5 !text-body-sm"
            />
          </div>
          <div>
            <label className="block text-caption text-logo-white/70 mb-1.5">Google Maps Embed URL (iframe src)</label>
            <input
              type="url"
              value={address.googleMapsEmbedUrl}
              onChange={(e) => setAddress((a) => ({ ...a, googleMapsEmbedUrl: e.target.value }))}
              placeholder="https://www.google.com/maps/embed?..."
              className="input-field !py-2.5 !text-body-sm"
            />
          </div>
        </div>
      </div>

      {/* Opening Hours */}
      <div className="bg-card border border-white/10 rounded-lg p-6 space-y-4">
        <h3 className="text-heading-md font-semibold text-logo-white">Opening Hours</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="block text-caption text-logo-white/70 mb-1.5">Lunch Open</label>
            <input
              type="text"
              value={hours.lunch.open}
              onChange={(e) => setHours((h) => ({ ...h, lunch: { ...h.lunch, open: e.target.value } }))}
              className="input-field !py-2 !text-body-sm"
            />
          </div>
          <div>
            <label className="block text-caption text-logo-white/70 mb-1.5">Lunch Close</label>
            <input
              type="text"
              value={hours.lunch.close}
              onChange={(e) => setHours((h) => ({ ...h, lunch: { ...h.lunch, close: e.target.value } }))}
              className="input-field !py-2 !text-body-sm"
            />
          </div>
          <div>
            <label className="block text-caption text-logo-white/70 mb-1.5">Dinner Open</label>
            <input
              type="text"
              value={hours.dinner.open}
              onChange={(e) => setHours((h) => ({ ...h, dinner: { ...h.dinner, open: e.target.value } }))}
              className="input-field !py-2 !text-body-sm"
            />
          </div>
          <div>
            <label className="block text-caption text-logo-white/70 mb-1.5">Dinner Close</label>
            <input
              type="text"
              value={hours.dinner.close}
              onChange={(e) => setHours((h) => ({ ...h, dinner: { ...h.dinner, close: e.target.value } }))}
              className="input-field !py-2 !text-body-sm"
            />
          </div>
          <div>
            <label className="block text-caption text-logo-white/70 mb-1.5">Hours Note</label>
            <input
              type="text"
              value={hours.note}
              onChange={(e) => setHours((h) => ({ ...h, note: e.target.value }))}
              className="input-field !py-2 !text-body-sm"
            />
          </div>
        </div>
      </div>

      {/* Contact & Ordering Links */}
      <div className="bg-card border border-white/10 rounded-lg p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-heading-md font-semibold text-logo-white">Phones, WhatsApp & Platforms</h3>
          <button
            type="button"
            onClick={() => setPhones((p) => [...p, ''])}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/5 border border-white/15 text-caption font-semibold text-logo-white hover:border-fatcook-yellow cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Phone
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          {phones.map((num, idx) => (
            <div key={idx} className="flex gap-2">
              <input
                type="text"
                value={num}
                onChange={(e) =>
                  setPhones((prev) => prev.map((item, i) => (i === idx ? e.target.value : item)))
                }
                placeholder="10-digit phone number"
                className="input-field flex-1 !py-2 !text-body-sm"
              />
              {phones.length > 1 && (
                <button
                  type="button"
                  onClick={() => setPhones((prev) => prev.filter((_, i) => i !== idx))}
                  className="p-2 bg-white/5 border border-white/10 text-logo-white/70 hover:text-fatcook-magenta cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          <div>
            <label className="block text-caption text-logo-white/70 mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field !py-2 !text-body-sm"
            />
          </div>
          <div>
            <label className="block text-caption text-logo-white/70 mb-1.5">WhatsApp Number</label>
            <input
              type="text"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="7276007766"
              className="input-field !py-2 !text-body-sm"
            />
          </div>
          <div>
            <label className="block text-caption text-logo-white/70 mb-1.5">Zomato URL</label>
            <input
              type="url"
              value={platformLinks.zomato}
              onChange={(e) => setPlatformLinks((p) => ({ ...p, zomato: e.target.value }))}
              className="input-field !py-2 !text-body-sm"
            />
          </div>
          <div>
            <label className="block text-caption text-logo-white/70 mb-1.5">Swiggy URL</label>
            <input
              type="url"
              value={platformLinks.swiggy}
              onChange={(e) => setPlatformLinks((p) => ({ ...p, swiggy: e.target.value }))}
              className="input-field !py-2 !text-body-sm"
            />
          </div>
        </div>
      </div>

      {/* Why Choose Fatcook Feature Cards */}
      <div className="bg-card border border-white/10 rounded-lg p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-heading-md font-semibold text-logo-white">Why Choose Fatcook Cards</h3>
          <button
            type="button"
            onClick={() =>
              setVisitFeatures((prev) => [...prev, { icon: 'Utensils', title: '', description: '' }])
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/5 border border-white/15 text-caption font-semibold text-logo-white hover:border-fatcook-yellow cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Feature
          </button>
        </div>

        <div className="space-y-3">
          {visitFeatures.map((feat, idx) => (
            <div key={idx} className="grid sm:grid-cols-[140px_200px_1fr_auto] gap-2 items-center">
              <select
                value={feat.icon || 'Utensils'}
                onChange={(e) =>
                  setVisitFeatures((prev) =>
                    prev.map((f, i) => (i === idx ? { ...f, icon: e.target.value } : f))
                  )
                }
                className="input-field !py-2 !text-body-sm"
              >
                {FEATURE_ICONS.map((ic) => (
                  <option key={ic} value={ic} className="bg-midnight-black">
                    {ic}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={feat.title}
                onChange={(e) =>
                  setVisitFeatures((prev) =>
                    prev.map((f, i) => (i === idx ? { ...f, title: e.target.value } : f))
                  )
                }
                placeholder="Title (e.g. Dine In)"
                className="input-field !py-2 !text-body-sm"
              />
              <input
                type="text"
                value={feat.description}
                onChange={(e) =>
                  setVisitFeatures((prev) =>
                    prev.map((f, i) => (i === idx ? { ...f, description: e.target.value } : f))
                  )
                }
                placeholder="Short description"
                className="input-field !py-2 !text-body-sm"
              />
              <button
                type="button"
                onClick={() => setVisitFeatures((prev) => prev.filter((_, i) => i !== idx))}
                className="p-2 bg-white/5 border border-white/10 text-logo-white/70 hover:text-fatcook-magenta cursor-pointer"
                aria-label="Remove feature"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}
