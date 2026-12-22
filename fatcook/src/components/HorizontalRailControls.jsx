import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Compact prev/next scroll buttons for horizontal snap rails on mobile/tablet (< lg).
 */
export default function HorizontalRailControls({ railRef, className = '', label = 'Scroll items' }) {
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const syncScrollState = useCallback(() => {
    const el = railRef?.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, [railRef]);

  useEffect(() => {
    const el = railRef?.current;
    if (!el) return;
    syncScrollState();
    el.addEventListener('scroll', syncScrollState, { passive: true });
    window.addEventListener('resize', syncScrollState);
    return () => {
      el.removeEventListener('scroll', syncScrollState);
      window.removeEventListener('resize', syncScrollState);
    };
  }, [railRef, syncScrollState]);

  const scrollByDirection = (dir) => {
    const el = railRef?.current;
    if (!el) return;
    const distance = Math.max(240, Math.round(el.clientWidth * 0.8));
    el.scrollBy({ left: dir * distance, behavior: 'smooth' });
  };

  return (
    <div className={`flex lg:hidden items-center justify-end gap-2 mb-4 ${className}`} aria-label={label}>
      <button
        type="button"
        onClick={() => scrollByDirection(-1)}
        disabled={!canPrev}
        aria-label="Scroll left"
        className="w-9 h-9 border border-white/15 bg-card flex items-center justify-center text-logo-white hover:border-fatcook-yellow hover:text-fatcook-yellow disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => scrollByDirection(1)}
        disabled={!canNext}
        aria-label="Scroll right"
        className="w-9 h-9 border border-white/15 bg-card flex items-center justify-center text-logo-white hover:border-fatcook-yellow hover:text-fatcook-yellow disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
      >
        <ChevronRight className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
