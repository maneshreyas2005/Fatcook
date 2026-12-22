import { useState, useEffect, useRef } from 'react';
import { Calendar, Tag, Sparkles } from 'lucide-react';
import HorizontalRailControls from './HorizontalRailControls';
import { fetchActiveFestivals, fetchActiveDiscounts } from '../utils/api';

export default function OffersBanner() {
  const [festivals, setFestivals] = useState([]);
  const [discounts, setDiscounts] = useState([]);
  const railRef = useRef(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchActiveFestivals().catch(() => ({ data: [] })),
      fetchActiveDiscounts().catch(() => ({ data: [] })),
    ]).then(([festRes, discRes]) => {
      if (!active) return;
      setFestivals(Array.isArray(festRes?.data) ? festRes.data : []);
      setDiscounts(Array.isArray(discRes?.data) ? discRes.data : []);
    });
    return () => {
      active = false;
    };
  }, []);

  const totalOffers = festivals.length + discounts.length;
  if (totalOffers === 0) return null;

  return (
    <section
      aria-label="Current Offers and Festivals"
      className="bg-midnight-black border-y border-white/10 py-6 overflow-hidden"
    >
      <div className="container-custom space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-caption uppercase tracking-widest text-fatcook-yellow font-semibold">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Special Offers &amp; Celebrations</span>
          </div>
          {totalOffers > 1 && (
            <HorizontalRailControls railRef={railRef} className="!mb-0" label="Scroll offers" />
          )}
        </div>

        <div
          ref={railRef}
          className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-1 -mx-4 px-4 scroll-px-4 sm:-mx-6 sm:px-6 sm:scroll-px-6 lg:mx-0 lg:px-0 lg:scroll-px-0 lg:grid lg:grid-cols-3 lg:gap-4 lg:overflow-visible lg:pb-0"
        >
          {festivals.map((f) => (
            <div
              key={f._id}
              className="p-4 bg-card border border-fatcook-yellow/25 flex items-start gap-3 shrink-0 w-[82vw] max-w-[340px] sm:w-[46vw] sm:max-w-[380px] snap-start lg:w-auto lg:max-w-none"
            >
              <Calendar className="w-5 h-5 text-fatcook-yellow shrink-0 mt-0.5" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-body-sm font-bold text-logo-white">{f.name}</p>
                <p className="text-caption text-logo-white/70 mt-1 line-clamp-2">{f.description}</p>
              </div>
            </div>
          ))}

          {discounts.map((d) => (
            <div
              key={d._id}
              className="p-4 bg-card border border-fatcook-magenta/30 flex items-start gap-3 shrink-0 w-[82vw] max-w-[340px] sm:w-[46vw] sm:max-w-[380px] snap-start lg:w-auto lg:max-w-none"
            >
              <Tag className="w-5 h-5 text-fatcook-magenta shrink-0 mt-0.5" aria-hidden="true" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-body-sm font-bold text-logo-white">{d.name}</span>
                  <span className="px-2 py-0.5 bg-fatcook-yellow text-midnight-black text-[0.6875rem] font-bold">
                    {d.code}
                  </span>
                </div>
                <p className="text-caption text-logo-white/70 mt-1 line-clamp-2">{d.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
