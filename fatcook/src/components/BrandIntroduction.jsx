import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import NoiseOverlay from './NoiseOverlay';
import { fetchPublicSectionContent } from '../utils/api';

const DEFAULT_BRAND = {
  eyebrow: 'BRAND INTRODUCTION',
  heading: 'More Than Just a Meal.',
  paragraphs: [
    'Since 2016, Fatcook has been a gathering place for families and friends seeking exceptional vegetarian dining in Baner, Pune. What began as a vision to bring diverse culinary traditions under one roof has blossomed into a beloved neighbourhood institution.',
    'Our kitchen celebrates the richness of global vegetarian cuisine — from the aromatic spices of North Indian curries to the comforting embrace of handmade Italian pasta, from the vibrant zing of Mexican street food to the refined elegance of Continental classics, and the delicate balance of Oriental flavours.',
    'Every dish is crafted with care, using fresh ingredients and time-honoured techniques. We proudly offer pure vegetarian fare with Jain-friendly options, ensuring everyone at the table finds something to love.',
  ],
  badges: [
    { label: 'Pure Vegetarian', color: 'fatcook-yellow' },
    { label: 'Jain Options Available', color: 'fatcook-magenta' },
    { label: 'Family Dining', color: 'warm-amber' },
  ],
  stat: { value: '8+', label: 'Years of Service' },
  imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80',
  imageAlt: 'Fatcook restaurant interior with warm lighting and family dining',
};

const BADGE_CLASSES = {
  'fatcook-yellow': 'bg-fatcook-yellow/10 text-fatcook-yellow',
  'fatcook-magenta': 'bg-fatcook-magenta/10 text-fatcook-magenta',
  'warm-amber': 'bg-warm-amber/10 text-warm-amber',
  'deep-olive': 'bg-deep-olive/20 text-logo-white',
};

export default function BrandIntroduction() {
  const [content, setContent] = useState(DEFAULT_BRAND);

  useEffect(() => {
    let active = true;
    fetchPublicSectionContent('brand')
      .then((res) => {
        if (!active || !res?.data) return;
        const d = res.data;
        setContent({
          eyebrow: d.eyebrow || DEFAULT_BRAND.eyebrow,
          heading: d.heading || DEFAULT_BRAND.heading,
          paragraphs:
            Array.isArray(d.paragraphs) && d.paragraphs.length > 0
              ? d.paragraphs
              : DEFAULT_BRAND.paragraphs,
          badges:
            Array.isArray(d.badges) && d.badges.length > 0 ? d.badges : DEFAULT_BRAND.badges,
          stat: d.stat?.value ? d.stat : DEFAULT_BRAND.stat,
          imageUrl: d.imageUrl || DEFAULT_BRAND.imageUrl,
          imageAlt: d.imageAlt || DEFAULT_BRAND.imageAlt,
        });
      })
      .catch(() => {
        // Keep graceful defaults when backend is unavailable or unseeded
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="intro" className="section-padding bg-midnight-black relative overflow-hidden">
      <NoiseOverlay />
      <div className="container-custom relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-start">
          {/* Content Side */}
          <div className="lg:order-2">
            <motion.div
              className="space-y-4 sm:space-y-6"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.8 }}
            >
              <p className="eyebrow-text">{content.eyebrow}</p>
              <h2 className="section-heading text-2xl sm:text-[length:var(--text-display-lg)]">{content.heading}</h2>
              <div className="space-y-3.5 sm:space-y-5 text-sm sm:text-body-lg leading-relaxed text-logo-white/70">
                {content.paragraphs.map((p, idx) => (
                  <p
                    key={idx}
                    className={idx === content.paragraphs.length - 1 ? 'font-medium text-logo-white' : ''}
                  >
                    {p}
                  </p>
                ))}
              </div>
              {content.badges.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 sm:gap-4 pt-3 sm:pt-4 border-t border-white/10">
                  <span className="text-[0.6875rem] sm:text-caption text-logo-white/50 uppercase tracking-wider">Philosophy:</span>
                  {content.badges.map((badge, idx) => (
                    <span
                      key={`${badge.label}-${idx}`}
                      className={`px-3 py-1 sm:px-4 sm:py-1.5 text-[0.6875rem] sm:text-caption font-medium rounded-full ${
                        BADGE_CLASSES[badge.color] || BADGE_CLASSES['fatcook-yellow']
                      }`}
                    >
                      {badge.label}
                    </span>
                  ))}
                </div>
              )}
            </motion.div>
          </div>

          {/* Image Side */}
          <div className="lg:order-1 relative">
            <motion.div
              className="relative aspect-[4/5] lg:aspect-[3/4] overflow-hidden rounded-none"
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.8, delay: 0.1 }}
            >
              <img
                src={content.imageUrl}
                alt={content.imageAlt}
                className="w-full h-full object-cover transition-transform duration-1000 hover:scale-105"
              />
              <div className="absolute -bottom-3 -right-3 sm:-bottom-6 sm:-right-6 w-16 h-16 sm:w-24 sm:h-24 border-4 border-fatcook-yellow border-t-transparent border-l-transparent rotate-45 pointer-events-none" />
            </motion.div>

            {/* Floating stat card */}
            {content.stat?.value && (
              <motion.div
                className="absolute bottom-4 left-4 sm:bottom-8 sm:left-8 md:bottom-12 md:left-12 bg-white/5 backdrop-blur-sm border border-white/10 p-4 sm:p-6 md:p-8 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.5)]"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                <p className="text-2xl sm:text-display-md font-bold text-logo-white">{content.stat.value}</p>
                <p className="text-xs sm:text-body-sm text-logo-white/60 mt-1">{content.stat.label}</p>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
