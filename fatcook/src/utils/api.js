const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const API_BASE = rawApiUrl
  ? (rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`)
  : '/api';

export async function apiFetch(path, options = {}) {
  const { body, headers = {}, ...rest } = options;
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    ...rest,
    headers: isFormData
      ? headers
      : { 'Content-Type': 'application/json', ...headers },
    body: body === undefined
      ? undefined
      : isFormData
        ? body
        : JSON.stringify(body),
  });

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await response.json();
  }

  if (!response.ok) {
    const error = new Error(
      payload?.message ||
      payload?.errors?.[0]?.msg ||
      `Request failed (${response.status})`
    );
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  return payload;
}

// Auth
export const loginAdmin = (email, password) =>
  apiFetch('/auth/login', {
    method: 'POST',
    body: { email, password },
  });

export const logoutAdmin = () =>
  apiFetch('/auth/logout', { method: 'POST' });

export const getCurrentAdmin = () =>
  apiFetch('/auth/me', { method: 'GET' });

// Signature Dishes
export const fetchPublicSignatureDishes = () =>
  apiFetch('/signature-dishes/public', { method: 'GET' });

export const fetchAdminSignatureDishes = (params = {}) => {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      qs.set(key, String(value));
    }
  });
  const suffix = qs.toString() ? `?${qs.toString()}` : '';
  return apiFetch(`/signature-dishes${suffix}`, { method: 'GET' });
};

export const createSignatureDish = (formData) =>
  apiFetch('/signature-dishes', {
    method: 'POST',
    body: formData,
  });

export const updateSignatureDish = (id, formData) =>
  apiFetch(`/signature-dishes/${id}`, {
    method: 'PUT',
    body: formData,
  });

export const reorderSignatureDishes = (orderedIds) =>
  apiFetch('/signature-dishes/reorder', {
    method: 'PATCH',
    body: { orderedIds },
  });

export const toggleDishPublish = (id) =>
  apiFetch(`/signature-dishes/${id}/toggle-publish`, { method: 'PATCH' });

export const toggleDishAvailability = (id) =>
  apiFetch(`/signature-dishes/${id}/toggle-availability`, { method: 'PATCH' });

export const deleteSignatureDish = (id) =>
  apiFetch(`/signature-dishes/${id}`, { method: 'DELETE' });

// Section Images (Hero Slider, Gallery, etc.)
export const fetchPublicSectionImages = (sectionId) =>
  apiFetch(`/images/sections/${sectionId}`, { method: 'GET' });

export const fetchAdminSectionImages = (sectionId) =>
  apiFetch(`/images/admin/sections?sectionId=${encodeURIComponent(sectionId)}&limit=100`, { method: 'GET' });

export const uploadAdminSectionImages = (sectionId, files) => {
  const fd = new FormData();
  fd.append('sectionId', sectionId);
  Array.from(files).forEach((file) => fd.append('images', file));
  return apiFetch('/images/admin/sections/upload', { method: 'POST', body: fd });
};

export const addAdminSectionImageUrl = (payload) =>
  apiFetch('/images/admin/sections/url', { method: 'POST', body: payload });

export const updateAdminSectionImage = (id, payload) =>
  apiFetch(`/images/admin/sections/${id}`, { method: 'PUT', body: payload });

export const reorderAdminSectionImages = (sectionId, imageOrders) =>
  apiFetch('/images/admin/sections/reorder', {
    method: 'PUT',
    body: { sectionId, imageOrders },
  });

export const deleteAdminSectionImage = (id) =>
  apiFetch(`/images/admin/sections/${id}`, { method: 'DELETE' });

// Structured Section Content ('brand' | 'story')
export const fetchPublicSectionContent = (key) =>
  apiFetch(`/section-content/${key}`, { method: 'GET' });

export const updateAdminSectionContent = (key, body) =>
  apiFetch(`/section-content/${key}`, { method: 'PUT', body });

// Site Settings (Visit Us, Contact, Hours, Platforms)
export const fetchPublicSettings = () =>
  apiFetch('/settings', { method: 'GET' });

export const fetchAdminSettings = () =>
  apiFetch('/settings/admin', { method: 'GET' });

export const updateAdminSettings = (payload) =>
  apiFetch('/settings/admin', { method: 'PUT', body: payload });

// Cuisines (Explore Cuisines)
export const fetchPublicCuisines = () =>
  apiFetch('/cuisines/public', { method: 'GET' });

export const fetchAdminCuisines = () =>
  apiFetch('/cuisines', { method: 'GET' });

export const createCuisine = (formData) =>
  apiFetch('/cuisines', { method: 'POST', body: formData });

export const updateCuisine = (id, formData) =>
  apiFetch(`/cuisines/${id}`, { method: 'PUT', body: formData });

export const reorderCuisines = (orderedIds) =>
  apiFetch('/cuisines/reorder', { method: 'PATCH', body: { orderedIds } });

export const toggleCuisinePublish = (id) =>
  apiFetch(`/cuisines/${id}/toggle-publish`, { method: 'PATCH' });

export const deleteCuisine = (id) =>
  apiFetch(`/cuisines/${id}`, { method: 'DELETE' });

// Menu Dishes (Our Menu)
export const fetchPublicDishes = (params = {}) => {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  });
  const suffix = qs.toString() ? `?${qs.toString()}` : '';
  return apiFetch(`/dishes/public${suffix}`, { method: 'GET' });
};

export const fetchAdminDishes = (params = {}) => {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  });
  const suffix = qs.toString() ? `?${qs.toString()}` : '';
  return apiFetch(`/dishes${suffix}`, { method: 'GET' });
};

export const createMenuDish = (formData) =>
  apiFetch('/dishes', { method: 'POST', body: formData });

export const updateMenuDish = (id, formData) =>
  apiFetch(`/dishes/${id}`, { method: 'PUT', body: formData });

export const reorderMenuDishes = (orderedIds) =>
  apiFetch('/dishes/reorder', { method: 'PATCH', body: { orderedIds } });

export const toggleMenuDishAvailability = (id) =>
  apiFetch(`/dishes/${id}/toggle-availability`, { method: 'PATCH' });

export const deleteMenuDish = (id) =>
  apiFetch(`/dishes/${id}`, { method: 'DELETE' });

// Reviews & Testimonials
export const fetchPublishedReviews = () =>
  apiFetch('/reviews/published?limit=50', { method: 'GET' });

export const submitPublicReview = (payload) =>
  apiFetch('/reviews', { method: 'POST', body: payload });

export const fetchAdminReviews = () =>
  apiFetch('/reviews?limit=100', { method: 'GET' });

export const toggleReviewPublish = (id) =>
  apiFetch(`/reviews/${id}/toggle-publish`, { method: 'PATCH' });

export const toggleReviewFeatured = (id) =>
  apiFetch(`/reviews/${id}/toggle-featured`, { method: 'PATCH' });

export const respondToReview = (id, responseText) =>
  apiFetch(`/reviews/${id}/response`, { method: 'POST', body: { responseText } });

export const deleteReview = (id) =>
  apiFetch(`/reviews/${id}`, { method: 'DELETE' });

// Festivals
export const fetchActiveFestivals = () =>
  apiFetch('/festivals/active', { method: 'GET' });

export const fetchAdminFestivals = () =>
  apiFetch('/festivals?limit=100', { method: 'GET' });

export const createFestival = (formData) =>
  apiFetch('/festivals', { method: 'POST', body: formData });

export const updateFestival = (id, formData) =>
  apiFetch(`/festivals/${id}`, { method: 'PUT', body: formData });

export const toggleFestivalPublish = (id) =>
  apiFetch(`/festivals/${id}/toggle-publish`, { method: 'PATCH' });

export const deleteFestival = (id) =>
  apiFetch(`/festivals/${id}`, { method: 'DELETE' });

// Discounts
export const fetchActiveDiscounts = () =>
  apiFetch('/discounts/active', { method: 'GET' });

export const fetchAdminDiscounts = () =>
  apiFetch('/discounts?limit=100', { method: 'GET' });

export const createDiscount = (payload) =>
  apiFetch('/discounts', { method: 'POST', body: payload });

export const updateDiscount = (id, payload) =>
  apiFetch(`/discounts/${id}`, { method: 'PUT', body: payload });

export const toggleDiscountPublish = (id) =>
  apiFetch(`/discounts/${id}/toggle-publish`, { method: 'PATCH' });

export const deleteDiscount = (id) =>
  apiFetch(`/discounts/${id}`, { method: 'DELETE' });

// Inquiries & Reservations
export const submitInquiry = (payload) =>
  apiFetch('/inquiries', { method: 'POST', body: payload });

export const fetchAdminInquiries = (status = 'all') =>
  apiFetch(`/inquiries?status=${encodeURIComponent(status)}`, { method: 'GET' });

export const updateInquiry = (id, payload) =>
  apiFetch(`/inquiries/${id}`, { method: 'PATCH', body: payload });

export const deleteInquiry = (id) =>
  apiFetch(`/inquiries/${id}`, { method: 'DELETE' });

// Dashboard & Account
export const fetchDashboardStats = () =>
  apiFetch('/dashboard/stats', { method: 'GET' });

export const updateAdminProfile = (payload) =>
  apiFetch('/auth/update-profile', { method: 'PUT', body: payload });

export const updateAdminPassword = (payload) =>
  apiFetch('/auth/update-password', { method: 'PUT', body: payload });

// Section Layout (Order & Visibility)
export const fetchPublicSectionLayout = () =>
  apiFetch('/section-layout/public', { method: 'GET' });

export const fetchAdminSectionLayout = () =>
  apiFetch('/section-layout', { method: 'GET' });

export const reorderSectionLayout = (orderedKeys) =>
  apiFetch('/section-layout/reorder', { method: 'PATCH', body: { orderedKeys } });

export const toggleSectionLayoutEnabled = (key) =>
  apiFetch(`/section-layout/${key}/toggle`, { method: 'PATCH' });
