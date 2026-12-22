import { useState, useEffect, useCallback } from 'react';
import { Loader2, Save, Plus, Trash2, Upload, AlertCircle } from 'lucide-react';
import { fetchPublicSectionContent, updateAdminSectionContent } from '../../utils/api';

const BADGE_COLORS = [
  { value: 'fatcook-yellow', label: 'Yellow' },
  { value: 'fatcook-magenta', label: 'Magenta' },
  { value: 'warm-amber', label: 'Warm Amber' },
  { value: 'deep-olive', label: 'Deep Olive' },
];

export default function BrandIntroManager({ onToast }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [eyebrow, setEyebrow] = useState('BRAND INTRODUCTION');
  const [heading, setHeading] = useState('More Than Just a Meal.');
  const [paragraphs, setParagraphs] = useState(['']);
  const [badges, setBadges] = useState([{ label: 'Pure Vegetarian', color: 'fatcook-yellow' }]);
  const [statValue, setStatValue] = useState('8+');
  const [statLabel, setStatLabel] = useState('Years of Service');
  const [imageUrl, setImageUrl] = useState('');
  const [imageAlt, setImageAlt] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  const notify = useCallback(
    (msg, type = 'success') => {
      if (typeof onToast === 'function') onToast(msg, type);
    },
    [onToast]
  );

  useEffect(() => {
    let active = true;
    fetchPublicSectionContent('brand')
      .then((res) => {
        if (!active) return;
        const d = res?.data;
        if (d) {
          setEyebrow(d.eyebrow || '');
          setHeading(d.heading || '');
          setParagraphs(Array.isArray(d.paragraphs) && d.paragraphs.length > 0 ? d.paragraphs : ['']);
          setBadges(Array.isArray(d.badges) && d.badges.length > 0 ? d.badges : []);
          setStatValue(d.stat?.value || '');
          setStatLabel(d.stat?.label || '');
          setImageUrl(d.imageUrl || '');
          setImageAlt(d.imageAlt || '');
          setImagePreview(d.imageUrl || '');
        }
        setError('');
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        if (err?.status === 404) {
          setError('');
        } else {
          setError(err?.message || 'Failed to load Brand Introduction');
        }
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('eyebrow', eyebrow);
      fd.append('heading', heading);
      fd.append('paragraphs', JSON.stringify(paragraphs.map((p) => p.trim()).filter(Boolean)));
      fd.append('badges', JSON.stringify(badges.filter((b) => b.label.trim())));
      fd.append('stat', JSON.stringify({ value: statValue.trim(), label: statLabel.trim() }));
      fd.append('imageAlt', imageAlt.trim());
      if (imageFile) {
        fd.append('image', imageFile);
      } else {
        fd.append('imageUrl', imageUrl.trim());
      }

      const res = await updateAdminSectionContent('brand', fd);
      if (res?.data?.imageUrl) {
        setImageUrl(res.data.imageUrl);
        setImagePreview(res.data.imageUrl);
      }
      setImageFile(null);
      notify('Brand Introduction saved');
    } catch (err) {
      notify(err?.message || 'Failed to save Brand Introduction', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-card border border-white/10 rounded-lg py-16 flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 text-fatcook-yellow animate-spin mb-3" />
        <p className="text-body-sm text-logo-white/60">Loading Brand Introduction...</p>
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
          <p className="text-caption uppercase tracking-wider text-logo-white/50">Brand Introduction</p>
          <h2 className="text-heading-lg font-bold text-logo-white mt-0.5">About Section Content</h2>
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

      {/* Headings */}
      <div className="bg-card border border-white/10 rounded-lg p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-caption text-logo-white/70 mb-1.5">Eyebrow Label</label>
            <input
              type="text"
              value={eyebrow}
              onChange={(e) => setEyebrow(e.target.value)}
              className="input-field !py-2.5 !text-body-sm"
            />
          </div>
          <div>
            <label className="block text-caption text-logo-white/70 mb-1.5">Section Heading</label>
            <input
              type="text"
              required
              value={heading}
              onChange={(e) => setHeading(e.target.value)}
              className="input-field !py-2.5 !text-body-sm"
            />
          </div>
        </div>

        {/* Stat Card */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-caption text-logo-white/70 mb-1.5">Stat Highlight Value</label>
            <input
              type="text"
              value={statValue}
              onChange={(e) => setStatValue(e.target.value)}
              placeholder="8+"
              className="input-field !py-2.5 !text-body-sm"
            />
          </div>
          <div>
            <label className="block text-caption text-logo-white/70 mb-1.5">Stat Label</label>
            <input
              type="text"
              value={statLabel}
              onChange={(e) => setStatLabel(e.target.value)}
              placeholder="Years of Service"
              className="input-field !py-2.5 !text-body-sm"
            />
          </div>
        </div>
      </div>

      {/* Image */}
      <div className="bg-card border border-white/10 rounded-lg p-6 grid sm:grid-cols-[200px_1fr] gap-5 items-start">
        <div className="aspect-[4/5] w-full bg-midnight-black border border-white/10 overflow-hidden flex items-center justify-center">
          {imagePreview ? (
            <img src={imagePreview} alt={imageAlt || 'Brand'} className="w-full h-full object-cover" />
          ) : (
            <Upload className="w-6 h-6 text-logo-white/30" />
          )}
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-caption text-logo-white/70 mb-1.5">Upload New Image</label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleFileChange}
              className="block w-full text-body-sm text-logo-white/75 file:mr-3 file:py-2 file:px-3.5 file:border-0 file:bg-white/10 file:text-logo-white file:text-caption file:font-semibold hover:file:bg-fatcook-yellow hover:file:text-midnight-black file:cursor-pointer"
            />
          </div>
          <div>
            <label className="block text-caption text-logo-white/70 mb-1.5">Or Image URL</label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => {
                setImageUrl(e.target.value);
                if (!imageFile) setImagePreview(e.target.value.trim());
              }}
              className="input-field !py-2 !text-body-sm"
            />
          </div>
          <div>
            <label className="block text-caption text-logo-white/70 mb-1.5">Image Alt Text</label>
            <input
              type="text"
              value={imageAlt}
              onChange={(e) => setImageAlt(e.target.value)}
              className="input-field !py-2 !text-body-sm"
            />
          </div>
        </div>
      </div>

      {/* Paragraphs */}
      <div className="bg-card border border-white/10 rounded-lg p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-heading-md font-semibold text-logo-white">Story Paragraphs</h3>
          <button
            type="button"
            onClick={() => setParagraphs((p) => [...p, ''])}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/5 border border-white/15 text-caption font-semibold text-logo-white hover:border-fatcook-yellow cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Paragraph
          </button>
        </div>
        {paragraphs.map((text, idx) => (
          <div key={idx} className="flex gap-2 items-start">
            <textarea
              rows={3}
              value={text}
              onChange={(e) =>
                setParagraphs((prev) => prev.map((item, i) => (i === idx ? e.target.value : item)))
              }
              className="input-field flex-1 !py-2.5 !text-body-sm resize-none"
            />
            {paragraphs.length > 1 && (
              <button
                type="button"
                onClick={() => setParagraphs((prev) => prev.filter((_, i) => i !== idx))}
                className="p-2.5 bg-white/5 border border-white/10 text-logo-white/70 hover:text-fatcook-magenta cursor-pointer"
                aria-label="Remove paragraph"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Philosophy Badges */}
      <div className="bg-card border border-white/10 rounded-lg p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-heading-md font-semibold text-logo-white">Philosophy Badges</h3>
          <button
            type="button"
            onClick={() => setBadges((b) => [...b, { label: '', color: 'fatcook-yellow' }])}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/5 border border-white/15 text-caption font-semibold text-logo-white hover:border-fatcook-yellow cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Badge
          </button>
        </div>
        <div className="space-y-3">
          {badges.map((badge, idx) => (
            <div key={idx} className="grid sm:grid-cols-[1fr_180px_auto] gap-2 items-center">
              <input
                type="text"
                value={badge.label}
                onChange={(e) =>
                  setBadges((prev) => prev.map((b, i) => (i === idx ? { ...b, label: e.target.value } : b)))
                }
                placeholder="Badge label (e.g. Pure Vegetarian)"
                className="input-field !py-2 !text-body-sm"
              />
              <select
                value={badge.color}
                onChange={(e) =>
                  setBadges((prev) => prev.map((b, i) => (i === idx ? { ...b, color: e.target.value } : b)))
                }
                className="input-field !py-2 !text-body-sm"
              >
                {BADGE_COLORS.map((c) => (
                  <option key={c.value} value={c.value} className="bg-midnight-black">
                    {c.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setBadges((prev) => prev.filter((_, i) => i !== idx))}
                className="p-2 bg-white/5 border border-white/10 text-logo-white/70 hover:text-fatcook-magenta cursor-pointer"
                aria-label="Remove badge"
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
