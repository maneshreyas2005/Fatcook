import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { Star, ArrowRight, Loader2, Search, AlertCircle, X } from 'lucide-react';
import NoiseOverlay from './NoiseOverlay';
import HorizontalRailControls from './HorizontalRailControls';
import { fetchPublicSignatureDishes } from '../utils/api';

const DESKTOP_ASPECT_MAP = {
  'aspect-[4/3]': 'lg:aspect-[4/3]',
  'aspect-[4/5]': 'lg:aspect-[4/5]',
  'aspect-[3/4]': 'lg:aspect-[3/4]',
  'aspect-square': 'lg:aspect-square',
  'aspect-[3/2]': 'lg:aspect-[3/2]',
  'aspect-[16/10]': 'lg:aspect-[16/10]',
};

export default function SignatureDishes() {
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedDish, setSelectedDish] = useState(null);
  const railRef = useRef(null);

  const handleRetry = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;

    fetchPublicSignatureDishes()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : [];
        setDishes(list);
        setError(null);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        console.error('Error fetching signature dishes:', err);
        setError('Failed to load signature dishes. Please try again.');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  return (
    <section id="signature-dishes" className="section-padding bg-midnight-black relative overflow-hidden">
      <NoiseOverlay />
      <div className="container-custom relative z-10">
        {/* Section Header */}
        <motion.div
          className="text-center max-w-3xl mx-auto mb-12 lg:mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <p className="eyebrow-text">SIGNATURE DISHES</p>
          <h2 className="section-heading mb-4">Made to Be Remembered.</h2>
          <p className="section-subheading mx-auto">
            Dishes that define the Fatcook experience — each crafted to leave a lasting impression.
          </p>
        </motion.div>

        {/* Loading State */}
        {loading && (
          <div className="min-h-[320px] flex flex-col items-center justify-center text-center py-12">
            <Loader2 className="w-10 h-10 text-fatcook-yellow mb-3 animate-spin" aria-hidden="true" />
            <p className="text-body-md text-logo-white/60">Loading signature dishes...</p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="min-h-[280px] flex flex-col items-center justify-center text-center py-12">
            <AlertCircle className="w-10 h-10 text-fatcook-magenta mb-3" aria-hidden="true" />
            <p className="text-body-md text-logo-white/75 mb-5">{error}</p>
            <button
              type="button"
              onClick={handleRetry}
              className="btn-primary inline-flex cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && dishes.length === 0 && (
          <div className="min-h-[240px] flex flex-col items-center justify-center text-center py-12 text-logo-white/60">
            <Search className="w-10 h-10 text-fatcook-yellow/70 mb-3" aria-hidden="true" />
            <p className="text-body-md">No signature dishes published yet.</p>
          </div>
        )}

        {/* Mobile & Tablet Horizontal Rail / Desktop Pinterest Masonry */}
        {!loading && !error && dishes.length > 0 && (
          <>
            {dishes.length > 1 && (
              <HorizontalRailControls railRef={railRef} label="Scroll signature dishes" />
            )}
            <div
              ref={railRef}
              className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2 -mx-4 px-4 scroll-px-4 sm:-mx-6 sm:px-6 sm:scroll-px-6 lg:mx-0 lg:px-0 lg:scroll-px-0 lg:block lg:columns-3 lg:gap-6 lg:overflow-visible lg:pb-0"
            >
              {dishes.map((dish, index) => {
                const dishId = dish._id || dish.id;
                const desktopAspect = DESKTOP_ASPECT_MAP[dish.aspectClass] || 'lg:aspect-[4/3]';
                const priceDisplay = typeof dish.price === 'number' && dish.price > 0 ? `₹${dish.price}` : null;
                const tags = Array.isArray(dish.tags) ? dish.tags : [];
                const isAvailable = dish.isAvailable !== false;

                return (
                  <motion.article
                    key={dishId}
                    className={`dish-card group shrink-0 w-[80vw] max-w-[320px] sm:w-[46vw] sm:max-w-[360px] snap-start flex flex-col lg:w-full lg:max-w-none lg:inline-block lg:break-inside-avoid lg:mb-6 lg:align-top ${!isAvailable ? 'opacity-80' : ''
                      }`}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.5, delay: index * 0.08 }}
                  >
                    {/* Uniform 4:3 on mobile/tablet rail; varied aspect ratios on desktop masonry */}
                    <div className={`image-container relative w-full aspect-[4/3] ${desktopAspect}`}>
                    <img
                      src={dish.imageUrl || dish.image}
                      alt={dish.name}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-midnight-black/70 via-transparent to-midnight-black/20 pointer-events-none" />

                    {/* Cuisine / Category Tags */}
                    {tags.length > 0 && (
                      <div className="absolute top-3 left-3 right-3 flex flex-wrap gap-1.5">
                        {tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-1 bg-midnight-black/65 backdrop-blur-sm text-[0.7rem] font-medium text-logo-white border border-white/15 leading-none"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Dietary Badges */}
                    <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex flex-wrap gap-1.5">
                        {dish.isVegetarian && (
                          <span className="px-2.5 py-1 bg-fatcook-yellow text-midnight-black text-[0.7rem] font-semibold leading-none">
                            Vegetarian
                          </span>
                        )}
                        {dish.isJain && (
                          <span className="px-2.5 py-1 bg-fatcook-magenta text-logo-white text-[0.7rem] font-semibold leading-none">
                            Jain Friendly
                          </span>
                        )}
                      </div>

                      {!isAvailable && (
                        <span className="px-2.5 py-1 bg-midnight-black/80 text-red-300 border border-red-400/30 text-[0.6875rem] font-medium leading-none">
                          Currently Unavailable
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Compact Content */}
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <h3 className="text-heading-md font-bold text-logo-white leading-snug group-hover:text-fatcook-magenta transition-colors">
                        {dish.name}
                      </h3>
                      {priceDisplay && (
                        <span className="text-body-md font-bold text-fatcook-yellow shrink-0 whitespace-nowrap">
                          {priceDisplay}
                        </span>
                      )}
                    </div>

                    <p className="text-body-sm text-logo-white/70 leading-relaxed mb-4">
                      {dish.description}
                    </p>

                    {/* Card Footer */}
                    <div className="flex items-center justify-between gap-3 pt-3.5 border-t border-white/10">
                      {dish.isFavourite ? (
                        <span className="flex items-center gap-1.5 text-caption font-medium text-logo-white/60">
                          <Star className="w-3.5 h-3.5 text-fatcook-yellow fill-current shrink-0" aria-hidden="true" />
                          Guest Favourite
                        </span>
                      ) : (
                        <span />
                      )}
                      <motion.button
                        type="button"
                        onClick={() => setSelectedDish(dish)}
                        className="inline-flex items-center gap-1.5 text-caption font-semibold text-logo-white/75 hover:text-fatcook-magenta transition-colors whitespace-nowrap cursor-pointer"
                        whileHover={{ x: 3 }}
                      >
                        View Details
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </motion.button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
            </div>
          </>
        )}
      </div>

      {/* Dish Detail Modal */}
      {selectedDish && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedDish(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selectedDish.name}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-midnight-black border border-white/15 overflow-hidden"
          >
            <div className="relative aspect-[16/10] bg-card overflow-hidden">
              <img
                src={selectedDish.imageUrl || selectedDish.image}
                alt={selectedDish.name}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedDish(null)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-midnight-black/80 text-logo-white flex items-center justify-center hover:bg-fatcook-magenta transition-colors cursor-pointer"
                aria-label="Close dish details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-heading-lg font-bold text-logo-white">{selectedDish.name}</h3>
                {typeof selectedDish.price === 'number' && selectedDish.price > 0 && (
                  <span className="text-heading-md font-bold text-fatcook-yellow shrink-0">
                    ₹{selectedDish.price}
                  </span>
                )}
              </div>
              <p className="text-body-md text-logo-white/75 leading-relaxed">
                {selectedDish.description}
              </p>
              <div className="flex flex-wrap gap-2">
                {selectedDish.isVegetarian && (
                  <span className="px-2.5 py-1 bg-fatcook-yellow text-midnight-black text-caption font-semibold">
                    Vegetarian
                  </span>
                )}
                {selectedDish.isJain && (
                  <span className="px-2.5 py-1 bg-fatcook-magenta text-logo-white text-caption font-semibold">
                    Jain Friendly
                  </span>
                )}
                {(selectedDish.tags || []).map((t) => (
                  <span key={t} className="px-2.5 py-1 bg-white/5 border border-white/10 text-caption text-logo-white/75">
                    {t}
                  </span>
                ))}
              </div>
              <div className="pt-3 border-t border-white/10 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedDish(null)}
                  className="px-4 py-2 border border-white/20 text-logo-white text-body-sm font-semibold cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDish(null);
                    document.querySelector('#menu')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-5 py-2 bg-fatcook-yellow text-midnight-black text-body-sm font-semibold hover:bg-logo-white transition-colors cursor-pointer"
                >
                  Explore Full Menu
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
