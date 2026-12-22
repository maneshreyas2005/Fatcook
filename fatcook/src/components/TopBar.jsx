import { Phone, MessageCircle } from 'lucide-react';
import NoiseOverlay from './NoiseOverlay';

const contactInfo = {
  phones: ['7276007766', '9158287274'],
};

const formatPhoneLink = (phone) => `tel:+91${phone}`;
const formatPhoneDisplay = (phone) => `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`;

function MarqueeTrack({ onBookTable, ariaHidden = false }) {
  return (
    <div
      className="flex items-center gap-6 pr-6 shrink-0"
      aria-hidden={ariaHidden || undefined}
    >
      {contactInfo.phones.map((phone) => (
        <a
          key={phone}
          href={formatPhoneLink(phone)}
          tabIndex={ariaHidden ? -1 : undefined}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-logo-white/95 hover:text-fatcook-yellow transition-colors whitespace-nowrap leading-none"
          aria-label={`Call ${formatPhoneDisplay(phone)}`}
        >
          <Phone className="w-3.5 h-3.5 text-fatcook-yellow shrink-0" aria-hidden="true" />
          <span>{formatPhoneDisplay(phone)}</span>
        </a>
      ))}
      <span className="text-white/25 text-xs" aria-hidden="true">•</span>
      <a
        href="#contact"
        tabIndex={ariaHidden ? -1 : undefined}
        onClick={(e) => {
          e.preventDefault();
          onBookTable?.('#contact');
        }}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-logo-white/95 hover:text-fatcook-magenta transition-colors whitespace-nowrap leading-none"
      >
        <MessageCircle className="w-3.5 h-3.5 text-fatcook-magenta shrink-0" aria-hidden="true" />
        <span>Book a Table</span>
      </a>
      <span className="text-white/25 text-xs" aria-hidden="true">•</span>
    </div>
  );
}

export default function TopBar({ onBookTable }) {
  return (
    <div className="relative w-full bg-midnight-black border-b border-white/10">
      <NoiseOverlay />
      <div className="relative z-10">
        {/* Mobile (<640px): continuous horizontal marquee loop */}
        <div className="sm:hidden overflow-hidden h-9 flex items-center">
          <div className="animate-marquee">
            <MarqueeTrack onBookTable={onBookTable} />
            <MarqueeTrack onBookTable={onBookTable} ariaHidden />
          </div>
        </div>

        {/* Tablet & Desktop (sm+): full centered row */}
        <div className="container-custom hidden sm:flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5 min-h-[38px] py-2">
          <div className="flex items-center gap-x-4">
            {contactInfo.phones.map((phone) => (
              <a
                key={phone}
                href={formatPhoneLink(phone)}
                className="inline-flex items-center gap-1.5 text-[0.8125rem] font-medium text-logo-white/90 hover:text-fatcook-yellow transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fatcook-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-midnight-black rounded-sm whitespace-nowrap leading-none"
                aria-label={`Call ${formatPhoneDisplay(phone)}`}
              >
                <Phone className="w-3.5 h-3.5 text-fatcook-yellow shrink-0" aria-hidden="true" />
                <span>{formatPhoneDisplay(phone)}</span>
              </a>
            ))}
          </div>

          <span className="w-px h-3.5 bg-white/15" aria-hidden="true" />

          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              onBookTable?.('#contact');
            }}
            className="inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold text-logo-white/90 hover:text-fatcook-magenta transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fatcook-magenta focus-visible:ring-offset-2 focus-visible:ring-offset-midnight-black rounded-sm whitespace-nowrap leading-none"
          >
            <MessageCircle className="w-3.5 h-3.5 text-fatcook-magenta shrink-0" aria-hidden="true" />
            <span>Book a Table</span>
          </a>
        </div>
      </div>
    </div>
  );
}
