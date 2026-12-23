import { useEffect, useState } from 'react';

const ANIM_DURATION = 5600; // total: 4s anim + 1.5s hold = 5.6s
const FADE_OUT = 500;

const KEYFRAMES = `
  @keyframes fcYellowRoll {
    0% {
      opacity: 0;
      transform: translateX(-170px) rotate(0deg);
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
      transform: translateX(130px);
    }
    100% {
      opacity: 1;
      transform: translateX(0);
    }
  }

  @keyframes fcKEmerge {
    0% {
      opacity: 0;
      transform: scale(0);
    }
    100% {
      opacity: 1;
      transform: scale(1);
    }
  }

  @keyframes fcTaglineEmerge {
    0% {
      opacity: 0;
      transform: translateY(12px) scale(0.9);
    }
    100% {
      opacity: 1;
      transform: translateY(0) scale(1);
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

  // Strictly sequential delays
  const yellowDelay = '0s';    // 0.0 – 1.0s  : Yellow O rolls left→right with 360° wheel rotation
  const redDelay = '1.0s';     // 1.0 – 1.6s  : Red O emerges from behind yellow O
  const fatcDelay = '1.6s';    // 1.6 – 2.4s  : FATC slides right-to-left from behind yellow O
  const kDelay = '2.4s';       // 2.4 – 3.0s  : K emerges from behind red O
  const taglineDelay = '3.0s'; // 3.0 – 3.6s  : pure veg fades in on bottom line

  return (
    <div
      className="fixed inset-0 z-[99999] bg-midnight-black flex flex-col items-center justify-center"
      style={{
        animation: `fcLoaderFadeOut ${FADE_OUT / 1000}s ease forwards ${(ANIM_DURATION - FADE_OUT) / 1000}s`,
      }}
    >
      <div className="relative flex items-center gap-[-7px]">
        {/* FATC — slides right-to-left from behind yellow O */}
        <span
          className="font-poppins text-[4.5rem] md:text-[7rem] font-bold text-logo-white tracking-tighter leading-none opacity-0"
          style={{
            animation: `fcFatcSlide 0.8s cubic-bezier(0.2, 1, 0.5, 1) forwards`,
            animationDelay: fatcDelay,
          }}
        >
          FATC
        </span>

        {/* Yellow O — rolls left→right on X axis with 360° wheel rotation */}
        <span
          className="font-poppins text-[4.5rem] md:text-[7rem] font-bold text-fatcook-yellow tracking-tighter leading-none opacity-0"
          style={{
            animation: `fcYellowRoll 1s cubic-bezier(0.2, 1, 0.5, 1) forwards`,
            animationDelay: yellowDelay,
          }}
        >
          O
        </span>

        {/* Red O — emerges from behind yellow O the instant it stops */}
        <span
          className="font-poppins text-[4.5rem] md:text-[7rem] font-bold text-fatcook-magenta tracking-tighter leading-none opacity-0"
          style={{
            animation: `fcRedEmerge 0.6s cubic-bezier(0.2, 1, 0.5, 1) forwards`,
            animationDelay: redDelay,
          }}
        >
          O
        </span>

        {/* K — emerges from behind red O */}
        <span
          className="font-poppins text-[4.5rem] md:text-[7rem] font-bold text-logo-white tracking-tighter leading-none opacity-0"
          style={{
            animation: `fcKEmerge 0.6s cubic-bezier(0.2, 1, 0.5, 1) forwards`,
            animationDelay: kDelay,
          }}
        >
          K
        </span>

        {/* pure veg — bottom line, green */}
      <span
        className=" ml-5 mt-15 text-[0.875rem] md:text-[1rem] font-italic tracking-[0.4em] text-green opacity-0"
        style={{
          animation: `fcTaglineEmerge 0.6s cubic-bezier(0.2, 1, 0.5, 1) forwards`,
          animationDelay: taglineDelay,
        }}
      >
        🟢pure veg
      </span>
      </div>

      
    </div>
  );
}
