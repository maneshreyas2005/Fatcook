import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, Users, Leaf, Award, Star, Utensils } from 'lucide-react';
import NoiseOverlay from './NoiseOverlay';
import { fetchPublicSectionContent } from '../utils/api';

const ICON_MAP = { Heart, Users, Leaf, Award, Star, Utensils };

const DEFAULT_STORY = {
  eyebrow: 'OUR STORY',
  heading: 'Good Food Brings People Together.',
  subheading:
    'Eight years, countless meals, and one unwavering belief: the best moments happen around the table.',
  storyPoints: [
    {
      icon: 'Heart',
      title: 'Family First',
      description:
        'Founded by a family that believes the best memories are made around a shared table. Every recipe carries a story, every dish carries love.',
    },
    {
      icon: 'Users',
      title: 'Community Rooted',
      description:
        "From birthday celebrations to Sunday family lunches, Fatcook has been part of Baner's milestones for over eight years. We grow as you grow.",
    },
    {
      icon: 'Leaf',
      title: 'Pure Vegetarian Philosophy',
      description:
        'Not a compromise, but a celebration. We prove vegetarian cuisine can be diverse, indulgent, and deeply satisfying across every culinary tradition.',
    },
    {
      icon: 'Award',
      title: 'Quality Without Compromise',
      description:
        "Fresh ingredients sourced daily, spices ground in-house, dough fermented overnight. The details you don't see are the ones you taste.",
    },
  ],
  timeline: [
    { year: '2016', title: 'The Beginning', detail: 'Fatcook opens its doors on Baner–Balewadi Road with a vision: pure vegetarian, multi-cuisine, family dining.' },
    { year: '2018', title: 'Menu Expansion', detail: 'Italian and Mexican cuisines added. The FatCook Special Pasta becomes an instant signature dish.' },
    { year: '2020', title: 'Resilience', detail: 'Adapted through challenging times, introducing contactless dining and expanded delivery partnerships.' },
    { year: '2022', title: 'Renovation', detail: 'Interior refresh with private dining spaces, enhanced ambiance, and dedicated family celebration areas.' },
    { year: '2024', title: 'Today', detail: 'Eight years strong. Serving generations of families. Still the same passion, still the same table.' },
  ],
};

export default function OurStory() {
  const [content, setContent] = useState(DEFAULT_STORY);

  useEffect(() => {
    let active = true;
    fetchPublicSectionContent('story')
      .then((res) => {
        if (!active || !res?.data) return;
        const d = res.data;
        setContent({
          eyebrow: d.eyebrow || DEFAULT_STORY.eyebrow,
          heading: d.heading || DEFAULT_STORY.heading,
          subheading: d.subheading || DEFAULT_STORY.subheading,
          storyPoints:
            Array.isArray(d.storyPoints) && d.storyPoints.length > 0
              ? [...d.storyPoints].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
              : DEFAULT_STORY.storyPoints,
          timeline:
            Array.isArray(d.timeline) && d.timeline.length > 0
              ? [...d.timeline].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
              : DEFAULT_STORY.timeline,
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
    <section id="story" className="section-padding bg-midnight-black text-logo-white relative overflow-hidden">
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
          <p className="eyebrow-text" style={{ color: 'var(--fatcook-yellow)' }}>
            {content.eyebrow}
          </p>
          <h2 className="section-heading mb-4 text-logo-white">{content.heading}</h2>
          <p className="section-subheading mx-auto text-logo-white/70">{content.subheading}</p>
        </motion.div>

        {/* Story Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mb-16 lg:mb-20">
          {content.storyPoints.map((point, index) => {
            const Icon = ICON_MAP[point.icon] || Heart;
            return (
              <motion.article
                key={point._id || `${point.title}-${index}`}
                className="group p-6 lg:p-8 bg-logo-white/5 border border-logo-white/10 hover:border-fatcook-yellow/30 hover:bg-logo-white/10 transition-all duration-500"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <div className="w-14 h-14 rounded-full bg-fatcook-yellow/10 flex items-center justify-center mb-5 group-hover:bg-fatcook-yellow group-hover:text-midnight-black transition-all duration-300">
                  <Icon className="w-7 h-7 text-fatcook-yellow group-hover:text-midnight-black transition-colors" aria-hidden="true" />
                </div>
                <h3 className="text-heading-md font-semibold text-logo-white mb-3">{point.title}</h3>
                <p className="text-body-md text-logo-white/60 leading-relaxed">{point.description}</p>
              </motion.article>
            );
          })}
        </div>

        {/* Journey Timeline */}
        {content.timeline.length > 0 && (
          <motion.div
            className="relative max-w-3xl mx-auto"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-fatcook-yellow/30 via-fatcook-magenta/30 to-transparent" />

            <div className="space-y-8 sm:space-y-12">
              {content.timeline.map((milestone, index) => (
                <motion.div
                  key={milestone._id || `${milestone.year}-${index}`}
                  className={`relative flex items-center gap-3 sm:gap-8 ${index % 2 === 0 ? 'flex-row' : 'flex-row-reverse'}`}
                  initial={{ opacity: 0, x: index % 2 === 0 ? -40 : 40 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ duration: 0.5, delay: 0.2 + index * 0.06 }}
                >
                  <div className={`w-1/2 min-w-0 ${index % 2 === 0 ? 'pr-3 sm:pr-8 text-right' : 'pl-3 sm:pl-8 text-left'}`}>
                    <p className="text-2xl sm:text-display-lg font-bold text-fatcook-yellow mb-1 sm:mb-2">{milestone.year}</p>
                    <h4 className="text-sm sm:text-heading-md font-semibold text-logo-white mb-1 sm:mb-2">{milestone.title}</h4>
                    <p className="text-xs sm:text-body-md text-logo-white/60 leading-relaxed">{milestone.detail}</p>
                  </div>

                  <div className="flex-shrink-0 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-fatcook-yellow border-4 border-midnight-black z-10 relative" />

                  <div className="w-1/2" />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
