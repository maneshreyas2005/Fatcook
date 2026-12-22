export const DEFAULT_HERO_SLIDES = [
  {
    id: 'default-1',
    url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1920&q=85',
    alt: 'Vibrant bowl of freshly prepared vegetarian multi-cuisine dishes at Fatcook',
  },
  {
    id: 'default-2',
    url: 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=1920&q=85',
    alt: 'Artisan vegetarian gourmet meal served fresh at Fatcook',
  },
  {
    id: 'default-3',
    url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1920&q=85',
    alt: 'Warm family dining atmosphere inside Fatcook Baner, Pune',
  },
];

export const HERO_SLIDES_UPDATED_EVENT = 'hero-slides-updated';

export function normalizeSlide(item, index = 0) {
  if (!item) return null;

  if (typeof item === 'string') {
    const trimmed = item.trim();
    if (!trimmed) return null;
    return {
      id: `local-${index}-${trimmed.slice(-16)}`,
      url: trimmed,
      alt: `Fatcook hero showcase slide ${index + 1}`,
    };
  }

  const url = item.imageUrl || item.url || '';
  if (!url) return null;

  return {
    id: item._id || item.id || `api-${index}-${url.slice(-16)}`,
    url,
    alt: item.altText || item.caption || `Fatcook hero showcase slide ${index + 1}`,
  };
}

export function readLocalHeroSlides() {
  try {
    const raw = localStorage.getItem('fatcook_admin_content');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    const list = parsed?.sections?.hero?.images;
    if (!Array.isArray(list)) return [];
    return list.map((item, i) => normalizeSlide(item, i)).filter(Boolean);
  } catch {
    return [];
  }
}

export async function loadHeroSlides() {
  // 1. Try live backend API first with a quick timeout so offline dev stays instant
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 1800);

  try {
    const res = await fetch('/api/images/sections/hero', {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const payload = await res.json();
      const apiSlides = Array.isArray(payload?.data)
        ? payload.data.map((item, i) => normalizeSlide(item, i)).filter(Boolean)
        : [];
      if (apiSlides.length > 0) return apiSlides;
    }
  } catch {
    clearTimeout(timeoutId);
  }

  // 2. Fallback to Admin Panel localStorage configuration
  const localSlides = readLocalHeroSlides();
  if (localSlides.length > 0) return localSlides;

  // 3. Curated defaults
  return DEFAULT_HERO_SLIDES;
}
