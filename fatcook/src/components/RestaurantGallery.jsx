import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Expand } from 'lucide-react';
import NoiseOverlay from './NoiseOverlay';
import HorizontalRailControls from './HorizontalRailControls';
import { fetchPublicSectionImages } from '../utils/api';

const DEFAULT_GALLERY = [
  { id: 1, imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80', altText: 'Fatcook restaurant interior with warm ambient lighting', category: 'Interior', size: 'large' },
  { id: 2, imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80', altText: 'Paneer Peshawari - signature North Indian dish', category: 'Food', size: 'medium' },
  { id: 3, imageUrl: 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=800&q=80', altText: 'Wood-fired Margherita pizza fresh from the oven', category: 'Food', size: 'medium' },
  { id: 4, imageUrl: 'https://images.unsplash.com/photo-1522338140262-f46f5913618a?w=800&q=80', altText: 'Family enjoying dinner at Fatcook', category: 'Atmosphere', size: 'large' },
  { id: 5, imageUrl: 'https://images.unsplash.com/photo-1551504372-1557358c14c4?w=800&q=80', altText: 'Mexican nachos platter with fresh salsa and guacamole', category: 'Food', size: 'small' },
  { id: 6, imageUrl: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=800&q=80', altText: 'FatCook Special Pasta in creamy pink sauce', category: 'Food', size: 'small' },
  { id: 7, imageUrl: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80', altText: 'Restaurant bar and seating area', category: 'Interior', size: 'medium' },
  { id: 8, imageUrl: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=800&q=80', altText: 'Oriental vegetable hakka noodles', category: 'Food', size: 'small' },
  { id: 9, imageUrl: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800&q=80', altText: 'Hot chocolate brownie with vanilla ice cream', category: 'Food', size: 'small' },
  { id: 10, imageUrl: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800&q=80', altText: 'Warm dinner celebration at Fatcook', category: 'Atmosphere', size: 'medium' },
  { id: 11, imageUrl: 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=800&q=80', altText: 'Loaded nachos with cheese and jalapenos', category: 'Food', size: 'small' },
  { id: 12, imageUrl: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800&q=80', altText: 'Fresh seasonal vegetarian platter', category: 'Food', size: 'medium' },
];

const getAspectRatio = (size) => {
  switch (size) {
    case 'large': return 'aspect-[4/5] lg:row-span-2';
    case 'medium': return 'aspect-[4/5]';
    case 'small': return 'aspect-[4/5] lg:aspect-[3/4]';
    default: return 'aspect-[4/5]';
  }
};

export default function RestaurantGallery() {
  const [images, setImages] = useState(DEFAULT_GALLERY);
  const [activeCategory, setActiveCategory] = useState('All');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState(null);
  const railRef = useRef(null);

  useEffect(() => {
    let active = true;
    fetchPublicSectionImages('gallery')
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : [];
        if (list.length > 0) setImages(list);
      })
      .catch(() => {
        // Keep graceful defaults
      });
    return () => {
      active = false;
    };
  }, []);

  const visibleImages = activeCategory === 'All'
    ? images
    : images.filter((img) => (img.category || 'General') === activeCategory);

  const categories = ['All', ...Array.from(new Set(images.map((i) => i.category || 'General')))];

  const openLightbox = (index) => {
    setCurrentIndex(index);
    setLightboxOpen(true);
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
    document.body.style.overflow = '';
  }, []);

  const navigateLightbox = useCallback(
    (direction) => {
      if (visibleImages.length === 0) return;
      setCurrentIndex((prev) => (prev + direction + visibleImages.length) % visibleImages.length);
    },
    [visibleImages.length]
  );

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!lightboxOpen) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') navigateLightbox(-1);
      if (e.key === 'ArrowRight') navigateLightbox(1);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxOpen, closeLightbox, navigateLightbox]);

  const currentItem = visibleImages[currentIndex];

  return (
    <>
      <section id="gallery" className="section-padding bg-midnight-black relative overflow-hidden">
        <NoiseOverlay />
        <div className="container-custom relative z-10">
          {/* Section Header */}
          <motion.div
            className="text-center max-w-3xl mx-auto mb-10 lg:mb-12"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <p className="eyebrow-text">GALLERY</p>
            <h2 className="section-heading mb-4">Moments Around the Table.</h2>
            <p className="section-subheading mx-auto">
              A glimpse into the flavours, spaces, and experiences that define Fatcook.
            </p>
          </motion.div>

          {/* Category Filter */}
          {categories.length > 2 && (
            <div className="flex flex-wrap justify-center gap-2 mb-10">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat);
                    setCurrentIndex(0);
                    railRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
                  }}
                  className={`px-4 py-2 text-caption font-semibold border transition-colors cursor-pointer ${
                    activeCategory === cat
                      ? 'bg-fatcook-yellow text-midnight-black border-fatcook-yellow'
                      : 'bg-white/5 text-logo-white/75 border-white/10 hover:border-fatcook-yellow/40'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {/* Gallery Rail (< lg) / Grid (lg+) */}
          {visibleImages.length > 1 && (
            <HorizontalRailControls railRef={railRef} label="Scroll gallery photos" />
          )}
          <div
            ref={railRef}
            className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2 -mx-4 px-4 scroll-px-4 sm:-mx-6 sm:px-6 sm:scroll-px-6 lg:mx-0 lg:px-0 lg:scroll-px-0 lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible lg:pb-0"
          >
            {visibleImages.map((image, index) => (
              <motion.div
                key={image._id || image.id}
                className={`group relative overflow-hidden bg-card cursor-pointer shrink-0 w-[74vw] max-w-[290px] sm:w-[44vw] sm:max-w-[330px] snap-start lg:w-auto lg:max-w-none ${getAspectRatio(image.size)}`}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.5, delay: Math.min(index * 0.04, 0.25) }}
                onClick={() => openLightbox(index)}
              >
                <img
                  src={image.imageUrl || image.src}
                  alt={image.altText || image.alt || 'Fatcook gallery'}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-midnight-black/0 group-hover:bg-midnight-black/50 transition-colors duration-300 flex items-center justify-center">
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center gap-2 text-logo-white text-center px-3">
                    <div className="w-12 h-12 rounded-full bg-fatcook-yellow text-midnight-black flex items-center justify-center">
                      <Expand className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="text-caption uppercase tracking-wider font-medium">
                      {image.category || 'Gallery'}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxOpen && currentItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lightbox-overlay"
            onClick={closeLightbox}
            role="dialog"
            aria-modal="true"
            aria-label="Image lightbox"
          >
            <div
              className="lightbox-content relative"
              onClick={(e) => e.stopPropagation()}
              onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
              onTouchEnd={(e) => {
                if (touchStartX === null) return;
                const endX = e.changedTouches[0]?.clientX ?? touchStartX;
                const delta = touchStartX - endX;
                if (delta > 45) navigateLightbox(1);
                else if (delta < -45) navigateLightbox(-1);
                setTouchStartX(null);
              }}
            >
              <button
                type="button"
                onClick={closeLightbox}
                className="absolute top-2 right-2 sm:top-4 sm:right-4 z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-midnight-black/70 hover:bg-logo-white/20 text-logo-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close lightbox"
              >
                <X className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>

              <button
                type="button"
                onClick={() => navigateLightbox(-1)}
                className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-10 w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-midnight-black/70 hover:bg-logo-white/20 text-logo-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>

              <button
                type="button"
                onClick={() => navigateLightbox(1)}
                className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-10 w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-midnight-black/70 hover:bg-logo-white/20 text-logo-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Next image"
              >
                <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>

              <div className="relative aspect-[16/10] max-h-[80vh] overflow-hidden">
                <img
                  src={currentItem.imageUrl || currentItem.src}
                  alt={currentItem.altText || currentItem.alt || 'Fatcook gallery'}
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="flex items-center justify-between text-logo-white/80 text-body-sm mt-4 px-2">
                <span>{currentItem.altText || currentItem.alt}</span>
                <span className="text-logo-white/50">
                  {currentIndex + 1} / {visibleImages.length}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
