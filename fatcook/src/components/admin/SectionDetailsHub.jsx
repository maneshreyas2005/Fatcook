import { useState } from 'react';
import {
  Home,
  Info,
  Star,
  Globe,
  UtensilsCrossed,
  Image as ImageIcon,
  Clock,
  MapPin,
  Layers,
} from 'lucide-react';
import HeroSliderManager from './HeroSliderManager';
import BrandIntroManager from './BrandIntroManager';
import SignatureDishesManager from './SignatureDishesManager';
import CuisinesManager from './CuisinesManager';
import MenuManager from './MenuManager';
import GalleryManager from './GalleryManager';
import OurStoryManager from './OurStoryManager';
import VisitUsManager from './VisitUsManager';
import SectionLayoutManager from './SectionLayoutManager';

const SUB_SECTIONS = [
  { id: 'layout', label: 'Section Order & Visibility', icon: Layers },
  { id: 'hero', label: 'Hero Slider', icon: Home },
  { id: 'brand', label: 'Brand Introduction', icon: Info },
  { id: 'signature-dishes', label: 'Signature Dishes', icon: Star },
  { id: 'cuisines', label: 'Our Cuisines', icon: Globe },
  { id: 'menu', label: 'Our Menu', icon: UtensilsCrossed },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'story', label: 'Our Story & Timeline', icon: Clock },
  { id: 'visit', label: 'Visit Us', icon: MapPin },
];

export default function SectionDetailsHub({ onToast }) {
  const [activeSection, setActiveSection] = useState('hero');

  return (
    <div className="space-y-6">
      {/* Sub-navigation strip */}
      <div className="bg-card border border-white/10 rounded-lg p-2 flex flex-nowrap sm:flex-wrap gap-1.5 overflow-x-auto">
        {SUB_SECTIONS.map((sub) => {
          const isActive = activeSection === sub.id;
          return (
            <button
              key={sub.id}
              type="button"
              onClick={() => setActiveSection(sub.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-caption font-semibold rounded-md transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                isActive
                  ? 'bg-fatcook-yellow text-midnight-black'
                  : 'text-logo-white/75 hover:bg-white/5 hover:text-logo-white'
              }`}
            >
              <sub.icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{sub.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Sub-Section Content */}
      {activeSection === 'layout' && <SectionLayoutManager onToast={onToast} />}
      {activeSection === 'hero' && <HeroSliderManager onToast={onToast} />}
      {activeSection === 'brand' && <BrandIntroManager onToast={onToast} />}
      {activeSection === 'signature-dishes' && <SignatureDishesManager onToast={onToast} />}
      {activeSection === 'cuisines' && <CuisinesManager onToast={onToast} />}
      {activeSection === 'menu' && <MenuManager onToast={onToast} />}
      {activeSection === 'gallery' && <GalleryManager onToast={onToast} />}
      {activeSection === 'story' && <OurStoryManager onToast={onToast} />}
      {activeSection === 'visit' && <VisitUsManager onToast={onToast} />}
    </div>
  );
}
