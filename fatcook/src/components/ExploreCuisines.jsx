import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Utensils, Pizza, Wheat, UtensilsCrossed, Sparkles, Leaf, Award } from 'lucide-react';
import NoiseOverlay from './NoiseOverlay';
import HorizontalRailControls from './HorizontalRailControls';
import { fetchPublicCuisines } from '../utils/api';

const ICON_MAP = { UtensilsCrossed, Pizza, Utensils, Wheat, Sparkles, Leaf, Award };

const DEFAULT_CUISINES = [
  {
    id: 1,
    name: 'North Indian',
    menuCategory: 'north-indian',
    description: 'Rich curries, tandoori specialties, and comforting dals — the heart of Indian vegetarian cuisine.',
    imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80',
    icon: 'UtensilsCrossed',
    accentColor: 'fatcook-yellow',
    popularDishes: ['Paneer Butter Masala', 'Dal Makhani', 'Tandoori Roti', 'Jeera Rice'],
  },
  {
    id: 2,
    name: 'Italian',
    menuCategory: 'italian',
    description: 'Handmade pastas, wood-fired pizzas, and authentic risottos crafted with imported ingredients.',
    imageUrl: 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=800&q=80',
    icon: 'Pizza',
    accentColor: 'fatcook-magenta',
    popularDishes: ['Margherita Pizza', 'Penne Arrabbiata', 'Risotto Funghi', 'Tiramisu'],
  },
  {
    id: 3,
    name: 'Mexican',
    menuCategory: 'mexican',
    description: 'Bold flavours, fresh salsas, and hearty portions — a fiesta of vegetarian Mexican favourites.',
    imageUrl: 'https://images.unsplash.com/photo-1551504372-1557358c14c4?w=800&q=80',
    icon: 'Utensils',
    accentColor: 'warm-amber',
    popularDishes: ['Veg Burrito Bowl', 'Quesadillas', 'Enchiladas', 'Churros'],
  },
  {
    id: 4,
    name: 'Continental',
    menuCategory: 'starters',
    description: 'European-inspired classics — grilled vegetables, herb-infused preparations, and elegant plating.',
    imageUrl: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800&q=80',
    icon: 'UtensilsCrossed',
    accentColor: 'deep-olive',
    popularDishes: ['Grilled Veg Platter', 'Herb Rice', 'Creamy Mushroom Soup', 'Chocolate Mousse'],
  },
  {
    id: 5,
    name: 'Oriental',
    menuCategory: 'oriental',
    description: 'Wok-tossed noodles, dim sums, and aromatic stir-fries balancing sweet, sour, and umami.',
    imageUrl: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=800&q=80',
    icon: 'Wheat',
    accentColor: 'fatcook-yellow',
    popularDishes: ['Hakka Noodles', 'Veg Manchurian', 'Steamed Dim Sums', 'Fried Rice'],
  },
];

export default function ExploreCuisines() {
  const [cuisines, setCuisines] = useState(DEFAULT_CUISINES);
  const railRef = useRef(null);

  useEffect(() => {
    let active = true;
    fetchPublicCuisines()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : [];
        if (list.length > 0) setCuisines(list);
      })
      .catch(() => {
        // Keep graceful defaults when backend is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  const handleExploreCuisine = (cuisine) => {
    const category = cuisine.menuCategory || cuisine.slug || '';
    if (category) {
      window.dispatchEvent(new CustomEvent('fatcook-select-menu-category', { detail: category }));
    }
    const menuEl = document.querySelector('#menu');
    if (menuEl) {
      const header = document.querySelector('[data-site-header]');
      const offset = header?.offsetHeight || 112;
      const top = menuEl.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  };

  return (
    <section id="cuisines" className="section-padding bg-midnight-black relative overflow-hidden">
      <NoiseOverlay />
      <div className="container-custom relative z-10">
        {/* Section Header */}
        <motion.div
          className="text-center max-w-3xl mx-auto mb-16 lg:mb-20"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <p className="eyebrow-text">OUR CUISINES</p>
          <h2 className="section-heading mb-4">A World of Cuisines, One Table.</h2>
          <p className="section-subheading mx-auto">
            Five distinct culinary traditions, each prepared with authenticity and care.
          </p>
        </motion.div>

        {/* Cuisine Rail (< lg) / Grid (lg+) */}
        {cuisines.length > 1 && (
          <HorizontalRailControls railRef={railRef} label="Scroll cuisines" />
        )}
        <div
          ref={railRef}
          className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2 -mx-4 px-4 scroll-px-4 sm:-mx-6 sm:px-6 sm:scroll-px-6 lg:mx-0 lg:px-0 lg:scroll-px-0 lg:grid lg:grid-cols-5 lg:gap-6 lg:overflow-visible lg:pb-0"
        >
          {cuisines.map((cuisine, index) => {
            const Icon = ICON_MAP[cuisine.icon] || UtensilsCrossed;
            const dishes = cuisine.popularDishes || cuisine.dishes || [];
            const imageSrc = cuisine.imageUrl || cuisine.image;
            const accent = cuisine.accentColor || 'fatcook-yellow';

            return (
              <motion.article
                key={cuisine._id || cuisine.id}
                className="group relative overflow-hidden bg-card flex flex-col shrink-0 w-[78vw] max-w-[300px] sm:w-[45vw] sm:max-w-[340px] snap-start lg:w-auto lg:max-w-none"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.6, delay: index * 0.08 }}
              >
                {/* Image */}
                <div className="relative aspect-[3/4] overflow-hidden">
                  <img
                    src={imageSrc}
                    alt={cuisine.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-midnight-black/80 via-midnight-black/20 to-transparent" />
                  <motion.div
                    className="absolute bottom-0 left-0 h-1 w-0"
                    style={{ backgroundColor: `var(--color-${accent})` }}
                    initial={{ width: 0 }}
                    whileInView={{ width: '60px' }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                  />
                </div>

                {/* Content */}
                <div className="p-6 relative flex-1 flex flex-col">
                  <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-4 group-hover:bg-white/10 transition-colors">
                    <Icon
                      className="w-6 h-6 text-logo-white"
                      aria-hidden="true"
                      style={{ color: `var(--color-${accent})` }}
                    />
                  </div>

                  <h3
                    className="text-heading-md font-semibold text-logo-white mb-2 group-hover:text-[var(--accent)] transition-colors"
                    style={{ '--accent': `var(--color-${accent})` }}
                  >
                    {cuisine.name}
                  </h3>

                  <p className="text-body-sm text-logo-white/60 mb-4 line-clamp-2">
                    {cuisine.description}
                  </p>

                  {/* Popular dishes */}
                  <div className="flex flex-wrap gap-2 mb-5">
                    {dishes.slice(0, 3).map((dish, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 text-caption text-logo-white/50 bg-white/5 border border-white/10"
                      >
                        {dish}
                      </span>
                    ))}
                  </div>

                  {/* Explore link */}
                  <motion.button
                    type="button"
                    onClick={() => handleExploreCuisine(cuisine)}
                    className="mt-auto w-full flex items-center justify-between px-4 py-3 text-body-sm font-medium text-logo-white/75 bg-transparent border border-white/10 hover:border-[var(--accent)] hover:text-[var(--accent)] transition-all cursor-pointer"
                    style={{ '--accent': `var(--color-${accent})` }}
                    whileHover={{ x: 4 }}
                  >
                    Explore {cuisine.name}
                    <span>→</span>
                  </motion.button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
