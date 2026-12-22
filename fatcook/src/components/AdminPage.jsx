import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Outlet, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Image,
  Tag,
  Calendar,
  Settings,
  LogOut,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Edit,
  Eye,
  EyeOff,
  Save,
  Upload,
  X,
  Check,
  AlertTriangle,
  Star,
  Zap,
  Home,
  Menu,
  Camera,
  Palette,
  Bell,
  Users,
  CreditCard,
  Download,
  RefreshCw,
  Info,
  MapPin,
  Layers,
  MessageSquare,
  Inbox,
} from 'lucide-react';
import NoiseOverlay from './NoiseOverlay';
import { getCurrentAdmin, logoutAdmin } from '../utils/api';
import { DEFAULT_HERO_SLIDES, HERO_SLIDES_UPDATED_EVENT } from '../utils/heroSlides';
import SectionDetailsHub from './admin/SectionDetailsHub';
import ReviewsManager from './admin/ReviewsManager';
import FestivalsManager from './admin/FestivalsManager';
import DiscountsManager from './admin/DiscountsManager';
import InquiriesManager from './admin/InquiriesManager';
import DashboardOverview from './admin/DashboardOverview';
import SettingsManager from './admin/SettingsManager';

const SECTIONS = [
  { id: 'hero', name: 'Hero Section', icon: Home, description: 'Hero slider images (auto-playing banner, rotates every 5s)' },
  { id: 'brand', name: 'Brand Introduction', icon: Menu, description: 'About us section image' },
  { id: 'signature', name: 'Signature Dishes', icon: Star, description: '5 signature dish images' },
  { id: 'cuisines', name: 'Explore Cuisines', icon: LayoutDashboard, description: '5 cuisine category images' },
  { id: 'gallery', name: 'Restaurant Gallery', icon: Image, description: '12+ gallery images (masonry)' },
  { id: 'story', name: 'Our Story', icon: Users, description: 'Story timeline images' },
  { id: 'visit', name: 'Visit Us', icon: MapPin, description: 'Map/location images' },
];

const getInitialData = () => {
  const stored = localStorage.getItem('fatcook_admin_content');
  if (stored) return JSON.parse(stored);
  
  return {
    sections: {
      hero: { images: DEFAULT_HERO_SLIDES.map((slide) => slide.url) },
      brand: { images: ['https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80'] },
      signature: {
        images: [
          'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=800&q=80',
          'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?w=800&q=80',
          'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=800&q=80',
          'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=800&q=80',
          'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800&q=80',
        ]
      },
      cuisines: {
        images: [
          'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80',
          'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=800&q=80',
          'https://images.unsplash.com/photo-1551504372-1557358c14c4?w=800&q=80',
          'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800&q=80',
          'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=800&q=80',
        ]
      },
      gallery: {
        images: [
          'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80',
          'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80',
          'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=800&q=80',
          'https://images.unsplash.com/photo-1522338140262-f46f5913618a?w=800&q=80',
          'https://images.unsplash.com/photo-1551504372-1557358c14c4?w=800&q=80',
          'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=800&q=80',
          'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80',
          'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=800&q=80',
          'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800&q=80',
          'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800&q=80',
          'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=800&q=80',
          'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800&q=80',
        ]
      },
      story: { images: ['https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80'] },
      visit: { images: [] },
    },
    festivals: [],
    discounts: [],
  };
};

const saveData = (data) => {
  localStorage.setItem('fatcook_admin_content', JSON.stringify(data));
  window.dispatchEvent(new CustomEvent(HERO_SLIDES_UPDATED_EVENT));
};

export default function AdminPage() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(null);
  const [isAuthChecked, setIsAuthChecked] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [data, setData] = useState(getInitialData);
  const [expandedSection, setExpandedSection] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState(null);
  const [showFestivalForm, setShowFestivalForm] = useState(false);
  const [showDiscountForm, setShowDiscountForm] = useState(false);
  const [festivalForm, setFestivalForm] = useState({
    name: '',
    description: '',
    startDate: '',
    endDate: '',
    image: '',
    badgeColor: 'fatcook-yellow',
    published: true,
  });
  const [discountForm, setDiscountForm] = useState({
    name: '',
    description: '',
    discount: 10,
    code: '',
    type: 'percentage',
    validFrom: '',
    validUntil: '',
    applicableSections: [],
    minOrder: 0,
    published: true,
  });

  // Auth check using httpOnly cookie via /api/auth/me
  useEffect(() => {
    let cancelled = false;
    async function checkAuth() {
      try {
        const res = await getCurrentAdmin();
        const currentAdmin = res?.data?.admin || res?.admin || null;
        if (cancelled) return;
        if (currentAdmin && currentAdmin.isActive !== false) {
          setAdmin(currentAdmin);
          localStorage.setItem('fatcook_admin_user', JSON.stringify(currentAdmin));
          setIsAuthChecked(true);
        } else {
          localStorage.removeItem('fatcook_admin_user');
          localStorage.removeItem('fatcook_admin_token');
          navigate('/admin/login');
        }
      } catch (err) {
        if (!cancelled) {
          console.error('Admin session verification failed:', err);
          localStorage.removeItem('fatcook_admin_user');
          navigate('/admin/login');
        }
      }
    }
    checkAuth();
    return () => { cancelled = true; };
  }, [navigate]);

  // Fetch dashboard data from API
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await fetch('/api/dashboard/stats', {
          credentials: 'include'
        });
        if (res.ok) {
          const data = await res.json();
          setData(prev => ({
            ...prev,
            dashboard: {
              totalImages: data.data.overview.totalImages,
              activeFestivals: data.data.overview.activeFestivals,
              upcomingFestivals: data.data.overview.upcomingFestivals,
              totalDiscounts: data.data.overview.totalDiscounts,
              activeDiscounts: data.data.overview.activeDiscounts,
              totalReviews: data.data.overview.totalReviews,
              publishedReviews: data.data.overview.publishedReviews,
              featuredReviews: data.data.overview.featuredReviews,
              averageRating: data.data.overview.averageRating,
              totalDishes: data.data.overview.totalDishes,
              activeDishes: data.data.overview.activeDishes,
              vegetarianDishes: data.data.overview.vegetarianDishes,
              bestsellerDishes: data.data.overview.bestsellerDishes
            }
          }));
        }
      } catch (error) {
        console.error('Failed to fetch dashboard stats:', error);
      }
    };
    fetchDashboardData();
  }, []);

  // Fetch dish data from API when dishes tab is active
  useEffect(() => {
    const fetchDishData = async () => {
      try {
        const res = await fetch('/api/dishes?isAvailable=true', {
          headers: { Authorization: `Bearer ${localStorage.getItem('fatcook_admin_token')}` }
        });
        if (res.ok) {
          const data = await res.json();
          setData(prev => ({
            ...prev,
            dishes: {
              items: data.data || [],
              total: data.data?.length || 0,
              vegetarian: data.data?.filter(d => d.isVegetarian).length || 0,
              bestseller: data.data?.filter(d => d.tags.includes('bestseller')).length || 0
            }
          }));
        }
      } catch (error) {
        console.error('Failed to fetch dish data:', error);
      }
    };
    
    // Only fetch when dishes tab is active
    if (activeTab === 'dishes') {
      fetchDishData();
    }
  }, [activeTab]);

  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === 'fatcook_admin_content' && e.newValue) {
        setData(JSON.parse(e.newValue));
        showToast('Content updated from another tab', 'info');
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleLogout = async () => {
    await logoutAdmin().catch(() => {});
    localStorage.removeItem('fatcook_admin_user');
    localStorage.removeItem('fatcook_admin_token');
    navigate('/admin/login');
  };

  const handleImageUpload = async (sectionId, files) => {
    setUploading(true);
    const readAsDataUrl = (file) =>
      new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

    try {
      const newImages = await Promise.all(Array.from(files).map(readAsDataUrl));
      setData((prev) => {
        const newData = {
          ...prev,
          sections: {
            ...prev.sections,
            [sectionId]: {
              ...prev.sections[sectionId],
              images: [...(prev.sections[sectionId]?.images || []), ...newImages],
            },
          },
        };
        saveData(newData);
        return newData;
      });
      showToast(`${newImages.length} image(s) added to ${SECTIONS.find(s => s.id === sectionId)?.name}`);
    } catch {
      showToast('Failed to read selected image file(s)', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleAddImageUrl = (sectionId, url) => {
    const trimmed = url.trim();
    if (!trimmed) return;
    try {
      new URL(trimmed);
    } catch {
      showToast('Please enter a valid image URL (https://...)', 'error');
      return;
    }
    setData((prev) => {
      const newData = {
        ...prev,
        sections: {
          ...prev.sections,
          [sectionId]: {
            ...prev.sections[sectionId],
            images: [...(prev.sections[sectionId]?.images || []), trimmed],
          },
        },
      };
      saveData(newData);
      return newData;
    });
    showToast(`Image URL added to ${SECTIONS.find(s => s.id === sectionId)?.name}`);
  };

  const moveImage = (sectionId, fromIndex, direction) => {
    setData((prev) => {
      const list = [...(prev.sections[sectionId]?.images || [])];
      const toIndex = fromIndex + direction;
      if (toIndex < 0 || toIndex >= list.length) return prev;
      [list[fromIndex], list[toIndex]] = [list[toIndex], list[fromIndex]];
      const newData = {
        ...prev,
        sections: {
          ...prev.sections,
          [sectionId]: { ...prev.sections[sectionId], images: list },
        },
      };
      saveData(newData);
      return newData;
    });
  };

  const removeImage = (sectionId, imageIndex) => {
    setData(prev => {
      const newImages = [...prev.sections[sectionId].images];
      newImages.splice(imageIndex, 1);
      const newData = {
        ...prev,
        sections: {
          ...prev.sections,
          [sectionId]: { ...prev.sections[sectionId], images: newImages }
        }
      };
      saveData(newData);
      return newData;
    });
    showToast('Image removed', 'info');
  };

  const handleFestivalSubmit = (e) => {
    e.preventDefault();
    const newFestival = { ...festivalForm, id: Date.now(), createdAt: new Date().toISOString() };
    setData(prev => {
      const newData = { ...prev, festivals: [...prev.festivals, newFestival] };
      saveData(newData);
      return newData;
    });
    setFestivalForm({ name: '', description: '', startDate: '', endDate: '', image: '', badgeColor: 'fatcook-yellow', published: true });
    setShowFestivalForm(false);
    showToast('Festival offer added successfully!');
  };

  const handleDiscountSubmit = (e) => {
    e.preventDefault();
    const newDiscount = { ...discountForm, id: Date.now(), createdAt: new Date().toISOString() };
    setData(prev => {
      const newData = { ...prev, discounts: [...prev.discounts, newDiscount] };
      saveData(newData);
      return newData;
    });
    setDiscountForm({ name: '', description: '', discount: 10, code: '', type: 'percentage', validFrom: '', validUntil: '', applicableSections: [], minOrder: 0, published: true });
    setShowDiscountForm(false);
    showToast('Special discount added successfully!');
  };

  const removeFestival = (id) => {
    setData(prev => {
      const newData = { ...prev, festivals: prev.festivals.filter(f => f.id !== id) };
      saveData(newData);
      return newData;
    });
    showToast('Festival offer removed', 'info');
  };

  const removeDiscount = (id) => {
    setData(prev => {
      const newData = { ...prev, discounts: prev.discounts.filter(d => d.id !== id) };
      saveData(newData);
      return newData;
    });
    showToast('Discount removed', 'info');
  };

  const togglePublish = (type, id) => {
    setData(prev => {
      const arr = prev[type].map(item => item.id === id ? { ...item, published: !item.published } : item);
      const newData = { ...prev, [type]: arr };
      saveData(newData);
      return newData;
    });
  };

  const exportConfig = () => {
    const config = {
      sections: data.sections,
      festivals: data.festivals.filter(f => f.published),
      discounts: data.discounts.filter(d => d.published),
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fatcook-content-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    showToast('Configuration exported!');
  };

  const Tabs = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'section-details', name: 'Section Details', icon: Layers },
    { id: 'inquiries', name: 'Inquiries', icon: Inbox },
    { id: 'festivals', name: 'Festival Offers', icon: Calendar },
    { id: 'discounts', name: 'Special Discounts', icon: Tag },
    { id: 'reviews', name: 'Reviews', icon: MessageSquare },
    { id: 'settings', name: 'Settings', icon: Settings },
  ];

  const user = admin || JSON.parse(localStorage.getItem('fatcook_admin_user') || '{}');

  if (!isAuthChecked) {
    return (
      <div className="min-h-screen bg-midnight-black flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-fatcook-yellow border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-midnight-black flex flex-col md:flex-row relative overflow-x-clip">
      <NoiseOverlay />

      {/* Mobile Top Bar (<768px) */}
      <div className="md:hidden sticky top-0 z-30 bg-card border-b border-white/10 px-4 h-16 flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(true)}
          className="p-2 -ml-2 rounded-lg text-logo-white hover:bg-white/5"
          aria-label="Open admin menu"
        >
          <Menu className="w-6 h-6" />
        </button>
        <Link to="/admin" className="font-poppins text-heading-md text-logo-white tracking-tight">
          <span className="font-bold">FAT</span><span className="font-normal">C</span><span className="font-bold text-fatcook-yellow">O</span><span className="font-bold text-fatcook-magenta">O</span><span className="font-normal">K</span>
        </Link>
        <a href="/" target="_blank" rel="noopener noreferrer" className="p-2 -mr-2 text-fatcook-yellow" aria-label="View Website">
          <Eye className="w-5 h-5" />
        </a>
      </div>

      {/* Mobile Drawer Backdrop */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileSidebarOpen(false)}
            className="md:hidden fixed inset-0 z-40 bg-black/75 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Sidebar (Slide-out drawer on mobile, collapsible on md+) */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? '280px' : '80px' }}
        transition={{ duration: 0.25, ease: 'easeInOut' }}
        className={`bg-card border-r border-white/10 flex flex-col overflow-hidden shrink-0 fixed inset-y-0 left-0 z-50 w-72 transition-transform duration-200 md:static md:translate-x-0 md:z-10 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between h-20 px-4 border-b border-white/10">
          <Link to="/admin" className="flex items-center gap-3">
            <span className="font-poppins text-heading-lg text-logo-white tracking-tight">
              <span className="font-bold">FAT</span><span className="font-normal">C</span><span className="font-bold text-fatcook-yellow">O</span><span className="font-bold text-fatcook-magenta">O</span><span className="font-normal">K</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            className="md:hidden p-2 rounded-lg bg-white/5 text-logo-white/70 hover:text-logo-white"
            aria-label="Close admin menu"
          >
            <X className="w-5 h-5" />
          </button>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden md:inline-flex p-2 rounded-lg bg-white/5 text-logo-white/60 hover:bg-white/10 hover:text-logo-white transition-all"
            aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            {sidebarOpen ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
          </button>
        </div>

        <nav className="flex-1 py-4 px-3 overflow-y-auto" aria-label="Admin navigation">
          <ul className="space-y-1" role="list">
            {Tabs.map((tab) => (
              <li key={tab.id}>
                <button
                  onClick={() => {
                    setActiveTab(tab.id);
                    setMobileSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all ${
                    activeTab === tab.id
                      ? 'bg-fatcook-yellow/10 text-fatcook-yellow border border-fatcook-yellow/30'
                      : 'text-logo-white/70 hover:bg-white/5 hover:text-logo-white'
                  }`}
                >
                  <tab.icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                  {sidebarOpen && <span className="font-medium text-body-sm">{tab.name}</span>}
                </button>
              </li>
            ))}
          </ul>

          {sidebarOpen && (
            <div className="mt-8 pt-6 border-t border-white/10 space-y-3">
              <p className="px-3 text-caption text-logo-white/40 uppercase tracking-wider">Quick Stats</p>
              <div className="px-3 grid grid-cols-2 gap-2">
                <StatCard icon={Image} value={Object.values(data.sections).reduce((a, s) => a + (s.images?.length || 0), 0)} label="Total Images" />
                <StatCard icon={Calendar} value={data.festivals.filter(f => f.published).length} label="Active Festivals" />
                <StatCard icon={Tag} value={data.discounts.filter(d => d.published).length} label="Active Discounts" />
                <StatCard icon={Bell} value={data.festivals.length + data.discounts.length} label="Total Offers" />
              </div>
            </div>
          )}
        </nav>

        <div className="p-3 border-t border-white/10">
          {sidebarOpen && (
            <div className="flex items-center gap-3 mb-3 p-2 bg-white/5 rounded-lg">
              <div className="w-8 h-8 rounded-full bg-fatcook-yellow/20 flex items-center justify-center">
                <Users className="w-4 h-4 text-fatcook-yellow" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-body-sm font-medium text-logo-white truncate">{user.name || 'Admin'}</p>
                <p className="text-caption text-logo-white/50 truncate">{user.email || 'admin@fatcook.in'}</p>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 text-logo-white/70 hover:text-fatcook-magenta hover:bg-white/5 transition-all rounded-lg"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && <span className="font-medium text-body-sm">Logout</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 overflow-y-auto relative z-10">
        <div className="p-4 sm:p-6 lg:p-8">
          <motion.header
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 pb-6 border-b border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
          >
            <div>
              <h1 className="text-display-md font-bold text-logo-white">
                {Tabs.find(t => t.id === activeTab)?.name}
              </h1>
              <p className="text-body-md text-logo-white/50 mt-1">
                {Tabs.find(t => t.id === activeTab)?.name === 'Dashboard' && 'Overview of your restaurant content'}
                {Tabs.find(t => t.id === activeTab)?.name === 'Section Details' && 'Manage content, images, and items for every website section'}
                {Tabs.find(t => t.id === activeTab)?.name === 'Inquiries' && 'Manage table reservations, private dining, and catering inquiries'}
                {Tabs.find(t => t.id === activeTab)?.name === 'Festival Offers' && 'Create festival special offers and announcements'}
                {Tabs.find(t => t.id === activeTab)?.name === 'Special Discounts' && 'Manage ongoing discounts and promotions'}
                {Tabs.find(t => t.id === activeTab)?.name === 'Reviews' && 'Moderate, feature, and reply to customer reviews'}
                {Tabs.find(t => t.id === activeTab)?.name === 'Settings' && 'Configure admin panel settings'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={exportConfig}
                className="btn-secondary flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export Config
              </button>
              <a href="/" target="_blank" rel="noopener noreferrer" className="btn-accent flex items-center gap-2">
                <Eye className="w-4 h-4" />
                View Website
              </a>
            </div>
          </motion.header>

          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                className="fixed top-6 right-6 z-50 max-w-sm"
              >
                <div className={`bg-card border p-4 rounded-none flex items-center gap-3 shadow-lg ${
                  toast.type === 'success' ? 'border-fatcook-yellow/30' : 
                  toast.type === 'info' ? 'border-fatcook-magenta/30' : 'border-red-500/30'
                }`}>
                  <div className={`w-2 h-2 rounded-full ${
                    toast.type === 'success' ? 'bg-fatcook-yellow' : 
                    toast.type === 'info' ? 'bg-fatcook-magenta' : 'bg-red-500'
                  }`} />
                  <p className="text-body-sm text-logo-white flex-1">{toast.message}</p>
                  <button onClick={() => setToast(null)} className="text-logo-white/50 hover:text-logo-white">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && <DashboardOverview onNavigateTab={setActiveTab} />}
            {activeTab === 'section-details' && <SectionDetailsHub onToast={showToast} />}
            {activeTab === 'inquiries' && <InquiriesManager onToast={showToast} />}
            {activeTab === 'festivals' && <FestivalsManager onToast={showToast} />}
            {activeTab === 'discounts' && <DiscountsManager onToast={showToast} />}
            {activeTab === 'reviews' && <ReviewsManager onToast={showToast} />}
            {activeTab === 'settings' && <SettingsManager admin={admin} onToast={showToast} />}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

// Sub-components
function StatCard({ icon: Icon, value, label }) {
  return (
    <div className="bg-white/5 border border-white/10 p-3 rounded-lg">
      <Icon className="w-5 h-5 text-fatcook-yellow mx-auto mb-1" />
      <p className="text-display-md font-bold text-logo-white text-center">{value}</p>
      <p className="text-caption text-logo-white/50 text-center uppercase tracking-wider">{label}</p>
    </div>
  );
}

function DashboardContent({ data }) {
  const totalImages = Object.values(data.sections).reduce((a, s) => a + (s.images?.length || 0), 0);
  const activeFestivals = data.festivals.filter(f => f.published).length;
  const activeDiscounts = data.discounts.filter(d => d.published).length;
  const upcomingFestivals = data.festivals.filter(f => new Date(f.endDate) > new Date() && f.published).length;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCardLarge icon={Image} value={totalImages} label="Total Images" color="fatcook-yellow" trend="+12 this month" />
        <StatCardLarge icon={Calendar} value={activeFestivals} label="Active Festivals" color="fatcook-magenta" trend={`${upcomingFestivals} upcoming`} />
        <StatCardLarge icon={Tag} value={activeDiscounts} label="Active Discounts" color="warm-amber" trend="Running" />
        <StatCardLarge icon={LayoutDashboard} value={SECTIONS.length} label="Sections Managed" color="deep-olive" trend="All configured" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <SectionCard title="Recent Festival Offers" icon={Calendar}>
          {data.festivals.slice(-3).reverse().length === 0 ? (
            <p className="text-logo-white/50 text-center py-8">No festival offers yet</p>
          ) : (
            <ul className="space-y-3">
              {data.festivals.slice(-3).reverse().map(f => (
                <li key={f.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10">
                  <div>
                    <p className="font-medium text-logo-white">{f.name}</p>
                    <p className="text-caption text-logo-white/50">{f.startDate} – {f.endDate}</p>
                  </div>
                  <span className={`px-2 py-1 text-caption rounded-full ${f.published ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                    {f.published ? 'Live' : 'Draft'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard title="Active Discounts" icon={Tag}>
          {data.discounts.filter(d => d.published).length === 0 ? (
            <p className="text-logo-white/50 text-center py-8">No active discounts</p>
          ) : (
            <ul className="space-y-3">
              {data.discounts.filter(d => d.published).slice(0, 3).map(d => (
                <li key={d.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10">
                  <div>
                    <p className="font-medium text-logo-white">{d.name}</p>
                    <p className="text-caption text-logo-white/50">{d.discount}% off • {d.code}</p>
                  </div>
                  <span className="px-2 py-1 text-caption bg-green-500/20 text-green-400 rounded-full">Live</span>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>

      <SectionCard title="Section Images Overview" icon={Image}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SECTIONS.map(section => {
            const count = data.sections[section.id]?.images?.length || 0;
            return (
              <div key={section.id} className="p-4 bg-white/5 border border-white/10 rounded-lg hover:border-fatcook-yellow/30 transition-colors">
                <div className="flex items-center gap-3 mb-3">
                  <section.icon className="w-6 h-6 text-fatcook-yellow" />
                  <h4 className="font-medium text-logo-white">{section.name}</h4>
                </div>
                <p className="text-caption text-logo-white/50 mb-3">{section.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-display-md font-bold text-logo-white">{count}</span>
                  <span className="text-caption text-logo-white/50">images</span>
                </div>
              </div>
            );
          })}
        </div>
      </SectionCard>

    </div>
  );
}

function StatCardLarge({ icon: Icon, value, label, color, trend }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-white/10 p-6 rounded-lg hover:border-fatcook-yellow/30 transition-colors"
    >
      <div className="flex items-center justify-between mb-4">
        <Icon className={`w-7 h-7 text-${color}`} />
        <span className="text-caption text-logo-white/50">{trend}</span>
      </div>
      <p className="text-display-lg font-bold text-logo-white">{value}</p>
      <p className="text-body-sm text-logo-white/50 mt-1">{label}</p>
    </motion.div>
  );
}

function SectionCard({ title, icon: Icon, children, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-card border border-white/10 rounded-lg overflow-hidden ${className}`}
    >
      <div className="px-6 py-4 border-b border-white/10 flex items-center gap-3">
        <Icon className="w-5 h-5 text-fatcook-yellow" />
        <h3 className="text-heading-md font-semibold text-logo-white">{title}</h3>
      </div>
      <div className="p-6">{children}</div>
    </motion.div>
  );
}

function ImagesContent({ data, onUpload, onAddUrl, onMove, onRemove, uploading, expandedSection, setExpandedSection }) {
  const [urlInputs, setUrlInputs] = useState({});

  const submitUrl = (sectionId, e) => {
    e.preventDefault();
    const value = urlInputs[sectionId] || '';
    if (!value.trim()) return;
    onAddUrl(sectionId, value);
    setUrlInputs((prev) => ({ ...prev, [sectionId]: '' }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-heading-lg font-bold text-logo-white">Section Images</h2>
        <p className="text-body-md text-logo-white/50">Upload and manage images for each website section</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {SECTIONS.map((section, index) => {
          const images = data.sections[section.id]?.images || [];
          const isExpanded = expandedSection === section.id;
          
          return (
            <motion.div
              key={section.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-card border border-white/10 rounded-lg overflow-hidden"
            >
              <div className="p-4 border-b border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <section.icon className="w-6 h-6 text-fatcook-yellow" />
                  <div>
                    <h3 className="font-medium text-logo-white">{section.name}</h3>
                    <p className="text-caption text-logo-white/50">{section.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 text-caption font-medium rounded-full ${images.length > 0 ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                    {images.length} images
                  </span>
                  <button
                    onClick={() => setExpandedSection(isExpanded ? null : section.id)}
                    className="p-2 rounded-lg bg-white/5 text-logo-white/60 hover:bg-white/10 hover:text-logo-white transition-all"
                  >
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="p-4"
                  >
                    <ImageUploadZone 
                      sectionId={section.id} 
                      onUpload={onUpload} 
                      uploading={uploading}
                      maxFiles={section.id === 'gallery' ? 20 : section.id === 'hero' ? 10 : section.id === 'signature' || section.id === 'cuisines' ? 5 : 1}
                    />

                    {/* Direct Image URL input (great for high-res Unsplash / CDN links) */}
                    <form onSubmit={(e) => submitUrl(section.id, e)} className="mt-3 flex flex-col sm:flex-row gap-2">
                      <input
                        type="url"
                        value={urlInputs[section.id] || ''}
                        onChange={(e) => setUrlInputs((prev) => ({ ...prev, [section.id]: e.target.value }))}
                        placeholder="Paste image URL (https://...)"
                        className="input-field flex-1 !py-2 !text-body-sm"
                        aria-label={`Add image URL for ${section.name}`}
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 bg-fatcook-yellow text-midnight-black text-body-sm font-semibold hover:bg-logo-white transition-colors whitespace-nowrap"
                      >
                        Add URL
                      </button>
                    </form>

                    {section.id === 'hero' && images.length > 0 && (
                      <p className="mt-3 text-caption text-fatcook-yellow/90">
                        {images.length === 1
                          ? '1 slide configured — add more images to enable the auto-playing hero slider.'
                          : `${images.length} slides configured — rotates every 5s in the exact order below.`}
                      </p>
                    )}

                    {images.length > 0 && (
                      <div className="mt-4">
                        <h4 className="text-body-sm font-medium text-logo-white/70 mb-3">
                          {section.id === 'hero' ? 'Slider Order' : 'Current Images'}
                        </h4>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                          {images.map((img, imgIndex) => (
                            <div key={`${section.id}-${imgIndex}`} className="relative aspect-[4/3] rounded-lg overflow-hidden border border-white/10 group">
                              <img src={img} alt={`${section.name} ${imgIndex + 1}`} className="w-full h-full object-cover" />
                              <div className="absolute inset-0 bg-black/55 flex items-center justify-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                {images.length > 1 && (
                                  <button
                                    type="button"
                                    disabled={imgIndex === 0}
                                    onClick={() => onMove(section.id, imgIndex, -1)}
                                    className="p-1.5 bg-white/15 text-logo-white rounded-md hover:bg-fatcook-yellow hover:text-midnight-black disabled:opacity-30 transition-colors"
                                    aria-label="Move slide left"
                                  >
                                    <ChevronLeft className="w-4 h-4" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => onRemove(section.id, imgIndex)}
                                  className="p-1.5 bg-fatcook-magenta text-logo-white rounded-md hover:bg-fatcook-magenta/80 transition-colors"
                                  aria-label="Delete image"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                                {images.length > 1 && (
                                  <button
                                    type="button"
                                    disabled={imgIndex === images.length - 1}
                                    onClick={() => onMove(section.id, imgIndex, 1)}
                                    className="p-1.5 bg-white/15 text-logo-white rounded-md hover:bg-fatcook-yellow hover:text-midnight-black disabled:opacity-30 transition-colors"
                                    aria-label="Move slide right"
                                  >
                                    <ChevronRight className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                              <div className="absolute bottom-2 left-2 right-2 bg-black/70 text-caption text-logo-white/80 px-2 py-1 text-center">
                                {section.id === 'hero' ? `Slide ${imgIndex + 1}` : `Image ${imgIndex + 1}`}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function ImageUploadZone({ sectionId, onUpload, uploading, maxFiles }) {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files.length > 0) {
      onUpload(sectionId, e.dataTransfer.files);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleClick = () => inputRef.current?.click();

  const handleChange = (e) => {
    if (e.target.files.length > 0) {
      onUpload(sectionId, e.target.files);
    }
  };

  return (
    <div className="relative">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleChange}
        className="hidden"
        id={`upload-${sectionId}`}
      />
      <div
        onClick={handleClick}
        onDrop={handleDrop}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-all cursor-pointer ${
          dragActive 
            ? 'border-fatcook-yellow bg-fatcook-yellow/10' 
            : 'border-white/10 hover:border-fatcook-yellow/30 hover:bg-white/5'
        }`}
      >
        <Upload className="w-10 h-10 mx-auto mb-3 text-logo-white/50" />
        <p className="text-body-md font-medium text-logo-white mb-1">
          {dragActive ? 'Drop images here...' : 'Click or drag to upload'}
        </p>
        <p className="text-caption text-logo-white/50">
          Max {maxFiles} files • JPG, PNG, WebP • Recommended: 1200px+ width
        </p>
        {uploading && (
          <motion.div className="mt-3 flex items-center justify-center gap-2 text-fatcook-yellow">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Uploading...
          </motion.div>
        )}
      </div>
    </div>
  );
}

function FestivalsContent({ festivals, onAdd, onRemove, onToggle, showForm, setShowForm, formData, setFormData }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd(formData);
    setFormData({ name: '', description: '', startDate: '', endDate: '', image: '', badgeColor: 'fatcook-yellow', published: true });
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-heading-lg font-bold text-logo-white">Festival Offers</h2>
        <motion.button
          onClick={() => setShowForm(!showForm)}
          className="btn-primary flex items-center gap-2"
          whileHover={{ scale: 1.02 }}
        >
          <Plus className="w-4 h-4" />
          Add Festival Offer
        </motion.button>
      </div>

      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-white/10 p-6 rounded-lg"
        >
          <h3 className="text-heading-md font-semibold text-logo-white mb-4">Create Festival Offer</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <FormField label="Festival Name" required>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="input-field"
                  placeholder="e.g., Diwali Special Menu"
                  required
                />
              </FormField>
              <FormField label="Badge Color" required>
                <select
                  value={formData.badgeColor}
                  onChange={e => setFormData({ ...formData, badgeColor: e.target.value })}
                  className="input-field"
                >
                  <option value="fatcook-yellow">Yellow</option>
                  <option value="fatcook-magenta">Magenta</option>
                  <option value="warm-amber">Amber</option>
                  <option value="deep-olive">Olive</option>
                </select>
              </FormField>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <FormField label="Start Date" required>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                  className="input-field"
                  required
                />
              </FormField>
              <FormField label="End Date" required>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={e => setFormData({ ...formData, endDate: e.target.value })}
                  className="input-field"
                  required
                />
              </FormField>
            </div>
            <FormField label="Description">
              <textarea
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                className="input-field"
                rows={3}
                placeholder="Special menu details, offers, etc."
              />
            </FormField>
            <FormField label="Image URL (optional)">
              <input
                type="url"
                value={formData.image}
                onChange={e => setFormData({ ...formData, image: e.target.value })}
                className="input-field"
                placeholder="https://example.com/festival-image.jpg"
              />
            </FormField>
            <div className="flex items-center gap-4 pt-4 border-t border-white/10">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.published}
                  onChange={e => setFormData({ ...formData, published: e.target.checked })}
                  className="w-4 h-4 accent-fatcook-yellow"
                />
                <span className="text-body-sm text-logo-white">Publish immediately</span>
              </label>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn-secondary ml-auto"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary ml-auto">
                <Save className="w-4 h-4 mr-2" />
                Save Festival
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {festivals.length === 0 ? (
        <div className="bg-card border border-white/10 p-12 rounded-lg text-center">
          <Calendar className="w-16 h-16 mx-auto text-logo-white/20 mb-4" />
          <h3 className="text-heading-md font-semibold text-logo-white mb-2">No Festival Offers Yet</h3>
          <p className="text-logo-white/50 mb-6">Create your first festival offer to showcase special menus</p>
          <motion.button
            onClick={() => setShowForm(true)}
            className="btn-primary"
            whileHover={{ scale: 1.02 }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Create First Offer
          </motion.button>
        </div>
      ) : (
        <div className="grid gap-4">
          {festivals.map((festival, index) => (
            <FestivalCard
              key={festival.id}
              festival={festival}
              index={index}
              onRemove={() => onRemove(festival.id)}
              onToggle={() => onToggle('festivals', festival.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function FestivalCard({ festival, index, onRemove, onToggle }) {
  const isActive = new Date(festival.endDate) >= new Date();
  const isUpcoming = new Date(festival.startDate) > new Date();
  
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-card border border-white/10 rounded-lg overflow-hidden hover:border-fatcook-yellow/30 transition-colors"
    >
      <div className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
          <div className="flex items-start gap-4">
            {festival.image && (
              <img src={festival.image} alt={festival.name} className="w-20 h-20 rounded-lg object-cover" />
            )}
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-heading-md font-semibold text-logo-white">{festival.name}</h3>
                <span className={`px-2 py-1 text-caption font-medium rounded-full text-midnight-black bg-${festival.badgeColor}`}>
                  {festival.badgeColor.replace('-', ' ')}
                </span>
                <span className={`px-2 py-1 text-caption font-medium rounded-full ${
                  festival.published ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                }`}>
                  {festival.published ? 'Published' : 'Draft'}
                </span>
                <span className={`px-2 py-1 text-caption font-medium rounded-full ${
                  isUpcoming ? 'bg-blue-500/20 text-blue-400' : isActive ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'
                }`}>
                  {isUpcoming ? 'Upcoming' : isActive ? 'Active' : 'Ended'}
                </span>
              </div>
              <p className="text-body-sm text-logo-white/60">{festival.description}</p>
              <p className="text-caption text-logo-white/40 mt-1">
                {new Date(festival.startDate).toLocaleDateString()} – {new Date(festival.endDate).toLocaleDateString()}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:ml-auto">
            <button
              onClick={onToggle}
              className="p-2 rounded-lg bg-white/5 text-logo-white/60 hover:bg-white/10 hover:text-logo-white transition-all"
              title={festival.published ? 'Unpublish' : 'Publish'}
            >
              {festival.published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
            <button
              onClick={onRemove}
              className="p-2 rounded-lg bg-white/5 text-logo-white/60 hover:bg-fatcook-magenta/10 hover:text-fatcook-magenta transition-all"
              title="Delete"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function DiscountsContent({ discounts, onAdd, onRemove, onToggle, showForm, setShowForm, formData, setFormData }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd(formData);
    setFormData({ name: '', description: '', discount: 10, code: '', type: 'percentage', validFrom: '', validUntil: '', applicableSections: [], minOrder: 0, published: true });
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-heading-lg font-bold text-logo-white">Special Discounts</h2>
        <motion.button
          onClick={() => setShowForm(!showForm)}
          className="btn-primary flex items-center gap-2"
          whileHover={{ scale: 1.02 }}
        >
          <Plus className="w-4 h-4" />
          Add Discount
        </motion.button>
      </div>

      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-white/10 p-6 rounded-lg"
        >
          <h3 className="text-heading-md font-semibold text-logo-white mb-4">Create Discount Offer</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <FormField label="Discount Name" required>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="input-field"
                  placeholder="e.g., Weekend Special 20% Off"
                  required
                />
              </FormField>
              <FormField label="Discount Code" required>
                <input
                  type="text"
                  value={formData.code}
                  onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  className="input-field"
                  placeholder="e.g., WEEKEND20"
                  required
                />
              </FormField>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <FormField label="Discount %" required>
                <input
                  type="number"
                  value={formData.discount}
                  onChange={e => setFormData({ ...formData, discount: parseInt(e.target.value) || 0 })}
                  className="input-field"
                  min="1"
                  max="100"
                  required
                />
              </FormField>
              <FormField label="Min Order (₹)">
                <input
                  type="number"
                  value={formData.minOrder}
                  onChange={e => setFormData({ ...formData, minOrder: parseInt(e.target.value) || 0 })}
                  className="input-field"
                  min="0"
                />
              </FormField>
              <FormField label="Type">
                <select
                  value={formData.type}
                  onChange={e => setFormData({ ...formData, type: e.target.value })}
                  className="input-field"
                >
                  <option value="percentage">Percentage</option>
                  <option value="flat">Flat Amount</option>
                </select>
              </FormField>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <FormField label="Valid From" required>
                <input
                  type="date"
                  value={formData.validFrom}
                  onChange={e => setFormData({ ...formData, validFrom: e.target.value })}
                  className="input-field"
                  required
                />
              </FormField>
              <FormField label="Valid Until" required>
                <input
                  type="date"
                  value={formData.validUntil}
                  onChange={e => setFormData({ ...formData, validUntil: e.target.value })}
                  className="input-field"
                  required
                />
              </FormField>
            </div>
            <FormField label="Description">
              <textarea
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                className="input-field"
                rows={3}
                placeholder="Terms and conditions, applicable items, etc."
              />
            </FormField>
            <FormField label="Applicable Sections">
              <div className="flex flex-wrap gap-2">
                {SECTIONS.map(s => (
                  <label key={s.id} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.applicableSections.includes(s.id)}
                      onChange={e => setFormData({
                        ...formData,
                        applicableSections: e.target.checked
                          ? [...formData.applicableSections, s.id]
                          : formData.applicableSections.filter(id => id !== s.id)
                      })}
                      className="w-4 h-4 accent-fatcook-yellow"
                    />
                    <span className="text-body-sm text-logo-white/80">{s.name}</span>
                  </label>
                ))}
              </div>
            </FormField>
            <div className="flex items-center gap-4 pt-4 border-t border-white/10">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.published}
                  onChange={e => setFormData({ ...formData, published: e.target.checked })}
                  className="w-4 h-4 accent-fatcook-yellow"
                />
                <span className="text-body-sm text-logo-white">Publish immediately</span>
              </label>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn-secondary ml-auto"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary ml-auto">
                <Save className="w-4 h-4 mr-2" />
                Save Discount
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {discounts.length === 0 ? (
        <div className="bg-card border border-white/10 p-12 rounded-lg text-center">
          <Tag className="w-16 h-16 mx-auto text-logo-white/20 mb-4" />
          <h3 className="text-heading-md font-semibold text-logo-white mb-2">No Discounts Yet</h3>
          <p className="text-logo-white/50 mb-6">Create your first discount offer to attract more customers</p>
          <motion.button
            onClick={() => setShowForm(true)}
            className="btn-primary"
            whileHover={{ scale: 1.02 }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Create First Discount
          </motion.button>
        </div>
      ) : (
        <div className="grid gap-4">
          {discounts.map((discount, index) => (
            <DiscountCard
              key={discount.id}
              discount={discount}
              index={index}
              onRemove={() => onRemove(discount.id)}
              onToggle={() => onToggle('discounts', discount.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function DiscountCard({ discount, index, onRemove, onToggle }) {
  const isValid = new Date(discount.validUntil) >= new Date() && new Date(discount.validFrom) <= new Date();
  
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-card border border-white/10 rounded-lg overflow-hidden hover:border-fatcook-yellow/30 transition-colors"
    >
      <div className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-lg bg-fatcook-yellow/10 flex items-center justify-center">
              <span className="text-display-md font-bold text-fatcook-yellow">{discount.discount}%</span>
            </div>
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-heading-md font-semibold text-logo-white">{discount.name}</h3>
                <span className="px-3 py-1 bg-fatcook-yellow text-midnight-black text-caption font-medium">{discount.code}</span>
                <span className={`px-2 py-1 text-caption font-medium rounded-full ${
                  discount.published ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                }`}>
                  {discount.published ? 'Published' : 'Draft'}
                </span>
                <span className={`px-2 py-1 text-caption font-medium rounded-full ${
                  isValid && discount.published ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'
                }`}>
                  {isValid && discount.published ? 'Valid' : 'Expired/Scheduled'}
                </span>
              </div>
              <p className="text-body-sm text-logo-white/60">{discount.description}</p>
              <p className="text-caption text-logo-white/40 mt-1">
                Valid: {new Date(discount.validFrom).toLocaleDateString()} – {new Date(discount.validUntil).toLocaleDateString()}
                {discount.minOrder > 0 && ` • Min order: ₹${discount.minOrder}`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:ml-auto">
            <button
              onClick={onToggle}
              className="p-2 rounded-lg bg-white/5 text-logo-white/60 hover:bg-white/10 hover:text-logo-white transition-all"
              title={discount.published ? 'Unpublish' : 'Publish'}
            >
              {discount.published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
            <button
              onClick={onRemove}
              className="p-2 rounded-lg bg-white/5 text-logo-white/60 hover:bg-fatcook-magenta/10 hover:text-fatcook-magenta transition-all"
              title="Delete"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function SettingsContent() {
  return (
    <div className="space-y-6 max-w-2xl">
      <SectionCard title="Admin Settings" icon={Settings}>
        <div className="space-y-6">
          <div>
            <h4 className="text-heading-sm font-medium text-logo-white mb-4">Website Configuration</h4>
            <div className="space-y-4">
              <SettingItem label="Restaurant Name" value="FATCOOK" />
              <SettingItem label="Tagline" value="A World of Flavours, Made to Be Shared" />
              <SettingItem label="Phone Numbers" value="7276007766, 9158287274" />
              <SettingItem label="Email" value="hello@fatcook.in" />
              <SettingItem label="Address" value="17/2/1, Baner–Balewadi Road, Baner, Pune 411045" />
            </div>
          </div>
          <div className="border-t border-white/10 pt-6">
            <h4 className="text-heading-sm font-medium text-logo-white mb-4">Brand Colors</h4>
            <div className="flex flex-wrap gap-4">
              <ColorSwatch name="Midnight Black" color="#111111" />
              <ColorSwatch name="Logo White" color="#F7F7F4" />
              <ColorSwatch name="Fatcook Yellow" color="#F5D000" />
              <ColorSwatch name="Fatcook Magenta" color="#E50052" />
              <ColorSwatch name="Editorial Ivory" color="#F4EFE6" />
              <ColorSwatch name="Warm Amber" color="#B8753D" />
              <ColorSwatch name="Deep Olive" color="#344033" />
              <ColorSwatch name="Soft Sand" color="#D8D0C3" />
            </div>
          </div>
          <div className="border-t border-white/10 pt-6">
            <h4 className="text-heading-sm font-medium text-logo-white mb-4">Actions</h4>
            <div className="flex flex-wrap gap-3">
              <button className="btn-secondary flex items-center gap-2">
                <RefreshCw className="w-4 h-4" />
                Reset to Defaults
              </button>
              <button className="btn-primary flex items-center gap-2">
                <Download className="w-4 h-4" />
                Export All Data
              </button>
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="About This Admin Panel" icon={Info} className="mt-6">
        <div className="space-y-3 text-logo-white/70">
          <p>This admin panel allows you to manage all dynamic content for the FATCOOK website:</p>
          <ul className="list-disc list-inside space-y-2">
            <li><strong>Section Images:</strong> Upload/replace images for each website section</li>
            <li><strong>Festival Offers:</strong> Create time-limited festival specials with badges</li>
            <li><strong>Special Discounts:</strong> Manage promo codes and percentage/flat discounts</li>
            <li><strong>Real-time Sync:</strong> Changes reflect immediately on the live website</li>
          </ul>
          <p className="text-caption text-logo-white/50 mt-4">
            Data is stored in localStorage for this demo. In production, connect to a backend API.
          </p>
        </div>
      </SectionCard>
    </div>
  );
}

function SettingItem({ label, value }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-white/5">
      <span className="text-body-sm text-logo-white/60">{label}</span>
      <span className="text-body-sm font-medium text-logo-white">{value}</span>
    </div>
  );
}

function ColorSwatch({ name, color }) {
  return (
    <div className="flex flex-col items-center gap-1" title={color}>
      <div className="w-10 h-10 rounded-lg border border-white/10" style={{ backgroundColor: color }} />
      <span className="text-caption text-logo-white/60 text-center">{name}</span>
      <span className="text-[0.6rem] text-logo-white/40">{color}</span>
    </div>
  );
}

function FormField({ label, required, children }) {
  return (
    <div>
      <label className="block text-body-sm font-medium text-logo-white/80 mb-2 flex items-center gap-1">
        {label}
        {required && <span className="text-fatcook-magenta">*</span>}
      </label>
      {children}
    </div>
  );
}