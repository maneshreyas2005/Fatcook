import { useState, useEffect, useCallback } from 'react';
import { Loader2, ArrowUp, ArrowDown, Eye, EyeOff, AlertCircle } from 'lucide-react';
import {
  fetchAdminSectionLayout,
  reorderSectionLayout,
  toggleSectionLayoutEnabled,
} from '../../utils/api';

export default function SectionLayoutManager({ onToast }) {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const notify = useCallback(
    (msg, type = 'success') => {
      if (typeof onToast === 'function') onToast(msg, type);
    },
    [onToast]
  );

  useEffect(() => {
    let active = true;
    fetchAdminSectionLayout()
      .then((res) => {
        if (!active) return;
        setSections(Array.isArray(res?.data) ? res.data : []);
        setError('');
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'Failed to load page layout');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const handleMove = async (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setSections(copy);
    try {
      const res = await reorderSectionLayout(copy.map((s) => s.sectionKey));
      if (Array.isArray(res?.data)) setSections(res.data);
      notify('Homepage section order saved');
    } catch (err) {
      setSections(sections);
      notify(err?.message || 'Failed to reorder sections', 'error');
    }
  };

  const handleToggle = async (section) => {
    try {
      const res = await toggleSectionLayoutEnabled(section.sectionKey);
      if (res?.data) {
        setSections((prev) =>
          prev.map((s) => (s.sectionKey === section.sectionKey ? res.data : s))
        );
      }
      notify(res?.message || 'Section visibility updated', 'info');
    } catch (err) {
      notify(err?.message || 'Failed to toggle visibility', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-card border border-white/10 rounded-lg p-5">
        <p className="text-caption uppercase tracking-wider text-logo-white/50">Homepage Structure</p>
        <h2 className="text-heading-lg font-bold text-logo-white mt-0.5">
          Section Order &amp; Visibility
        </h2>
        <p className="text-body-sm text-logo-white/60 mt-1">
          Reorder sections or temporarily hide any section on the public homepage without touching code.
        </p>
      </div>

      {loading && (
        <div className="bg-card border border-white/10 rounded-lg py-16 flex flex-col items-center">
          <Loader2 className="w-8 h-8 text-fatcook-yellow animate-spin mb-3" />
          <p className="text-body-sm text-logo-white/60">Loading layout configuration...</p>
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

      {!loading && !error && (
        <div className="space-y-2.5">
          {sections.map((sec, idx) => (
            <div
              key={sec.sectionKey}
              className={`bg-card border rounded-lg p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition-colors ${
                sec.isEnabled ? 'border-white/10' : 'border-white/5 opacity-60'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-8 h-8 rounded-md bg-white/5 border border-white/10 flex items-center justify-center text-caption font-bold text-fatcook-yellow shrink-0">
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="text-body-md font-bold text-logo-white truncate">{sec.label}</h3>
                  <p className="text-caption text-logo-white/55 truncate">{sec.description}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggle(sec)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-caption font-semibold border cursor-pointer ${
                    sec.isEnabled
                      ? 'bg-green-500/15 text-green-400 border-green-500/30'
                      : 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30'
                  }`}
                >
                  {sec.isEnabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {sec.isEnabled ? 'Visible' : 'Hidden'}
                </button>
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMove(idx, -1)}
                  className="p-2 bg-white/5 border border-white/10 text-logo-white/75 hover:text-fatcook-yellow disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                  aria-label={`Move ${sec.label} up`}
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={idx === sections.length - 1}
                  onClick={() => handleMove(idx, 1)}
                  className="p-2 bg-white/5 border border-white/10 text-logo-white/75 hover:text-fatcook-yellow disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                  aria-label={`Move ${sec.label} down`}
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
