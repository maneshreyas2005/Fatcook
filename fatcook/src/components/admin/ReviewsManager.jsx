import { useState, useEffect, useCallback } from 'react';
import {
  Star,
  Loader2,
  Trash2,
  MessageSquare,
  AlertCircle,
  CheckCircle2,
  Award,
} from 'lucide-react';
import {
  fetchAdminReviews,
  toggleReviewPublish,
  toggleReviewFeatured,
  respondToReview,
  deleteReview,
} from '../../utils/api';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'published', label: 'Published' },
  { id: 'pending', label: 'Pending' },
  { id: 'featured', label: 'Featured' },
];

export default function ReviewsManager({ onToast }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [reloadKey, setReloadKey] = useState(0);

  const [replyTarget, setReplyTarget] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [savingReply, setSavingReply] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const notify = useCallback(
    (msg, type = 'success') => {
      if (typeof onToast === 'function') onToast(msg, type);
    },
    [onToast]
  );

  useEffect(() => {
    let active = true;
    fetchAdminReviews()
      .then((res) => {
        if (!active) return;
        setReviews(Array.isArray(res?.data) ? res.data : []);
        setError('');
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'Failed to load reviews');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const filtered = reviews.filter((r) => {
    if (filter === 'published') return r.isPublished;
    if (filter === 'pending') return !r.isPublished;
    if (filter === 'featured') return r.isFeatured;
    return true;
  });

  const handleTogglePublish = async (review) => {
    try {
      const res = await toggleReviewPublish(review._id);
      if (res?.data) setReviews((prev) => prev.map((r) => (r._id === review._id ? res.data : r)));
      notify(res?.message || 'Review visibility updated', 'info');
    } catch (err) {
      notify(err?.message || 'Failed to update review', 'error');
    }
  };

  const handleToggleFeatured = async (review) => {
    try {
      const res = await toggleReviewFeatured(review._id);
      if (res?.data) setReviews((prev) => prev.map((r) => (r._id === review._id ? res.data : r)));
      notify(res?.message || 'Featured status updated', 'info');
    } catch (err) {
      notify(err?.message || 'Failed to update featured status', 'error');
    }
  };

  const handleSaveReply = async (e) => {
    e.preventDefault();
    if (!replyTarget || !replyText.trim()) return;
    setSavingReply(true);
    try {
      const res = await respondToReview(replyTarget._id, replyText.trim());
      if (res?.data) setReviews((prev) => prev.map((r) => (r._id === replyTarget._id ? res.data : r)));
      setReplyTarget(null);
      setReplyText('');
      notify('Response saved');
    } catch (err) {
      notify(err?.message || 'Failed to save response', 'error');
    } finally {
      setSavingReply(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteReview(deleteTarget._id);
      setReviews((prev) => prev.filter((r) => r._id !== deleteTarget._id));
      setDeleteTarget(null);
      notify('Review deleted', 'info');
    } catch (err) {
      notify(err?.message || 'Failed to delete review', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const publishedCount = reviews.filter((r) => r.isPublished).length;

  return (
    <div className="space-y-6">
      <div className="bg-card border border-white/10 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-caption uppercase tracking-wider text-logo-white/50">Customer Reviews</p>
          <h2 className="text-heading-lg font-bold text-logo-white mt-0.5">
            {publishedCount} Published • {reviews.length} Total
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-3.5 py-2 text-caption font-semibold border cursor-pointer ${
                filter === f.id
                  ? 'bg-fatcook-yellow text-midnight-black border-fatcook-yellow'
                  : 'bg-white/5 text-logo-white/75 border-white/10 hover:border-fatcook-yellow/40'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="bg-card border border-white/10 rounded-lg py-16 flex flex-col items-center">
          <Loader2 className="w-8 h-8 text-fatcook-yellow animate-spin mb-3" />
          <p className="text-body-sm text-logo-white/60">Loading reviews...</p>
        </div>
      )}

      {!loading && error && (
        <div className="bg-card border border-red-500/30 rounded-lg py-12 px-6 text-center">
          <AlertCircle className="w-9 h-9 text-fatcook-magenta mx-auto mb-3" />
          <p className="text-body-sm text-logo-white/80 mb-4">{error}</p>
          <button
            type="button"
            onClick={() => { setLoading(true); setReloadKey((k) => k + 1); }}
            className="px-5 py-2 bg-fatcook-yellow text-midnight-black font-semibold text-body-sm cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="bg-card border border-white/10 rounded-lg py-14 px-6 text-center">
          <MessageSquare className="w-10 h-10 text-logo-white/30 mx-auto mb-3" />
          <p className="text-body-md text-logo-white/70">No reviews match this filter.</p>
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="space-y-3">
          {filtered.map((review) => (
            <div key={review._id} className="bg-card border border-white/10 rounded-lg p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-heading-md font-bold text-logo-white">{review.customerName}</h3>
                    <div className="flex items-center gap-0.5 text-fatcook-yellow">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${i < review.rating ? 'fill-current' : 'text-white/20'}`}
                        />
                      ))}
                    </div>
                    {review.isVerified && (
                      <span className="inline-flex items-center gap-1 text-caption text-fatcook-yellow">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                      </span>
                    )}
                  </div>
                  {review.title && (
                    <p className="text-body-sm font-semibold text-logo-white/90 mt-1">{review.title}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(review)}
                    className={`px-3 py-1.5 text-caption font-semibold border cursor-pointer ${
                      review.isPublished
                        ? 'bg-green-500/15 text-green-400 border-green-500/30'
                        : 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30'
                    }`}
                  >
                    {review.isPublished ? 'Published' : 'Pending'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFeatured(review)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 text-caption font-semibold border cursor-pointer ${
                      review.isFeatured
                        ? 'bg-fatcook-yellow/15 text-fatcook-yellow border-fatcook-yellow/35'
                        : 'bg-white/5 text-logo-white/70 border-white/10'
                    }`}
                  >
                    <Award className="w-3.5 h-3.5" />
                    {review.isFeatured ? 'Featured' : 'Feature'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setReplyTarget(review);
                      setReplyText(review.adminResponse?.text || '');
                    }}
                    className="px-3 py-1.5 text-caption font-semibold bg-white/5 border border-white/10 text-logo-white/80 hover:border-fatcook-yellow cursor-pointer"
                  >
                    Reply
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(review)}
                    className="p-2 bg-white/5 border border-white/10 text-logo-white/80 hover:text-fatcook-magenta cursor-pointer"
                    aria-label="Delete review"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-body-sm text-logo-white/75 leading-relaxed">{review.comment}</p>

              {review.adminResponse?.text && (
                <div className="p-3 bg-white/5 border-l-2 border-fatcook-yellow text-caption text-logo-white/75">
                  <span className="font-semibold text-fatcook-yellow">Owner Reply: </span>
                  {review.adminResponse.text}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Reply Modal */}
      {replyTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => !savingReply && setReplyTarget(null)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg bg-midnight-black border border-white/15 rounded-lg p-6">
            <h3 className="text-heading-md font-bold text-logo-white mb-2">
              Reply to {replyTarget.customerName}
            </h3>
            <form onSubmit={handleSaveReply} className="space-y-4">
              <textarea
                rows={4}
                required
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Thank you for dining with us..."
                className="input-field !py-2.5 !text-body-sm resize-none"
              />
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setReplyTarget(null)} className="px-4 py-2 border border-white/20 text-logo-white text-body-sm font-semibold cursor-pointer">Cancel</button>
                <button type="submit" disabled={savingReply} className="inline-flex items-center gap-2 px-5 py-2 bg-fatcook-yellow text-midnight-black text-body-sm font-semibold cursor-pointer">
                  {savingReply && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save Reply
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => !deleting && setDeleteTarget(null)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md bg-midnight-black border border-white/15 rounded-lg p-6">
            <h3 className="text-heading-md font-bold text-logo-white mb-2">Delete Review?</h3>
            <p className="text-body-sm text-logo-white/70 mb-6">
              Permanently remove the review from {deleteTarget.customerName}?
            </p>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setDeleteTarget(null)} className="px-4 py-2 border border-white/20 text-logo-white text-body-sm font-semibold cursor-pointer">Cancel</button>
              <button type="button" disabled={deleting} onClick={handleDelete} className="px-5 py-2 bg-fatcook-magenta text-logo-white text-body-sm font-semibold cursor-pointer">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
