import { useState, useEffect, useCallback } from 'react';
import {
  UtensilsCrossed,
  Image as ImageIcon,
  Calendar,
  Tag,
  MessageSquare,
  Inbox,
  Star,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { fetchDashboardStats } from '../../utils/api';

export default function DashboardOverview({ onNavigateTab }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const retry = useCallback(() => {
    setLoading(true);
    setError('');
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    fetchDashboardStats()
      .then((res) => {
        if (!active) return;
        setStats(res?.data || null);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'Failed to load dashboard overview');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  if (loading) {
    return (
      <div className="bg-card border border-white/10 rounded-lg py-20 flex flex-col items-center">
        <Loader2 className="w-8 h-8 text-fatcook-yellow animate-spin mb-3" />
        <p className="text-body-sm text-logo-white/60">Loading live restaurant metrics...</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="bg-card border border-red-500/30 rounded-lg py-14 px-6 text-center">
        <AlertCircle className="w-9 h-9 text-fatcook-magenta mx-auto mb-3" />
        <p className="text-body-sm text-logo-white/80 mb-4">{error || 'No stats available'}</p>
        <button
          type="button"
          onClick={retry}
          className="px-5 py-2 bg-fatcook-yellow text-midnight-black font-semibold text-body-sm cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  const ov = stats.overview || {};
  const recent = stats.recentActivity || {};

  const cards = [
    {
      label: 'Menu Dishes',
      value: ov.totalDishes ?? 0,
      sub: `${ov.activeDishes ?? 0} available • ${(ov.totalDishes ?? 0) - (ov.activeDishes ?? 0)} unavailable`,
      icon: UtensilsCrossed,
      accent: 'text-fatcook-yellow',
      tab: 'section-details',
    },
    {
      label: 'Signature & Cuisines',
      value: ov.totalSignatureDishes ?? 0,
      sub: `${ov.totalCuisines ?? 0} live cuisines`,
      icon: Star,
      accent: 'text-fatcook-magenta',
      tab: 'section-details',
    },
    {
      label: 'Table Inquiries',
      value: ov.newInquiries ?? 0,
      sub: `${ov.totalInquiries ?? 0} total requests`,
      icon: Inbox,
      accent: 'text-fatcook-yellow',
      tab: 'inquiries',
    },
    {
      label: 'Website Images',
      value: ov.totalImages ?? 0,
      sub: 'Hero & Gallery media',
      icon: ImageIcon,
      accent: 'text-logo-white',
      tab: 'section-details',
    },
    {
      label: 'Active Festivals',
      value: ov.activeFestivals ?? 0,
      sub: `${ov.upcomingFestivals ?? 0} upcoming`,
      icon: Calendar,
      accent: 'text-fatcook-magenta',
      tab: 'festivals',
    },
    {
      label: 'Active Discounts',
      value: ov.activeDiscounts ?? 0,
      sub: `${ov.totalDiscounts ?? 0} total codes`,
      icon: Tag,
      accent: 'text-fatcook-yellow',
      tab: 'discounts',
    },
    {
      label: 'Guest Reviews',
      value: ov.publishedReviews ?? 0,
      sub: `${ov.averageRating ?? 0}★ avg (${ov.totalReviews ?? 0} total)`,
      icon: MessageSquare,
      accent: 'text-logo-white',
      tab: 'reviews',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Live Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <button
            key={c.label}
            type="button"
            onClick={() => onNavigateTab?.(c.tab)}
            className="text-left bg-card border border-white/10 hover:border-fatcook-yellow/40 rounded-lg p-5 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-caption uppercase tracking-wider text-logo-white/50">{c.label}</span>
              <c.icon className={`w-5 h-5 ${c.accent}`} />
            </div>
            <p className="text-display-md font-bold text-logo-white">{c.value}</p>
            <p className="text-caption text-logo-white/60 mt-1">{c.sub}</p>
          </button>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="bg-card border border-white/10 rounded-lg p-5 space-y-4">
          <h3 className="text-heading-md font-semibold text-logo-white">Recent Table Inquiries</h3>
          {(recent.inquiries || []).length === 0 ? (
            <p className="text-body-sm text-logo-white/50 py-4">No inquiries yet.</p>
          ) : (
            <ul className="space-y-2.5">
              {recent.inquiries.map((inq) => (
                <li key={inq._id} className="p-3 bg-white/5 border border-white/10 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-body-sm font-semibold text-logo-white truncate">{inq.customerName}</p>
                    <p className="text-caption text-logo-white/50">{inq.partySize} guests • {inq.phone}</p>
                  </div>
                  <span className="px-2 py-0.5 bg-fatcook-yellow/15 text-fatcook-yellow text-caption uppercase">
                    {inq.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-card border border-white/10 rounded-lg p-5 space-y-4">
          <h3 className="text-heading-md font-semibold text-logo-white">Recently Updated Dishes</h3>
          {(recent.dishes || []).length === 0 ? (
            <p className="text-body-sm text-logo-white/50 py-4">No dishes yet.</p>
          ) : (
            <ul className="space-y-2.5">
              {recent.dishes.map((dish) => (
                <li key={dish._id} className="p-3 bg-white/5 border border-white/10 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-body-sm font-semibold text-logo-white truncate">{dish.name}</p>
                    <p className="text-caption text-logo-white/50">{dish.category}</p>
                  </div>
                  <span className="text-body-sm font-bold text-fatcook-yellow">₹{dish.price}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-card border border-white/10 rounded-lg p-5 space-y-4">
          <h3 className="text-heading-md font-semibold text-logo-white">Latest Published Reviews</h3>
          {(recent.reviews || []).length === 0 ? (
            <p className="text-body-sm text-logo-white/50 py-4">No published reviews yet.</p>
          ) : (
            <ul className="space-y-2.5">
              {recent.reviews.map((rev) => (
                <li key={rev._id} className="p-3 bg-white/5 border border-white/10 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-body-sm font-semibold text-logo-white truncate">{rev.customerName}</p>
                    <p className="text-caption text-logo-white/50 truncate">{rev.title || 'Verified guest'}</p>
                  </div>
                  <span className="text-body-sm font-bold text-fatcook-yellow">{rev.rating}★</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
