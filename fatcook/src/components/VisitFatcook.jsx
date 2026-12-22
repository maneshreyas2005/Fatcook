import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Clock, Phone, Navigation, Utensils, Truck, Globe, Star, MessageCircle } from 'lucide-react';
import NoiseOverlay from './NoiseOverlay';
import { fetchPublicSettings } from '../utils/api';

const ICON_MAP = { Utensils, Truck, Globe, Star, Clock, MapPin, Phone };

const DEFAULT_VISIT = {
  addressLines: [
    '17/2/1, Baner–Balewadi Road',
    'Opposite Aditya Shagun Society',
    'Baner, Pune 411045',
  ],
  googleMapsUrl: 'https://maps.app.goo.gl/fatcook-baner',
  googleMapsEmbedUrl:
    'https://maps.google.com/maps?q=Fatcook%20Restaurant%2C%20Baner%2C%20Pune&t=&z=15&ie=UTF8&iwloc=&output=embed',
  hours: {
    lunch: '12:00 PM – 3:30 PM',
    dinner: '7:00 PM – 11:00 PM',
    note: 'Open 7 days a week',
  },
  phones: ['7276007766', '9158287274'],
  whatsappNumber: '7276007766',
  platforms: {
    zomato: 'https://zomato.com/fatcook-baner',
    swiggy: 'https://swiggy.com/fatcook-baner',
  },
  features: [
    { icon: 'Utensils', title: 'Dine In', description: 'Spacious family seating with private dining options' },
    { icon: 'Truck', title: 'Takeaway', description: 'Quick pickup for your favourite dishes' },
    { icon: 'Globe', title: 'Online Order', description: 'Available on Zomato & Swiggy' },
    { icon: 'Star', title: 'Celebrations', description: 'Custom menus for birthdays & anniversaries' },
  ],
};

const resolveMapsEmbedUrl = (url) => {
  if (!url || typeof url !== 'string') return DEFAULT_VISIT.googleMapsEmbedUrl;
  // Replace legacy dummy seed pb hash that Google Maps rejects
  if (url.includes('0x3bc2bf0000000000%3A0x0')) {
    return DEFAULT_VISIT.googleMapsEmbedUrl;
  }
  return url;
};

export default function VisitFatcook() {
  const [info, setInfo] = useState(DEFAULT_VISIT);

  useEffect(() => {
    let active = true;
    fetchPublicSettings()
      .then((res) => {
        if (!active || !res?.data) return;
        const d = res.data;
        const addrLines = [
          d.address?.line1,
          d.address?.line2,
          [d.address?.city, d.address?.pincode].filter(Boolean).join(' '),
        ].filter(Boolean);

        setInfo({
          addressLines: addrLines.length > 0 ? addrLines : DEFAULT_VISIT.addressLines,
          googleMapsUrl: d.address?.googleMapsUrl || DEFAULT_VISIT.googleMapsUrl,
          googleMapsEmbedUrl: resolveMapsEmbedUrl(d.address?.googleMapsEmbedUrl),
          hours: {
            lunch:
              d.hours?.lunch?.open && d.hours?.lunch?.close
                ? `${d.hours.lunch.open} – ${d.hours.lunch.close}`
                : DEFAULT_VISIT.hours.lunch,
            dinner:
              d.hours?.dinner?.open && d.hours?.dinner?.close
                ? `${d.hours.dinner.open} – ${d.hours.dinner.close}`
                : DEFAULT_VISIT.hours.dinner,
            note: d.hours?.note || DEFAULT_VISIT.hours.note,
          },
          phones:
            Array.isArray(d.phoneNumbers) && d.phoneNumbers.length > 0
              ? d.phoneNumbers.map((p) => p.number).filter(Boolean)
              : DEFAULT_VISIT.phones,
          whatsappNumber: d.whatsappNumber || DEFAULT_VISIT.whatsappNumber,
          platforms: {
            zomato: d.platformLinks?.zomato || DEFAULT_VISIT.platforms.zomato,
            swiggy: d.platformLinks?.swiggy || DEFAULT_VISIT.platforms.swiggy,
          },
          features:
            Array.isArray(d.visitFeatures) && d.visitFeatures.length > 0
              ? d.visitFeatures
              : DEFAULT_VISIT.features,
        });
      })
      .catch(() => {
        // Keep graceful defaults when backend is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  const formatPhoneLink = (phone) => `tel:+91${phone}`;
  const formatPhoneDisplay = (phone) =>
    phone.length === 10 ? `+91 ${phone.slice(0, 5)} ${phone.slice(5)}` : `+91 ${phone}`;

  return (
    <section id="contact" className="section-padding bg-midnight-black text-logo-white relative overflow-hidden">
      <NoiseOverlay />

      <div className="container-custom relative z-10">
        {/* Section Header */}
        <motion.div
          className="text-center max-w-3xl mx-auto mb-16 lg:mb-20"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <p className="eyebrow-text" style={{ color: 'var(--fatcook-yellow)' }}>VISIT US</p>
          <h2 className="section-heading mb-4 text-logo-white">Your Table Awaits.</h2>
          <p className="section-subheading mx-auto text-logo-white/70">
            Come hungry, leave happy. Find us in the heart of Baner.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          {/* Left Column - Contact & Hours */}
          <motion.div
            className="space-y-8"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            {/* Address */}
            <div className="space-y-4">
              <h3 className="text-heading-md font-semibold text-logo-white flex items-center gap-3">
                <MapPin className="w-6 h-6 text-fatcook-yellow" aria-hidden="true" />
                Location
              </h3>
              <address className="not-italic text-body-lg text-logo-white/70 space-y-1">
                {info.addressLines.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </address>
              <a
                href={info.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-4 text-body-md font-medium text-fatcook-yellow hover:text-fatcook-magenta transition-colors"
              >
                <Navigation className="w-4 h-4" aria-hidden="true" />
                Get Directions on Google Maps →
              </a>
            </div>

            {/* Hours */}
            <div className="space-y-4 border-t border-logo-white/10 pt-8">
              <h3 className="text-heading-md font-semibold text-logo-white flex items-center gap-3">
                <Clock className="w-6 h-6 text-fatcook-yellow" aria-hidden="true" />
                Opening Hours
              </h3>
              <div className="grid grid-cols-2 gap-3 sm:block sm:space-y-2 text-body-sm sm:text-body-lg text-logo-white/70">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-0.5 p-3 bg-logo-white/5 border border-logo-white/10 sm:p-0 sm:bg-transparent sm:border-0">
                  <span className="text-xs sm:text-body-lg text-logo-white/60 sm:text-logo-white/70">Lunch</span>
                  <span className="font-medium text-xs sm:text-body-lg text-logo-white">{info.hours.lunch}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-0.5 p-3 bg-logo-white/5 border border-logo-white/10 sm:p-0 sm:bg-transparent sm:border-0">
                  <span className="text-xs sm:text-body-lg text-logo-white/60 sm:text-logo-white/70">Dinner</span>
                  <span className="font-medium text-xs sm:text-body-lg text-logo-white">{info.hours.dinner}</span>
                </div>
                <p className="col-span-2 text-body-sm text-fatcook-yellow pt-1 sm:pt-2">{info.hours.note}</p>
              </div>
            </div>

            {/* Phone Numbers & WhatsApp */}
            <div className="space-y-4 border-t border-logo-white/10 pt-8">
              <h3 className="text-heading-md font-semibold text-logo-white flex items-center gap-3">
                <Phone className="w-6 h-6 text-fatcook-yellow" aria-hidden="true" />
                Call for Reservations
              </h3>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-1 sm:gap-3">
                {info.phones.map((phone) => (
                  <a
                    key={phone}
                    href={formatPhoneLink(phone)}
                    className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 p-3 sm:p-4 bg-logo-white/5 border border-logo-white/10 hover:border-fatcook-yellow/30 hover:bg-logo-white/10 transition-all min-w-0"
                  >
                    <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-fatcook-yellow/10 flex items-center justify-center flex-shrink-0">
                      <Phone className="w-4 h-4 sm:w-6 sm:h-6 text-fatcook-yellow" aria-hidden="true" />
                    </div>
                    <span className="text-xs sm:text-body-lg font-medium text-logo-white whitespace-nowrap">{formatPhoneDisplay(phone)}</span>
                  </a>
                ))}
                {info.whatsappNumber && (
                  <a
                    href={`https://wa.me/91${info.whatsappNumber.replace(/\D/g, '').slice(-10)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="col-span-2 sm:col-span-1 flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-logo-white/5 border border-logo-white/10 hover:border-fatcook-yellow/30 hover:bg-logo-white/10 transition-all"
                  >
                    <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
                      <MessageCircle className="w-4 h-4 sm:w-6 sm:h-6 text-green-400" aria-hidden="true" />
                    </div>
                    <span className="text-sm sm:text-body-lg font-medium text-logo-white">WhatsApp Now</span>
                  </a>
                )}
              </div>
            </div>

            {/* Order Online */}
            <div className="space-y-4 border-t border-logo-white/10 pt-8">
              <h3 className="text-heading-md font-semibold text-logo-white flex items-center gap-3">
                <Globe className="w-6 h-6 text-fatcook-yellow" aria-hidden="true" />
                Order Online
              </h3>
              <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-row sm:flex-wrap sm:gap-4">
                {info.platforms.zomato && (
                  <a
                    href={info.platforms.zomato}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto text-center px-3 sm:px-6 py-3 text-xs sm:text-base bg-fatcook-yellow text-midnight-black font-semibold hover:bg-logo-white transition-colors"
                  >
                    Order on Zomato
                  </a>
                )}
                {info.platforms.swiggy && (
                  <a
                    href={info.platforms.swiggy}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto text-center px-3 sm:px-6 py-3 text-xs sm:text-base bg-fatcook-magenta text-logo-white font-semibold hover:bg-logo-white hover:text-midnight-black transition-colors"
                  >
                    Order on Swiggy
                  </a>
                )}
              </div>
            </div>
          </motion.div>

          {/* Right Column - Plan Your Visit & Features */}
          <motion.div
            className="space-y-8"
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            {/* Highlighted Plan Your Visit Card (fixed contrast!) */}
            <div className="relative p-8 bg-gradient-to-br from-fatcook-yellow/15 via-logo-white/5 to-fatcook-magenta/15 border border-fatcook-yellow/25 overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-fatcook-yellow/15 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-fatcook-magenta/15 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10 space-y-5">
                <h3 className="text-heading-lg font-bold text-logo-white">Plan Your Visit</h3>
                <p className="text-body-md text-logo-white/75">
                  Whether it&apos;s a family lunch, a celebration, or a craving for comfort food — we&apos;re ready when you are.
                </p>

                <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-row sm:flex-wrap sm:gap-3 pt-4">
                  <a
                    href={info.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary w-full sm:w-auto px-3 sm:px-6 text-xs sm:text-sm"
                  >
                    <Navigation className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />
                    Get Directions
                  </a>
                  {info.phones[0] && (
                    <a
                      href={formatPhoneLink(info.phones[0])}
                      className="btn-secondary w-full sm:w-auto px-3 sm:px-6 text-xs sm:text-sm border-logo-white/70 text-logo-white hover:bg-logo-white hover:text-midnight-black"
                    >
                      <Phone className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />
                      Call Now
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Features */}
            <div className="space-y-4">
              <h4 className="text-heading-sm font-semibold text-logo-white">Why Choose Fatcook</h4>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-1 sm:gap-3">
                {info.features.map((feature, index) => {
                  const Icon = ICON_MAP[feature.icon] || Utensils;
                  return (
                    <motion.div
                      key={`${feature.title}-${index}`}
                      className="flex flex-col sm:flex-row items-start gap-2.5 sm:gap-4 p-3.5 sm:p-4 bg-logo-white/5 border border-logo-white/10 hover:border-fatcook-yellow/30 hover:bg-logo-white/10 transition-all duration-300 group"
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: 0.2 + index * 0.06 }}
                    >
                      <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-fatcook-yellow/10 flex items-center justify-center flex-shrink-0 group-hover:bg-fatcook-yellow group-hover:text-midnight-black transition-all">
                        <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-fatcook-yellow group-hover:text-midnight-black transition-colors" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-xs sm:text-base text-logo-white">{feature.title}</p>
                        <p className="text-[0.7rem] sm:text-body-sm text-logo-white/50 leading-snug mt-0.5">{feature.description}</p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Google Maps Embed */}
        {info.googleMapsEmbedUrl && (
          <motion.div
            className="mt-12 lg:mt-20 relative h-[300px] sm:h-[380px] lg:h-[440px] w-full overflow-hidden bg-card border border-logo-white/10"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            <iframe
              src={info.googleMapsEmbedUrl}
              title="Fatcook location on Google Maps"
              className="w-full h-full border-0"
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </motion.div>
        )}
      </div>
    </section>
  );
}
