import { useEffect, useState } from 'react';

const ANIM_DURATION = 4200; // 2.4s sequence + 1.3s hold + 0.5s fade-out
const FADE_OUT = 500;

const KEYFRAMES = `
  @keyframes fcYellowRoll {
    0% {
      opacity: 0;
      transform: translateX(clamp(-170px, -28vw, -80px)) rotate(0deg);
    }
    100% {
      opacity: 1;
      transform: translateX(0) rotate(360deg);
    }
  }

  @keyframes fcRedEmerge {
    0% {
      opacity: 0;
      transform: scale(0);
    }
    100% {
      opacity: 1;
      transform: scale(1);
    }
  }

  @keyframes fcFatcSlide {
    0% {
      opacity: 0;
      transform: translateX(clamp(70px, 20vw, 130px));
    }
    100% {
      opacity: 1;
      transform: translateX(0);
    }
  }

  @keyframes fcKGroupSlide {
    0% {
      opacity: 0;
      transform: translateX(clamp(-130px, -20vw, -70px));
    }
    100% {
      opacity: 1;
      transform: translateX(0);
    }
  }

  @keyframes fcLoaderFadeOut {
    to {
      opacity: 0;
      visibility: hidden;
    }
  }
`;

export default function FatcookLoader() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = KEYFRAMES;
    document.head.appendChild(style);

    const timer = setTimeout(() => {
      setShow(false);
    }, ANIM_DURATION);

    return () => {
      clearTimeout(timer);
      document.head.removeChild(style);
    };
  }, []);

  if (!show) return null;

  // Strictly sequential intro, then symmetric simultaneous slide-out
  const yellowDelay = '0s';   // 0.0 – 1.0s : Yellow O rolls left→right with 360° wheel rotation
  const redDelay = '1.0s';    // 1.0 – 1.6s : Magenta O emerges from behind yellow O
  const fatcDelay = '1.6s';   // 1.6 – 2.4s : FATC slides right→left from behind yellow O
  const kGroupDelay = '1.6s'; // 1.6 – 2.4s : K + pure veg slide left→right from behind magenta O simultaneously

  return (
    <div
      className="fixed inset-0 z-[99999] bg-midnight-black flex flex-col items-center justify-center px-4 overflow-hidden"
      style={{
        animation: `fcLoaderFadeOut ${FADE_OUT / 1000}s ease forwards ${(ANIM_DURATION - FADE_OUT) / 1000}s`,
      }}
    >
      <div className="relative flex items-start sm:items-center max-w-full">
        {/* FATC — slides right-to-left from behind yellow O */}
        <span
          className="relative z-0 font-poppins text-[2.75rem] sm:text-[4.5rem] md:text-[7rem] font-bold text-logo-white tracking-tighter leading-none opacity-0"
          style={{
            animation: 'fcFatcSlide 0.8s cubic-bezier(0.2, 1, 0.5, 1) forwards',
            animationDelay: fatcDelay,
          }}
        >
          FATC
        </span>

        {/* Yellow O — rolls left→right on X axis with 360° wheel rotation */}
        <span
          className="relative z-20 font-poppins text-[2.75rem] sm:text-[4.5rem] md:text-[7rem] font-bold text-fatcook-yellow tracking-tighter leading-none opacity-0"
          style={{
            animation: 'fcYellowRoll 1s cubic-bezier(0.2, 1, 0.5, 1) forwards',
            animationDelay: yellowDelay,
          }}
        >
          O
        </span>

        {/* Magenta O — emerges from behind yellow O the instant it stops */}
        <span
          className="relative z-10 font-poppins text-[2.75rem] sm:text-[4.5rem] md:text-[7rem] font-bold text-fatcook-magenta tracking-tighter leading-none opacity-0"
          style={{
            animation: 'fcRedEmerge 0.6s cubic-bezier(0.2, 1, 0.5, 1) forwards',
            animationDelay: redDelay,
          }}
        >
          O
        </span>

        {/* K + pure veg — slide left→right from behind magenta O (mirror of FATC) */}
        <span
          className="relative z-0 inline-flex flex-col items-end sm:flex-row sm:items-end opacity-0"
          style={{
            animation: 'fcKGroupSlide 0.8s cubic-bezier(0.2, 1, 0.5, 1) forwards',
            animationDelay: kGroupDelay,
          }}
        >
          <span className="font-poppins text-[2.75rem] sm:text-[4.5rem] md:text-[7rem] font-bold text-logo-white tracking-tighter leading-none">
            K
          </span>
          <span className="inline-flex items-center gap-1.5 mt-1 sm:mt-0 sm:ml-4 sm:mb-2 md:mb-3 text-[0.6875rem] sm:text-[0.875rem] md:text-[1rem] italic tracking-[0.22em] sm:tracking-[0.35em] text-green-400 whitespace-nowrap">
            <span className="w-2 h-2 rounded-full bg-green-500 shrink-0" aria-hidden="true" />
            <span>pure veg</span>
          </span>
        </span>
      </div>
    </div>
  );
}
