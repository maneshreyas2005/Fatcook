import { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navigation from './components/Navigation';
import Hero from './components/Hero';
import OffersBanner from './components/OffersBanner';
import BrandIntroduction from './components/BrandIntroduction';
import SignatureDishes from './components/SignatureDishes';
import ExploreCuisines from './components/ExploreCuisines';
import MenuPreview from './components/MenuPreview';
import RestaurantGallery from './components/RestaurantGallery';
import OurStory from './components/OurStory';
import Testimonials from './components/Testimonials';
import VisitFatcook from './components/VisitFatcook';
import Footer from './components/Footer';
import AdminPage from './components/AdminPage';
import AdminLogin from './components/AdminLogin';
import FatcookLoader from './components/FatcookLoader';
import { fetchPublicSectionLayout } from './utils/api';

const DEFAULT_LAYOUT = [
  { sectionKey: 'hero', isEnabled: true },
  { sectionKey: 'offers', isEnabled: true },
  { sectionKey: 'brand', isEnabled: true },
  { sectionKey: 'signature', isEnabled: true },
  { sectionKey: 'cuisines', isEnabled: true },
  { sectionKey: 'menu', isEnabled: true },
  { sectionKey: 'gallery', isEnabled: true },
  { sectionKey: 'story', isEnabled: true },
  { sectionKey: 'testimonials', isEnabled: true },
  { sectionKey: 'visit', isEnabled: true },
];

const SECTION_COMPONENTS = {
  hero: Hero,
  offers: OffersBanner,
  brand: BrandIntroduction,
  signature: SignatureDishes,
  cuisines: ExploreCuisines,
  menu: MenuPreview,
  gallery: RestaurantGallery,
  story: OurStory,
  testimonials: Testimonials,
  visit: VisitFatcook,
};

function PublicLayout() {
  const [layout, setLayout] = useState(DEFAULT_LAYOUT);

  useEffect(() => {
    let active = true;
    fetchPublicSectionLayout()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : [];
        if (list.length > 0) setLayout(list);
      })
      .catch(() => {
        // Keep default layout when backend is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-midnight-black">
      <Navigation />
      <main>
        {layout
          .filter((item) => item.isEnabled !== false)
          .map((item) => {
            const SectionComponent = SECTION_COMPONENTS[item.sectionKey];
            return SectionComponent ? <SectionComponent key={item.sectionKey} /> : null;
          })}
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <>
      <FatcookLoader />
      <Routes>
        <Route path="/" element={<PublicLayout />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/admin/*" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
