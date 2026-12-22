import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Sparkles,
  Leaf,
  Award,
  Loader2,
  Search,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  BookOpen,
} from 'lucide-react';
import NoiseOverlay from './NoiseOverlay';
import { fetchPublicDishes } from '../utils/api';

const CATEGORIES = [
  { id: 'starters', name: 'Starters & Soups', subtitle: 'Appetizers, chaats & comforting soups', icon: Sparkles },
  { id: 'north-indian', name: 'North Indian', subtitle: 'Slow-simmered curries & tandoori classics', icon: Award },
  { id: 'italian', name: 'Italian', subtitle: 'Handmade pastas & wood-fired pizzas', icon: Sparkles },
  { id: 'mexican', name: 'Mexican', subtitle: 'Loaded nachos, bowls & sizzling platters', icon: Leaf },
  { id: 'oriental', name: 'Oriental', subtitle: 'Wok-tossed noodles, dim sums & stir-fries', icon: Award },
  { id: 'desserts', name: 'Desserts', subtitle: 'Warm brownies, kulfis & sweet finishes', icon: Sparkles },
];

const ITEMS_PER_PAGE = 4;

export default function MenuPreview() {
  const prefersReducedMotion = useReducedMotion();
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  // Book navigation state
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [flipDirection, setFlipDirection] = useState(1); // 1 = forward, -1 = backward
  const [mobilePageIndex, setMobilePageIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState(null);

  const handleRetry = useCallback(() => {
    setLoading(true);
    setError('');
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    fetchPublicDishes()
      .then((res) => {
        if (!active) return;
        setDishes(Array.isArray(res?.data) ? res.data : []);
        setError('');
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'Failed to load menu. Please try again.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const filteredDishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dishes.filter((d) => {
      if (vegOnly && !d.isVegetarian) return false;
      if (!q) return true;
      return (
        (d.name || '').toLowerCase().includes(q) ||
        (d.description || '').toLowerCase().includes(q)
      );
    });
  }, [dishes, vegOnly, searchQuery]);

  // Build ordered book pages: Cover + Contents + Paginated Category Pages
  const pages = useMemo(() => {
    const list = [
      { id: 'cover', kind: 'cover', title: 'FATCOOK', subtitle: 'Pure Vegetarian Multi-Cuisine' },
    ];

    let pageNumber = 1;
    CATEGORIES.forEach((cat) => {
      const catDishes = filteredDishes.filter((d) => d.category === cat.id);
      if (catDishes.length === 0) return;
      for (let i = 0; i < catDishes.length; i += ITEMS_PER_PAGE) {
        list.push({
          id: `${cat.id}-${i}`,
          kind: 'category',
          categoryId: cat.id,
          categoryName: cat.name,
          categorySubtitle: cat.subtitle,
          pageNumber: pageNumber++,
          items: catDishes.slice(i, i + ITEMS_PER_PAGE),
        });
      }
    });

    // Catch any custom category dishes not in default list
    const knownIds = new Set(CATEGORIES.map((c) => c.id));
    const otherDishes = filteredDishes.filter((d) => !knownIds.has(d.category));
    for (let i = 0; i < otherDishes.length; i += ITEMS_PER_PAGE) {
      list.push({
        id: `specials-${i}`,
        kind: 'category',
        categoryId: 'specials',
        categoryName: 'Chef Specialities',
        categorySubtitle: 'Seasonal & house favourites',
        pageNumber: pageNumber++,
        items: otherDishes.slice(i, i + ITEMS_PER_PAGE),
      });
    }

    return list;
  }, [filteredDishes]);

  // Desktop spreads pair pages [0,1], [2,3], ...
  const totalSpreads = Math.max(1, Math.ceil(pages.length / 2));
  const safeSpread = Math.min(spreadIndex, totalSpreads - 1);
  const safeMobilePage = Math.min(mobilePageIndex, Math.max(0, pages.length - 1));

  const jumpToCategory = useCallback(
    (categoryId) => {
      const idx = pages.findIndex((p) => p.categoryId === categoryId);
      if (idx === -1) return;
      const targetSpread = Math.floor(idx / 2);
      setFlipDirection(targetSpread >= safeSpread ? 1 : -1);
      setSpreadIndex(targetSpread);
      setMobilePageIndex(idx);
    },
    [pages, safeSpread]
  );

  useEffect(() => {
    const onSelectCat = (e) => {
      if (e.detail) jumpToCategory(e.detail);
    };
    window.addEventListener('fatcook-select-menu-category', onSelectCat);
    return () => window.removeEventListener('fatcook-select-menu-category', onSelectCat);
  }, [jumpToCategory]);

  const flipSpread = (dir) => {
    const next = safeSpread + dir;
    if (next < 0 || next >= totalSpreads) return;
    setFlipDirection(dir);
    setSpreadIndex(next);
  };

  const flipMobile = (dir) => {
    const next = safeMobilePage + dir;
    if (next < 0 || next >= pages.length) return;
    setFlipDirection(dir);
    setMobilePageIndex(next);
  };

  const leftPage = pages[safeSpread * 2] || null;
  const rightPage = pages[safeSpread * 2 + 1] || null;

  const renderPage = (page, side = 'left') => {
    if (!page) {
      return (
        <div className="h-full flex flex-col items-center justify-center text-center p-8 text-logo-white/40">
          <BookOpen className="w-8 h-8 text-fatcook-yellow/40 mb-3" />
          <p className="text-body-sm font-medium text-logo-white/60">End of Menu</p>
          <p className="text-caption text-logo-white/40 mt-1">
            Ask our team for today&apos;s fresh specials &amp; Jain customisations.
          </p>
        </div>
      );
    }

    if (page.kind === 'cover') {
      return (
        <div className="h-full flex flex-col justify-between p-7 sm:p-9 border border-fatcook-yellow/20 bg-gradient-to-br from-[#191919] to-[#111111]">
          <div className="flex items-center justify-between text-[0.6875rem] uppercase tracking-[0.2em] text-fatcook-yellow">
            <span>Est. 2016</span>
            <span>Baner, Pune</span>
          </div>

          <div className="my-auto py-8 text-center">
            <p className="text-2xl sm:text-3xl tracking-tight text-logo-white mb-3">
              <span className="font-bold">FAT</span><span className="font-normal">C</span><span className="font-bold text-fatcook-yellow">O</span><span className="font-bold text-fatcook-magenta">O</span><span className="font-normal">K</span>
            </p>
            <div className="w-12 h-0.5 bg-fatcook-yellow mx-auto mb-4" />
            <h3 className="text-heading-lg font-bold text-logo-white mb-2">The Menu Book</h3>
            <p className="text-body-sm text-logo-white/65 max-w-xs mx-auto">
              Pure vegetarian multi-cuisine dining crafted fresh for the table.
            </p>
          </div>

          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-center gap-2">
            {CATEGORIES.map((c) => {
              const hasItems = filteredDishes.some((d) => d.category === c.id);
              if (!hasItems) return null;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => jumpToCategory(c.id)}
                  className="px-2.5 py-1 bg-white/5 border border-white/10 hover:border-fatcook-yellow text-[0.7rem] text-logo-white/80 hover:text-fatcook-yellow transition-colors cursor-pointer"
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    return (
      <div className="h-full flex flex-col justify-between p-6 sm:p-8">
        <div>
          <div className="pb-3 mb-5 border-b border-white/15 flex items-end justify-between gap-3">
            <div>
              <p className="text-[0.6875rem] uppercase tracking-[0.16em] text-fatcook-yellow font-semibold">
                FATCOOK MENU
              </p>
              <h3 className="text-heading-lg font-bold text-logo-white mt-0.5">
                {page.categoryName}
              </h3>
              <p className="text-caption text-logo-white/50">{page.categorySubtitle}</p>
            </div>
            <span className="text-caption font-semibold text-logo-white/40 shrink-0">
              p. {page.pageNumber}
            </span>
          </div>

          <div className="space-y-4">
            {page.items.map((dish) => {
              const tags = Array.isArray(dish.tags) ? dish.tags : [];
              const activePrice =
                dish.discountedPrice && dish.discountedPrice < dish.price
                  ? dish.discountedPrice
                  : dish.price;

              return (
                <div
                  key={dish._id || dish.name}
                  className="flex items-start gap-3.5 pb-3.5 border-b border-white/10 last:border-b-0 last:pb-0"
                >
                  {dish.imageUrl && (
                    <img
                      src={dish.imageUrl}
                      alt={dish.name}
                      loading="lazy"
                      className="w-16 h-16 object-cover shrink-0 border border-white/10"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="text-body-md font-semibold text-logo-white leading-snug">
                        {dish.name}
                      </h4>
                      <div className="flex items-baseline gap-1.5 shrink-0">
                        {dish.discountedPrice && dish.discountedPrice < dish.price && (
                          <span className="text-caption text-logo-white/40 line-through">
                            ₹{dish.price}
                          </span>
                        )}
                        <span className="text-body-md font-bold text-fatcook-yellow">
                          ₹{activePrice}
                        </span>
                      </div>
                    </div>
                    <p className="text-caption text-logo-white/65 leading-relaxed mt-1 line-clamp-2">
                      {dish.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                      {dish.isVegetarian && (
                        <span className="px-1.5 py-0.5 bg-fatcook-yellow/15 text-fatcook-yellow text-[0.625rem] font-semibold uppercase">
                          Veg
                        </span>
                      )}
                      {dish.isJain && (
                        <span className="px-1.5 py-0.5 bg-fatcook-magenta/15 text-fatcook-magenta text-[0.625rem] font-semibold uppercase">
                          Jain
                        </span>
                      )}
                      {tags.includes('bestseller') && (
                        <span className="px-1.5 py-0.5 bg-white/10 text-logo-white text-[0.625rem] font-semibold uppercase">
                          Bestseller
                        </span>
                      )}
                      {tags.includes('chefspecial') && (
                        <span className="px-1.5 py-0.5 bg-white/10 text-fatcook-yellow text-[0.625rem] font-semibold uppercase">
                          Chef&apos;s Special
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between text-[0.6875rem] text-logo-white/40">
          <span>{side === 'left' ? 'Pure Vegetarian' : 'Jain Options Available'}</span>
          <span>Page {page.pageNumber}</span>
        </div>
      </div>
    );
  };

  return (
    <section id="menu" className="section-padding bg-midnight-black relative overflow-hidden">
      <NoiseOverlay />
      <div className="container-custom relative z-10">
        {/* Header */}
        <motion.div
          className="text-center max-w-3xl mx-auto mb-10"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <p className="eyebrow-text">OUR MENU BOOK</p>
          <h2 className="section-heading mb-4">Flip Through Every Flavour.</h2>
          <p className="section-subheading mx-auto">
            Browse our interactive restaurant menu — jump straight to a cuisine or turn the pages.
          </p>
        </motion.div>

        {/* Quick Category Jump + Search */}
        <div
          className="flex flex-nowrap sm:flex-wrap sm:justify-center gap-2 mb-6 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0"
          role="tablist"
          aria-label="Menu categories"
        >
          <button
            type="button"
            onClick={() => {
              setSpreadIndex(0);
              setMobilePageIndex(0);
            }}
            className="px-3.5 py-2 text-caption font-semibold border border-white/15 bg-card text-logo-white/85 hover:border-fatcook-yellow hover:text-fatcook-yellow cursor-pointer shrink-0 whitespace-nowrap"
          >
            Cover
          </button>
          {CATEGORIES.map((cat) => {
            const hasItems = filteredDishes.some((d) => d.category === cat.id);
            if (!hasItems) return null;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => jumpToCategory(cat.id)}
                className="px-3.5 py-2 text-caption font-semibold border border-white/15 bg-card text-logo-white/85 hover:border-fatcook-yellow hover:text-fatcook-yellow cursor-pointer shrink-0 whitespace-nowrap"
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 mb-10 max-w-2xl mx-auto">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-logo-white/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSpreadIndex(0);
                setMobilePageIndex(0);
              }}
              placeholder="Search dishes in menu..."
              className="input-field !pl-10 !py-2.5 !text-body-sm"
            />
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-card border border-white/10 text-body-sm text-logo-white/80 cursor-pointer whitespace-nowrap">
            <input
              type="checkbox"
              checked={vegOnly}
              onChange={(e) => {
                setVegOnly(e.target.checked);
                setSpreadIndex(0);
                setMobilePageIndex(0);
              }}
              className="accent-fatcook-yellow w-4 h-4"
            />
            Pure Veg Only
          </label>
        </div>

        {/* States */}
        {loading && (
          <div className="min-h-[340px] flex flex-col items-center justify-center">
            <Loader2 className="w-9 h-9 text-fatcook-yellow animate-spin mb-3" />
            <p className="text-body-sm text-logo-white/60">Opening the menu book...</p>
          </div>
        )}

        {!loading && error && (
          <div className="min-h-[260px] flex flex-col items-center justify-center text-center">
            <AlertCircle className="w-9 h-9 text-fatcook-magenta mb-3" />
            <p className="text-body-md text-logo-white/75 mb-4">{error}</p>
            <button type="button" onClick={handleRetry} className="btn-primary cursor-pointer">
              Retry
            </button>
          </div>
        )}

        {!loading && !error && filteredDishes.length === 0 && (
          <div className="min-h-[220px] flex flex-col items-center justify-center text-center text-logo-white/60 py-10">
            <Search className="w-8 h-8 text-fatcook-yellow/70 mb-2" />
            <p className="text-body-md">No dishes match your filter.</p>
          </div>
        )}

        {/* Desktop Open Two-Page Book */}
        {!loading && !error && filteredDishes.length > 0 && (
          <>
            <div className="hidden lg:block max-w-5xl mx-auto">
              <div className="relative bg-[#151515] border border-white/15 shadow-[0_30px_70px_-15px_rgba(0,0,0,0.85)] min-h-[540px] overflow-hidden">
                {/* Center Book Spine */}
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-6 bg-gradient-to-r from-black/60 via-white/5 to-black/60 z-20 pointer-events-none"
                />

                <AnimatePresence mode="wait" custom={flipDirection}>
                  <motion.div
                    key={`spread-${safeSpread}`}
                    custom={flipDirection}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, rotateY: flipDirection > 0 ? 18 : -18 }
                    }
                    animate={{ opacity: 1, rotateY: 0 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, rotateY: flipDirection > 0 ? -18 : 18 }
                    }
                    transition={{ duration: prefersReducedMotion ? 0.15 : 0.42, ease: 'easeInOut' }}
                    style={{ transformPerspective: 1600 }}
                    className="grid grid-cols-2 min-h-[540px]"
                  >
                    <div className="border-r border-white/10 shadow-[inset_-12px_0_24px_rgba(0,0,0,0.45)]">
                      {renderPage(leftPage, 'left')}
                    </div>
                    <div className="shadow-[inset_12px_0_24px_rgba(0,0,0,0.45)]">
                      {renderPage(rightPage, 'right')}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Desktop Book Controls */}
              <div className="flex items-center justify-between mt-6">
                <button
                  type="button"
                  onClick={() => flipSpread(-1)}
                  disabled={safeSpread === 0}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-card border border-white/15 text-body-sm font-semibold text-logo-white hover:border-fatcook-yellow hover:text-fatcook-yellow disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" /> Previous Page
                </button>

                <span className="text-caption text-logo-white/60">
                  Spread {safeSpread + 1} of {totalSpreads}
                </span>

                <button
                  type="button"
                  onClick={() => flipSpread(1)}
                  disabled={safeSpread >= totalSpreads - 1}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-fatcook-yellow text-midnight-black text-body-sm font-semibold hover:bg-logo-white disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  Next Page <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Tablet & Mobile Single-Page Menu Sheet (supports left/right touch swipe) */}
            <div className="lg:hidden max-w-xl mx-auto">
              <div
                className="bg-[#151515] border border-white/15 min-h-[420px] overflow-hidden touch-pan-y"
                onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
                onTouchEnd={(e) => {
                  if (touchStartX === null) return;
                  const endX = e.changedTouches[0]?.clientX ?? touchStartX;
                  const delta = touchStartX - endX;
                  if (delta > 45) flipMobile(1);
                  else if (delta < -45) flipMobile(-1);
                  setTouchStartX(null);
                }}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`mobile-page-${safeMobilePage}`}
                    initial={{ opacity: 0, x: flipDirection > 0 ? 20 : -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: flipDirection > 0 ? -20 : 20 }}
                    transition={{ duration: prefersReducedMotion ? 0.1 : 0.25 }}
                  >
                    {renderPage(pages[safeMobilePage], 'left')}
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="flex items-center justify-between mt-5 gap-3">
                <button
                  type="button"
                  onClick={() => flipMobile(-1)}
                  disabled={safeMobilePage === 0}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-card border border-white/15 text-caption font-semibold text-logo-white disabled:opacity-30 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" /> Prev
                </button>
                <span className="text-caption text-logo-white/60">
                  Page {safeMobilePage + 1} / {pages.length}
                </span>
                <button
                  type="button"
                  onClick={() => flipMobile(1)}
                  disabled={safeMobilePage >= pages.length - 1}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-fatcook-yellow text-midnight-black text-caption font-semibold disabled:opacity-30 cursor-pointer"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
