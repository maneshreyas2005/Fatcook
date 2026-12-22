import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowRight, MapPin, Clock, Utensils, ChevronLeft, ChevronRight } from 'lucide-react';
import NoiseOverlay from './NoiseOverlay';
import {
  DEFAULT_HERO_SLIDES,
  HERO_SLIDES_UPDATED_EVENT,
  loadHeroSlides,
} from '../utils/heroSlides';

const AUTO_ADVANCE_MS = 5000;

export default function Hero() {
  const prefersReducedMotion = useReducedMotion();
  const [slides, setSlides] = useState(DEFAULT_HERO_SLIDES);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const syncSlides = useCallback(async () => {
    const nextSlides = await loadHeroSlides();
    if (nextSlides.length > 0) {
      setSlides(nextSlides);
      setActiveIndex((prev) => (prev >= nextSlides.length ? 0 : prev));
    }
  }, []);

  useEffect(() => {
    let active = true;
    loadHeroSlides().then((nextSlides) => {
      if (!active || nextSlides.length === 0) return;
      setSlides(nextSlides);
      setActiveIndex((prev) => (prev >= nextSlides.length ? 0 : prev));
    });

    const handleStorage = (e) => {
      if (e.key === 'fatcook_admin_content') syncSlides();
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener(HERO_SLIDES_UPDATED_EVENT, syncSlides);
    return () => {
      active = false;
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(HERO_SLIDES_UPDATED_EVENT, syncSlides);
    };
  }, [syncSlides]);

  useEffect(() => {
    if (prefersReducedMotion || isPaused || slides.length <= 1) return;
    const timer = setInterval(() => {
      if (document.hidden) return;
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, AUTO_ADVANCE_MS);
    return () => clearInterval(timer);
  }, [prefersReducedMotion, isPaused, slides.length]);

  const goToPrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goToNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  const scrollToSection = (href) => {
    const element = document.querySelector(href);
    if (!element) return;
    const header = document.querySelector('[data-site-header]');
    const offset = header?.offsetHeight || 112;
    const top = element.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  };

  const reveal = (delay = 0) =>
    prefersReducedMotion
      ? { initial: false, animate: { opacity: 1, y: 0 } }
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] },
        };

  const currentSlide = slides[activeIndex] || slides[0];

  const infoStripContent = (
    <div className="w-full px-4 sm:px-8 lg:px-10 py-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 lg:flex lg:items-center lg:justify-between gap-4 sm:gap-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-white/5 border border-white/15 flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4 text-fatcook-yellow" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[0.65rem] font-medium text-logo-white/60 uppercase tracking-[0.12em]">
              Location
            </p>
            <p className="text-body-sm font-medium text-logo-white truncate">
              Baner, Pune
            </p>
          </div>
        </div>

        <div className="hidden lg:block w-px h-7 bg-white/15" aria-hidden="true" />

        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-white/5 border border-white/15 flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4 text-fatcook-yellow" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[0.65rem] font-medium text-logo-white/60 uppercase tracking-[0.12em]">
              Hours
            </p>
            <p className="text-body-sm font-medium text-logo-white sm:whitespace-nowrap">
              12 PM–3:30 PM • 7 PM–11 PM
            </p>
          </div>
        </div>

        <div className="hidden lg:block w-px h-7 bg-white/15" aria-hidden="true" />

        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-white/5 border border-white/15 flex items-center justify-center shrink-0">
            <Utensils className="w-4 h-4 text-fatcook-magenta" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[0.65rem] font-medium text-logo-white/60 uppercase tracking-[0.12em]">
              Cuisine
            </p>
            <p className="text-body-sm font-medium text-logo-white truncate">
              Multi-Cuisine Vegetarian
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <section
        id="home"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="relative min-h-[100svh] flex flex-col justify-between overflow-hidden bg-midnight-black pt-[104px] sm:pt-[118px] md:pt-[122px]"
        aria-label="Fatcook Hero Showcase"
      >
      {/* Background Image Slider */}
      <div className="absolute inset-0 z-0">
        <AnimatePresence mode="sync" initial={false}>
          <motion.img
            key={currentSlide.id}
            src={currentSlide.url}
            alt={currentSlide.alt}
            fetchPriority={activeIndex === 0 ? 'high' : 'auto'}
            className="absolute inset-0 w-full h-full object-cover object-center"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { opacity: { duration: 0.9, ease: 'easeInOut' }, scale: { duration: 5.5, ease: 'easeOut' } }
            }
          />
        </AnimatePresence>

        {/* Bottom-left focused scrim: keeps center & upper food photography bright and open */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-midnight-black/92 via-midnight-black/42 to-midnight-black/22"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-midnight-black/78 via-midnight-black/28 to-transparent"
        />
        <NoiseOverlay />
      </div>

      {/* Spacer pushes editorial text cleanly to the bottom-left */}
      <div className="flex-1" aria-hidden="true" />

      {/* Bottom-Left Content + Bottom-Right Slider Controls */}
      <div className="w-full px-4 sm:px-8 lg:px-10 relative z-10 pb-6 sm:pb-8 md:pb-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="max-w-xl w-full">
            {/* Eyebrow */}
            <motion.div
              className="flex items-center gap-2 mb-2 sm:mb-3"
              {...reveal(0.05)}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-fatcook-yellow shrink-0" aria-hidden="true" />
              <p className="text-[0.625rem] sm:text-xs font-medium uppercase tracking-[0.11em] sm:tracking-[0.15em] text-fatcook-yellow">
                Pure Vegetarian Dining · Est. 2016 · Baner, Pune
              </p>
            </motion.div>

            {/* Refined Headline */}
            <motion.h1
              className="text-[1.6rem] sm:text-4xl lg:text-[3.1rem] xl:text-[3.4rem] font-bold leading-[1.12] tracking-[-0.02em] text-logo-white mb-2.5 sm:mb-3.5"
              {...reveal(0.12)}
            >
              A World of Flavours,
              <br />
              Made to Be Shared.
            </motion.h1>

            {/* Supporting Description */}
            <motion.p
              className="text-xs sm:text-base text-logo-white/85 max-w-sm sm:max-w-md leading-relaxed font-normal sm:mb-6"
              {...reveal(0.18)}
            >
              Discover a beautiful blend of cuisines, flavours and unforgettable moments at Fatcook.
            </motion.p>

            {/* CTAs (hidden on mobile <640px so food photography shines) */}
            <motion.div
              className="hidden sm:flex flex-row items-center gap-3"
              {...reveal(0.24)}
            >
              <button
                type="button"
                onClick={() => scrollToSection('#menu')}
                className="group inline-flex items-center justify-center gap-2 h-11 px-6 text-body-sm font-semibold bg-fatcook-yellow text-midnight-black hover:bg-logo-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fatcook-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-midnight-black cursor-pointer"
              >
                Explore Our Menu
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('#story')}
                className="inline-flex items-center justify-center h-11 px-6 text-body-sm font-semibold border border-logo-white/70 text-logo-white hover:border-logo-white hover:bg-logo-white/10 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-logo-white focus-visible:ring-offset-2 focus-visible:ring-offset-midnight-black cursor-pointer"
              >
                Discover Our Story
              </button>
            </motion.div>
          </div>

          {/* Subtle Slider Controls */}
          {slides.length > 1 && (
            <motion.div
              className="flex items-center gap-3 self-start md:self-end"
              {...reveal(0.3)}
              aria-label="Hero slide controls"
            >
              <button
                type="button"
                onClick={goToPrev}
                className="w-9 h-9 rounded-full border border-white/25 bg-midnight-black/45 backdrop-blur-sm flex items-center justify-center text-logo-white/85 hover:border-fatcook-yellow hover:text-fatcook-yellow transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fatcook-yellow cursor-pointer"
                aria-label="Previous slide"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose slide">
                {slides.map((slide, index) => {
                  const isActive = index === activeIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Show slide ${index + 1} of ${slides.length}`}
                      onClick={() => setActiveIndex(index)}
                      className={`h-1.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fatcook-yellow cursor-pointer ${
                        isActive
                          ? 'w-7 bg-fatcook-yellow'
                          : 'w-2 bg-white/40 hover:bg-white/70'
                      }`}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={goToNext}
                className="w-9 h-9 rounded-full border border-white/25 bg-midnight-black/45 backdrop-blur-sm flex items-center justify-center text-logo-white/85 hover:border-fatcook-yellow hover:text-fatcook-yellow transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fatcook-yellow cursor-pointer"
                aria-label="Next slide"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </motion.div>
          )}
        </div>
      </div>

      {/* Bottom Information Strip — inside Hero on sm+, revealed below fold on mobile */}
      <div className="hidden sm:block relative z-10 border-t border-white/15 bg-midnight-black/55 backdrop-blur-[2px]">
        {infoStripContent}
      </div>
    </section>

    {/* Mobile (<640px) Info Strip: visible when scrolling past the hero fold */}
    <div className="sm:hidden bg-midnight-black border-y border-white/15">
      {infoStripContent}
    </div>
    </>
  );
}