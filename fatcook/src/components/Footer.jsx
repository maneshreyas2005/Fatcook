import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Clock, Phone, Mail, ChevronUp } from 'lucide-react';
import NoiseOverlay from './NoiseOverlay';
import { fetchPublicSettings } from '../utils/api';

const footerLinks = {
  navigate: [
    { label: 'Home', href: '#home' },
    { label: 'Our Story', href: '#story' },
    { label: 'Menu', href: '#menu' },
    { label: 'Gallery', href: '#gallery' },
    { label: 'Contact', href: '#contact' },
  ],
  experiences: [
    { label: 'Signature Dishes', href: '#signature-dishes' },
    { label: 'Explore Cuisines', href: '#cuisines' },
    { label: 'Guest Stories', href: '#testimonials' },
    { label: 'Reservations', href: '#contact' },
    { label: 'Catering & Events', href: '#contact' },
  ],
};

const socialLinks = [
  { 
    label: 'Instagram', 
    href: 'https://instagram.com/fatcookpune',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    )
  },
  { 
    label: 'Facebook', 
    href: 'https://facebook.com/fatcookpune',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    )
  },
  { 
    label: 'Twitter', 
    href: 'https://twitter.com/fatcookpune',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" />
      </svg>
    )
  },
  { 
    label: 'YouTube', 
    href: 'https://youtube.com/@fatcookpune',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.44 24.12 24.12 0 0 1 15.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.44 24.12 24.12 0 0 1-15.2 0A2 2 0 0 1 2.5 17" />
        <path d="m10 15 5-3-5-3z" />
      </svg>
    )
  },
];

const DEFAULT_CONTACT = {
  address: [
    '17/2/1, Baner–Balewadi Road',
    'Opposite Aditya Shagun Society',
    'Baner, Pune 411045',
  ],
  hours: 'Lunch: 12:00 PM – 3:30 PM | Dinner: 7:00 PM – 11:00 PM',
  phones: ['7276007766', '9158287274'],
  email: 'hello@fatcook.in',
};

export default function Footer() {
  const [contactDetails, setContactDetails] = useState(DEFAULT_CONTACT);

  useEffect(() => {
    let active = true;
    fetchPublicSettings()
      .then((res) => {
        if (!active || !res?.data) return;
        const d = res.data;
        const addr = [
          d.address?.line1,
          d.address?.line2,
          [d.address?.city, d.address?.pincode].filter(Boolean).join(' '),
        ].filter(Boolean);
        setContactDetails({
          address: addr.length > 0 ? addr : DEFAULT_CONTACT.address,
          hours:
            d.hours?.lunch?.open && d.hours?.dinner?.open
              ? `Lunch: ${d.hours.lunch.open} – ${d.hours.lunch.close} | Dinner: ${d.hours.dinner.open} – ${d.hours.dinner.close}`
              : DEFAULT_CONTACT.hours,
          phones:
            Array.isArray(d.phoneNumbers) && d.phoneNumbers.length > 0
              ? d.phoneNumbers.map((p) => p.number).filter(Boolean)
              : DEFAULT_CONTACT.phones,
          email: d.email || DEFAULT_CONTACT.email,
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-midnight-black text-logo-white relative overflow-hidden border-t border-white/10">
      <NoiseOverlay />
      {/* Top accent line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-fatcook-yellow/30 via-fatcook-magenta/30 to-transparent" />

      <div className="container-custom relative z-10 py-16 lg:py-24">
        {/* Main Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12 mb-12 lg:mb-20">
          {/* Brand Column */}
          <motion.div
            className="col-span-2 space-y-6"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <a href="#home" className="inline-block" aria-label="Fatcook Home">
              <span className="font-poppins text-display-lg text-logo-white tracking-tight">
                <span className="font-bold">FAT</span><span className="font-normal">C</span><span className="font-bold text-fatcook-yellow">O</span><span className="font-bold text-fatcook-magenta">O</span><span className="font-normal">K</span>
              </span>
            </a>
            <p className="text-body-md text-logo-white/60 max-w-xs leading-relaxed">
              Pure vegetarian multi-cuisine family restaurant in Baner, Pune. Serving memorable meals since 2016.
            </p>
            
            {/* Contact Info */}
            <div className="space-y-3 pt-4 border-t border-white/10">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-fatcook-yellow flex-shrink-0 mt-0.5" aria-hidden="true" />
                <address className="not-italic text-body-sm text-logo-white/70 leading-relaxed">
                  {contactDetails.address.join(', ')}
                </address>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-fatcook-yellow flex-shrink-0" aria-hidden="true" />
                <span className="text-body-sm text-logo-white/70">{contactDetails.hours}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-fatcook-yellow flex-shrink-0" aria-hidden="true" />
                <div className="space-y-0.5">
                  {contactDetails.phones.map((phone, i) => (
                    <a key={i} href={`tel:+91${phone}`} className="text-body-sm text-logo-white/70 hover:text-fatcook-yellow transition-colors block">
                      +91 {phone.slice(0, 5)} {phone.slice(5)}
                    </a>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-fatcook-yellow flex-shrink-0" aria-hidden="true" />
                <a href={`mailto:${contactDetails.email}`} className="text-body-sm text-logo-white/70 hover:text-fatcook-yellow transition-colors">
                  {contactDetails.email}
                </a>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-4 pt-4 border-t border-white/10">
              {socialLinks.map((social, index) => (
                <motion.a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-logo-white/70 hover:border-fatcook-yellow hover:text-fatcook-yellow hover:bg-white/10 transition-all"
                  whileHover={{ scale: 1.1, rotate: 3 }}
                  aria-label={social.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + index * 0.05 }}
                >
                  {social.icon}
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Navigation Columns */}
          {Object.entries(footerLinks).map(([key, links], colIndex) => (
            <motion.nav
              key={key}
              className="space-y-4"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 + colIndex * 0.08 }}
            >
              <h4 className="text-heading-sm font-semibold text-logo-white uppercase tracking-wider">
                {key.charAt(0).toUpperCase() + key.slice(1)}
              </h4>
              <ul className="space-y-3" role="list">
                {links.map((link, linkIndex) => (
                  <li key={key + '-' + linkIndex}>
                    <motion.a
                      href={link.href}
                      className="text-body-sm text-logo-white/60 hover:text-fatcook-yellow transition-colors"
                      whileHover={{ x: 4 }}
                    >
                      {link.label}
                    </motion.a>
                  </li>
                ))}
              </ul>
            </motion.nav>
          ))}
        </div>

        {/* Divider */}
        <motion.div
          className="border-t border-white/10 mb-8"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
        />

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Copyright */}
          <motion.p
            className="text-body-sm text-logo-white/40 text-center md:text-left"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            © {new Date().getFullYear()} FATCOOK. All rights reserved. 
            <span className="hidden md:inline mx-2">·</span>
            <span className="md:hidden block mt-1">A portfolio concept project — not an official restaurant website.</span>
          </motion.p>

          {/* Back to Top + Disclaimer */}
          <motion.div
            className="flex flex-col md:flex-row items-center justify-end gap-4"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <p className="text-caption text-logo-white/30 text-center md:text-right">
              Portfolio concept — not affiliated with the actual restaurant
            </p>
            <motion.button
              onClick={scrollToTop}
              className="w-11 h-11 rounded-full border border-white/10 flex items-center justify-center text-logo-white/60 hover:text-fatcook-yellow hover:border-fatcook-yellow transition-all"
              whileHover={{ scale: 1.1, y: -2 }}
              whileTap={{ scale: 0.95 }}
              aria-label="Back to top"
            >
              <ChevronUp className="w-5 h-5" />
            </motion.button>
          </motion.div>
        </div>
      </div>
    </footer>
  );
}