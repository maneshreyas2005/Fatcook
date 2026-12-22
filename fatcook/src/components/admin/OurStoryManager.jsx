import { useState, useEffect, useCallback } from 'react';
import { Loader2, Save, Plus, Trash2, ArrowUp, ArrowDown, AlertCircle } from 'lucide-react';
import { fetchPublicSectionContent, updateAdminSectionContent } from '../../utils/api';

const STORY_ICONS = ['Heart', 'Users', 'Leaf', 'Award', 'Star', 'Utensils'];

export default function OurStoryManager({ onToast }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [eyebrow, setEyebrow] = useState('OUR STORY');
  const [heading, setHeading] = useState('Good Food Brings People Together.');
  const [subheading, setSubheading] = useState('');
  const [storyPoints, setStoryPoints] = useState([]);
  const [timeline, setTimeline] = useState([]);

  const notify = useCallback(
    (msg, type = 'success') => {
      if (typeof onToast === 'function') onToast(msg, type);
    },
    [onToast]
  );

  useEffect(() => {
    let active = true;
    fetchPublicSectionContent('story')
      .then((res) => {
        if (!active) return;
        const d = res?.data;
        if (d) {
          setEyebrow(d.eyebrow || 'OUR STORY');
          setHeading(d.heading || '');
          setSubheading(d.subheading || '');
          setStoryPoints(
            Array.isArray(d.storyPoints)
              ? [...d.storyPoints].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
              : []
          );
          setTimeline(
            Array.isArray(d.timeline)
              ? [...d.timeline].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
              : []
          );
        }
        setError('');
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        if (err?.status === 404) {
          setError('');
        } else {
          setError(err?.message || 'Failed to load Our Story');
        }
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const moveItem = (list, setList, index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    const copy = [...list];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setList(copy.map((item, idx) => ({ ...item, order: idx })));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateAdminSectionContent('story', {
        eyebrow: eyebrow.trim(),
        heading: heading.trim(),
        subheading: subheading.trim(),
        storyPoints: storyPoints
          .filter((p) => p.title.trim() && p.description.trim())
          .map((p, idx) => ({ ...p, order: idx })),
        timeline: timeline
          .filter((t) => t.year.trim() && t.title.trim() && t.detail.trim())
          .map((t, idx) => ({ ...t, order: idx })),
      });
      notify('Our Story & Timeline saved');
    } catch (err) {
      notify(err?.message || 'Failed to save Our Story', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-card border border-white/10 rounded-lg py-16 flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 text-fatcook-yellow animate-spin mb-3" />
        <p className="text-body-sm text-logo-white/60">Loading Our Story & Timeline...</p>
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
          <p className="text-caption uppercase tracking-wider text-logo-white/50">Our Story & Timeline</p>
          <h2 className="text-heading-lg font-bold text-logo-white mt-0.5">
            {storyPoints.length} Value Cards • {timeline.length} Milestones
          </h2>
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

      {/* Section Header */}
      <div className="bg-card border border-white/10 rounded-lg p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-caption text-logo-white/70 mb-1.5">Eyebrow</label>
            <input
              type="text"
              value={eyebrow}
              onChange={(e) => setEyebrow(e.target.value)}
              className="input-field !py-2.5 !text-body-sm"
            />
          </div>
          <div>
            <label className="block text-caption text-logo-white/70 mb-1.5">Heading</label>
            <input
              type="text"
              required
              value={heading}
              onChange={(e) => setHeading(e.target.value)}
              className="input-field !py-2.5 !text-body-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-caption text-logo-white/70 mb-1.5">Subheading</label>
          <textarea
            rows={2}
            value={subheading}
            onChange={(e) => setSubheading(e.target.value)}
            className="input-field !py-2.5 !text-body-sm resize-none"
          />
        </div>
      </div>

      {/* Story Value Cards */}
      <div className="bg-card border border-white/10 rounded-lg p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-heading-md font-semibold text-logo-white">Story Value Cards</h3>
          <button
            type="button"
            onClick={() =>
              setStoryPoints((prev) => [
                ...prev,
                { icon: 'Heart', title: '', description: '', order: prev.length },
              ])
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/5 border border-white/15 text-caption font-semibold text-logo-white hover:border-fatcook-yellow cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Value Card
          </button>
        </div>

        <div className="space-y-4">
          {storyPoints.map((pt, idx) => (
            <div key={pt._id || idx} className="p-4 bg-white/5 border border-white/10 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-caption font-semibold text-fatcook-yellow">Card {idx + 1}</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(storyPoints, setStoryPoints, idx, -1)}
                    className="p-1.5 bg-white/5 border border-white/10 text-logo-white/70 hover:text-fatcook-yellow disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === storyPoints.length - 1}
                    onClick={() => moveItem(storyPoints, setStoryPoints, idx, 1)}
                    className="p-1.5 bg-white/5 border border-white/10 text-logo-white/70 hover:text-fatcook-yellow disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setStoryPoints((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1.5 bg-white/5 border border-white/10 text-logo-white/70 hover:text-fatcook-magenta cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="grid sm:grid-cols-[160px_1fr] gap-3">
                <select
                  value={pt.icon || 'Heart'}
                  onChange={(e) =>
                    setStoryPoints((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, icon: e.target.value } : item))
                    )
                  }
                  className="input-field !py-2 !text-body-sm"
                >
                  {STORY_ICONS.map((ic) => (
                    <option key={ic} value={ic} className="bg-midnight-black">
                      {ic}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={pt.title}
                  onChange={(e) =>
                    setStoryPoints((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item))
                    )
                  }
                  placeholder="Card title"
                  className="input-field !py-2 !text-body-sm"
                />
              </div>
              <textarea
                rows={2}
                required
                value={pt.description}
                onChange={(e) =>
                  setStoryPoints((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, description: e.target.value } : item))
                  )
                }
                placeholder="Card description"
                className="input-field !py-2 !text-body-sm resize-none"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Journey Timeline */}
      <div className="bg-card border border-white/10 rounded-lg p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-heading-md font-semibold text-logo-white">Journey Timeline Milestones</h3>
          <button
            type="button"
            onClick={() =>
              setTimeline((prev) => [...prev, { year: '', title: '', detail: '', order: prev.length }])
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/5 border border-white/15 text-caption font-semibold text-logo-white hover:border-fatcook-yellow cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Milestone
          </button>
        </div>

        <div className="space-y-4">
          {timeline.map((item, idx) => (
            <div key={item._id || idx} className="p-4 bg-white/5 border border-white/10 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-caption font-semibold text-fatcook-magenta">Milestone {idx + 1}</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(timeline, setTimeline, idx, -1)}
                    className="p-1.5 bg-white/5 border border-white/10 text-logo-white/70 hover:text-fatcook-yellow disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === timeline.length - 1}
                    onClick={() => moveItem(timeline, setTimeline, idx, 1)}
                    className="p-1.5 bg-white/5 border border-white/10 text-logo-white/70 hover:text-fatcook-yellow disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTimeline((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1.5 bg-white/5 border border-white/10 text-logo-white/70 hover:text-fatcook-magenta cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="grid sm:grid-cols-[140px_1fr] gap-3">
                <input
                  type="text"
                  required
                  value={item.year}
                  onChange={(e) =>
                    setTimeline((prev) =>
                      prev.map((m, i) => (i === idx ? { ...m, year: e.target.value } : m))
                    )
                  }
                  placeholder="2026"
                  className="input-field !py-2 !text-body-sm"
                />
                <input
                  type="text"
                  required
                  value={item.title}
                  onChange={(e) =>
                    setTimeline((prev) =>
                      prev.map((m, i) => (i === idx ? { ...m, title: e.target.value } : m))
                    )
                  }
                  placeholder="Milestone title"
                  className="input-field !py-2 !text-body-sm"
                />
              </div>
              <textarea
                rows={2}
                required
                value={item.detail}
                onChange={(e) =>
                  setTimeline((prev) =>
                    prev.map((m, i) => (i === idx ? { ...m, detail: e.target.value } : m))
                  )
                }
                placeholder="Milestone details"
                className="input-field !py-2 !text-body-sm resize-none"
              />
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}
