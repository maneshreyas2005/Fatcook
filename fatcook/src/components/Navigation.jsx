import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronRight } from 'lucide-react';
import TopBar from './TopBar';
import NoiseOverlay from './NoiseOverlay';
import BookTableModal from './BookTableModal';

const navLinks = [
  { href: '#home', label: 'Home' },
  { href: '#story', label: 'Our Story' },
  { href: '#menu', label: 'Menu' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#contact', label: 'Contact' },
];

export default function Navigation() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('#home');
  const headerWrapperRef = useRef(null);

  useEffect(() => {
    const sections = navLinks
      .map((link) => document.querySelector(link.href))
      .filter(Boolean);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target?.id) {
          setActiveSection(`#${visible.target.id}`);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.25, 0.5] }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const scrollToSection = (href) => {
    const element = document.querySelector(href);
    if (element) {
      const offset = headerWrapperRef.current?.offsetHeight || 112;
      const elementPosition = element.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({
        top: Math.max(0, elementPosition - offset),
        behavior: 'smooth',
      });
      setActiveSection(href);
    }
    setIsMobileMenuOpen(false);
  };

  return (
    <div
      ref={headerWrapperRef}
      data-site-header
      className="fixed top-0 left-0 right-0 z-50 bg-midnight-black"
    >
      <TopBar onBookTable={() => setBookingOpen(true)} />

      <header className="relative w-full bg-midnight-black border-b border-white/10">
        <NoiseOverlay />
        <nav className="container-custom relative z-10" aria-label="Main navigation">
          <div className="flex items-center justify-between h-[55px] md:h-[60px] gap-6">
            {/* Logo */}
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('#home');
              }}
              className="flex items-center shrink-0 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fatcook-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-midnight-black rounded-sm transition-transform hover:scale-[1.02] active:scale-[0.98]"
              aria-label="Fatcook Home"
            >
              <span className="font-poppins text-[1.75rem] md:text-[2.1rem] tracking-tight leading-none text-logo-white">
                <span className="font-bold">FAT</span><span className="font-normal">C</span><span className="font-bold text-fatcook-yellow">O</span><span className="font-bold text-fatcook-magenta">O</span><span className="font-normal">K</span>
              </span>
            </a>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-6 lg:gap-8">
              <div className="flex items-center gap-5 lg:gap-7">
                {navLinks.map((link) => {
                  const isActive = activeSection === link.href;
                  return (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection(link.href);
                      }}
                      aria-current={isActive ? 'location' : undefined}
                      className={`nav-link whitespace-nowrap leading-none py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fatcook-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-midnight-black rounded-sm ${isActive
                        ? 'text-fatcook-yellow opacity-100 after:w-full after:bg-fatcook-yellow'
                        : 'text-logo-white/85 hover:text-fatcook-yellow'
                        }`}
                    >
                      {link.label}
                    </a>
                  );
                })}
              </div>

              <a
                href="#menu"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('#menu');
                }}
                className="inline-flex items-center justify-center gap-1.5 h-10 px-5 text-body-sm font-semibold bg-fatcook-magenta text-logo-white hover:bg-fatcook-yellow hover:text-midnight-black transition-colors duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fatcook-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-midnight-black"
              >
                Explore Menu
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>

            {/* Mobile Menu Button */}
            <button
              type="button"
              className="md:hidden p-2 -mr-2 text-logo-white hover:text-fatcook-yellow transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fatcook-yellow rounded-sm"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" aria-hidden="true" />
              ) : (
                <Menu className="w-6 h-6" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Mobile Navigation */}
          <AnimatePresence>
            {isMobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="md:hidden overflow-hidden border-t border-white/10"
              >
                <div className="py-5 space-y-1">
                  {navLinks.map((link) => {
                    const isActive = activeSection === link.href;
                    return (
                      <a
                        key={link.href}
                        href={link.href}
                        onClick={(e) => {
                          e.preventDefault();
                          scrollToSection(link.href);
                        }}
                        aria-current={isActive ? 'location' : undefined}
                        className={`block py-2.5 text-lg font-semibold transition-colors ${isActive
                          ? 'text-fatcook-yellow'
                          : 'text-logo-white/85 hover:text-fatcook-yellow'
                          }`}
                      >
                        {link.label}
                      </a>
                    );
                  })}
                  <a
                    href="#menu"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection('#menu');
                    }}
                    className="inline-flex items-center justify-center gap-2 w-full h-11 mt-4 text-body-sm font-semibold bg-fatcook-magenta text-logo-white hover:bg-fatcook-yellow hover:text-midnight-black transition-colors"
                  >
                    Explore Menu
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
      </header>
      <BookTableModal isOpen={bookingOpen} onClose={() => setBookingOpen(false)} />
    </div>
  );
}