import { useState, useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Star, Quote, ChevronLeft, ChevronRight, UserCircle, X, Loader2, MessageSquarePlus } from 'lucide-react';
import NoiseOverlay from './NoiseOverlay';
import HorizontalRailControls from './HorizontalRailControls';
import { fetchPublishedReviews, submitPublicReview } from '../utils/api';

const FALLBACK_REVIEWS = [
  {
    id: 1,
    customerName: 'Priya Sharma',
    location: 'Baner, Pune',
    rating: 5,
    comment:
      "The Paneer Peshawari is hands down the best I've had in Pune. My family and I come here every other weekend. The ambiance is perfect for family dinners — warm, welcoming, and the staff remembers your preferences.",
    tags: ['Family Dining', 'Regular Customer'],
    isVerified: true,
  },
  {
    id: 2,
    customerName: 'Rohit Mehta',
    location: 'Balewadi, Pune',
    rating: 5,
    comment:
      'Finally a place that does Jain food properly without compromising on flavour. The FatCook Special Pasta (Jain version) is incredible. Great spot for both casual meals and special occasions.',
    tags: ['Jain Friendly', 'Italian'],
    isVerified: true,
  },
  {
    id: 3,
    customerName: 'Anjali Deshpande',
    location: 'Aundh, Pune',
    rating: 5,
    comment:
      "Celebrated my parents' 30th anniversary here. The team went above and beyond — customised menu, beautiful setup, and the food was exceptional. The Mexican platter and hot brownie were highlights.",
    tags: ['Celebrations', 'Mexican', 'Desserts'],
    isVerified: true,
  },
];

export default function Testimonials() {
  const [reviews, setReviews] = useState(FALLBACK_REVIEWS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(1);
  const railRef = useRef(null);

  // Leave a Review modal
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    rating: 5,
    title: '',
    comment: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState('');
  const [submitErr, setSubmitErr] = useState('');

  useEffect(() => {
    let active = true;
    fetchPublishedReviews()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : [];
        if (list.length > 0) setReviews(list);
      })
      .catch(() => {
        // Keep graceful fallback
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const updateItemsPerView = () => {
      if (window.innerWidth >= 1024) setItemsPerView(3);
      else if (window.innerWidth >= 768) setItemsPerView(2);
      else setItemsPerView(1);
    };
    updateItemsPerView();
    window.addEventListener('resize', updateItemsPerView);
    return () => window.removeEventListener('resize', updateItemsPerView);
  }, []);

  const maxIndex = Math.max(0, reviews.length - itemsPerView);
  const safeIndex = Math.min(currentIndex, maxIndex);

  const next = useCallback(() => {
    setCurrentIndex((prev) => Math.min(prev + 1, maxIndex));
  }, [maxIndex]);

  const prev = useCallback(() => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  }, []);

  const visibleReviews = reviews.slice(safeIndex, safeIndex + itemsPerView);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setSubmitErr('');
    setSubmitMsg('');
    setSubmitting(true);
    try {
      await submitPublicReview({
        customerName: form.customerName.trim(),
        customerEmail: form.customerEmail.trim(),
        rating: Number(form.rating),
        title: form.title.trim(),
        comment: form.comment.trim(),
      });
      setSubmitMsg('Thank you! Your review has been submitted for approval.');
      setForm({ customerName: '', customerEmail: '', rating: 5, title: '', comment: '' });
    } catch (err) {
      setSubmitErr(err?.message || 'Failed to submit review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="testimonials" className="section-padding bg-midnight-black relative overflow-hidden">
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
          <p className="eyebrow-text">TESTIMONIALS</p>
          <h2 className="section-heading mb-4">Stories from Our Tables.</h2>
          <p className="section-subheading mx-auto mb-6">
            Real experiences from guests who&apos;ve made memories at Fatcook.
          </p>
          <button
            type="button"
            onClick={() => {
              setSubmitMsg('');
              setSubmitErr('');
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-fatcook-yellow/50 text-fatcook-yellow text-body-sm font-semibold hover:bg-fatcook-yellow hover:text-midnight-black transition-colors cursor-pointer"
          >
            <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
            Share Your Experience
          </button>
        </motion.div>

        {/* Testimonials: Horizontal Swipe Rail (< lg) / 3-Column Carousel (lg+) */}
        <div className="relative">
          {reviews.length > 1 && (
            <HorizontalRailControls railRef={railRef} label="Scroll testimonials" />
          )}

          {/* Mobile & Tablet Swipeable Rail */}
          <div
            ref={railRef}
            className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2 -mx-4 px-4 scroll-px-4 sm:-mx-6 sm:px-6 sm:scroll-px-6 lg:hidden"
          >
            {reviews.map((review, index) => (
              <motion.article
                key={review._id || review.id}
                className="group relative p-6 bg-card border border-white/10 hover:border-fatcook-yellow/30 transition-all duration-300 flex flex-col justify-between shrink-0 w-[84vw] max-w-[340px] sm:w-[46vw] sm:max-w-[380px] snap-start"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.2) }}
              >
                <div>
                  <Quote className="w-8 h-8 text-fatcook-yellow/30 mb-4" aria-hidden="true" />
                  <div className="flex items-center gap-1 mb-4" aria-label={`Rated ${review.rating} out of 5`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < review.rating ? 'text-fatcook-yellow fill-current' : 'text-white/20'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  {review.title && (
                    <h3 className="text-body-md font-semibold text-logo-white mb-2">
                      {review.title}
                    </h3>
                  )}
                  <p className="text-body-md text-logo-white/75 leading-relaxed mb-6">
                    &ldquo;{review.comment || review.text}&rdquo;
                  </p>
                </div>
                <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <UserCircle className="w-9 h-9 text-logo-white/40 shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-body-sm font-semibold text-logo-white truncate">
                        {review.customerName || review.name}
                      </p>
                      <p className="text-caption text-logo-white/50 truncate">
                        {review.location || 'Verified Guest'}
                      </p>
                    </div>
                  </div>
                  {Array.isArray(review.tags) && review.tags[0] && (
                    <span className="px-2.5 py-1 bg-white/5 border border-white/10 text-[0.6875rem] text-logo-white/60 shrink-0">
                      {review.tags[0]}
                    </span>
                  )}
                </div>
              </motion.article>
            ))}
          </div>

          {/* Desktop 3-Column Carousel */}
          <div className="hidden lg:grid lg:grid-cols-3 gap-8">
            {visibleReviews.map((review, index) => (
              <motion.article
                key={review._id || review.id}
                className="group relative p-6 lg:p-8 bg-card border border-white/10 hover:border-fatcook-yellow/30 transition-all duration-300 flex flex-col justify-between"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: index * 0.06 }}
              >
                <div>
                  <Quote className="w-8 h-8 text-fatcook-yellow/30 mb-4" aria-hidden="true" />

                  <div className="flex items-center gap-1 mb-4" aria-label={`Rated ${review.rating} out of 5`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < review.rating ? 'text-fatcook-yellow fill-current' : 'text-white/20'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>

                  {review.title && (
                    <h3 className="text-body-md font-semibold text-logo-white mb-2">
                      {review.title}
                    </h3>
                  )}

                  <p className="text-body-md text-logo-white/75 leading-relaxed mb-6">
                    &ldquo;{review.comment || review.text}&rdquo;
                  </p>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <UserCircle className="w-9 h-9 text-logo-white/40 shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-body-sm font-semibold text-logo-white truncate">
                        {review.customerName || review.name}
                      </p>
                      <p className="text-caption text-logo-white/50 truncate">
                        {review.location || 'Verified Guest'}
                      </p>
                    </div>
                  </div>

                  {Array.isArray(review.tags) && review.tags[0] && (
                    <span className="px-2.5 py-1 bg-white/5 border border-white/10 text-[0.6875rem] text-logo-white/60 shrink-0">
                      {review.tags[0]}
                    </span>
                  )}
                </div>
              </motion.article>
            ))}
          </div>

          {maxIndex > 0 && (
            <div className="hidden lg:flex items-center justify-center gap-4 mt-10">
              <button
                type="button"
                onClick={prev}
                disabled={safeIndex === 0}
                className="w-11 h-11 rounded-full border border-white/15 flex items-center justify-center text-logo-white/75 hover:border-fatcook-yellow hover:text-fatcook-yellow disabled:opacity-30 transition-colors cursor-pointer"
                aria-label="Previous testimonials"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={next}
                disabled={safeIndex >= maxIndex}
                className="w-11 h-11 rounded-full border border-white/15 flex items-center justify-center text-logo-white/75 hover:border-fatcook-yellow hover:text-fatcook-yellow disabled:opacity-30 transition-colors cursor-pointer"
                aria-label="Next testimonials"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Leave a Review Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !submitting && setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-midnight-black border border-white/15 rounded-lg overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-heading-md font-bold text-logo-white">Share Your Experience</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-logo-white/60 hover:text-logo-white cursor-pointer"
                aria-label="Close review form"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmitReview} className="p-6 space-y-4">
              {submitMsg && (
                <div className="p-3 bg-green-500/15 border border-green-500/30 text-green-300 text-body-sm">
                  {submitMsg}
                </div>
              )}
              {submitErr && (
                <div className="p-3 bg-fatcook-magenta/10 border border-fatcook-magenta/40 text-fatcook-magenta text-body-sm">
                  {submitErr}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  value={form.customerName}
                  onChange={(e) => setForm((p) => ({ ...p, customerName: e.target.value }))}
                  placeholder="Your Name *"
                  className="input-field !py-2.5 !text-body-sm"
                />
                <input
                  type="email"
                  required
                  value={form.customerEmail}
                  onChange={(e) => setForm((p) => ({ ...p, customerEmail: e.target.value }))}
                  placeholder="Your Email *"
                  className="input-field !py-2.5 !text-body-sm"
                />
              </div>

              <div className="grid sm:grid-cols-[1fr_140px] gap-4">
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Headline (optional)"
                  className="input-field !py-2.5 !text-body-sm"
                />
                <select
                  value={form.rating}
                  onChange={(e) => setForm((p) => ({ ...p, rating: Number(e.target.value) }))}
                  className="input-field !py-2.5 !text-body-sm"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n} className="bg-midnight-black">
                      {n} Star{n === 1 ? '' : 's'}
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                rows={4}
                required
                value={form.comment}
                onChange={(e) => setForm((p) => ({ ...p, comment: e.target.value }))}
                placeholder="Tell us about your meal and experience..."
                className="input-field !py-2.5 !text-body-sm resize-none"
              />

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-white/20 text-logo-white text-body-sm font-semibold cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-fatcook-yellow text-midnight-black text-body-sm font-semibold cursor-pointer"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
