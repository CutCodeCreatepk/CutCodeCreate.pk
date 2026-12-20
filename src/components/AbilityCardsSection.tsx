import { useState, type CSSProperties, type MouseEvent } from 'react';
import { RotateCw } from 'lucide-react';
import { SERVICES, type ServiceItem } from '../data/portfolioData';
import RevealBlock from './RevealBlock';

// Final Midnight Purple palette applied consistently across all 6 service cards
const MIDNIGHT_PURPLE = {
  base: '#171321',
  deep: '#29213D',
  muted: '#44315F',
  soft: '#665080',
  accentText: '#C6BCD4',
};

type MidnightFlowVariant = {
  angle: string;
  flowClass: 'midnight-flow-a' | 'midnight-flow-b' | 'midnight-flow-c';
  bgDuration: string;
  bgDelay: string;
  bgDirection: 'normal' | 'reverse';
  waveAClass: 'midnight-wave-1' | 'midnight-wave-2' | 'midnight-wave-3';
  waveADuration: string;
  waveADelay: string;
  waveADirection: 'normal' | 'reverse';
  waveAPos: string;
  waveBClass: 'midnight-wave-1' | 'midnight-wave-2' | 'midnight-wave-3';
  waveBDuration: string;
  waveBDelay: string;
  waveBDirection: 'normal' | 'reverse';
  waveBPos: string;
  sheenDuration: string;
  sheenDelay: string;
};

// Same Midnight Purple palette on every card, with a slightly different continuous flow and positioning
const MIDNIGHT_FLOW_VARIANTS: MidnightFlowVariant[] = [
  {
    angle: '125deg',
    flowClass: 'midnight-flow-a',
    bgDuration: '12s',
    bgDelay: '0s',
    bgDirection: 'normal',
    waveAClass: 'midnight-wave-1',
    waveADuration: '13s',
    waveADelay: '-1.5s',
    waveADirection: 'normal',
    waveAPos: '-top-[18%] left-[4%]',
    waveBClass: 'midnight-wave-2',
    waveBDuration: '15.5s',
    waveBDelay: '-4s',
    waveBDirection: 'normal',
    waveBPos: 'right-[0%] -bottom-[18%]',
    sheenDuration: '11.5s',
    sheenDelay: '-2s',
  },
  {
    angle: '155deg',
    flowClass: 'midnight-flow-b',
    bgDuration: '14s',
    bgDelay: '-3.5s',
    bgDirection: 'normal',
    waveAClass: 'midnight-wave-2',
    waveADuration: '14.5s',
    waveADelay: '-5s',
    waveADirection: 'reverse',
    waveAPos: '-top-[14%] right-[2%]',
    waveBClass: 'midnight-wave-3',
    waveBDuration: '12.5s',
    waveBDelay: '-2s',
    waveBDirection: 'normal',
    waveBPos: 'left-[2%] -bottom-[16%]',
    sheenDuration: '13s',
    sheenDelay: '-6s',
  },
  {
    angle: '110deg',
    flowClass: 'midnight-flow-c',
    bgDuration: '13s',
    bgDelay: '-5s',
    bgDirection: 'reverse',
    waveAClass: 'midnight-wave-3',
    waveADuration: '15s',
    waveADelay: '-1s',
    waveADirection: 'normal',
    waveAPos: 'top-[4%] -left-[8%]',
    waveBClass: 'midnight-wave-1',
    waveBDuration: '13.5s',
    waveBDelay: '-6.5s',
    waveBDirection: 'reverse',
    waveBPos: '-right-[4%] bottom-[0%]',
    sheenDuration: '12s',
    sheenDelay: '-4.5s',
  },
  {
    angle: '205deg',
    flowClass: 'midnight-flow-b',
    bgDuration: '15s',
    bgDelay: '-7s',
    bgDirection: 'reverse',
    waveAClass: 'midnight-wave-1',
    waveADuration: '12.5s',
    waveADelay: '-3.5s',
    waveADirection: 'reverse',
    waveAPos: '-top-[16%] left-[12%]',
    waveBClass: 'midnight-wave-2',
    waveBDuration: '14s',
    waveBDelay: '-8s',
    waveBDirection: 'normal',
    waveBPos: 'right-[6%] -bottom-[14%]',
    sheenDuration: '14s',
    sheenDelay: '-1s',
  },
  {
    angle: '140deg',
    flowClass: 'midnight-flow-c',
    bgDuration: '11.5s',
    bgDelay: '-2.5s',
    bgDirection: 'normal',
    waveAClass: 'midnight-wave-2',
    waveADuration: '13.5s',
    waveADelay: '-7s',
    waveADirection: 'normal',
    waveAPos: 'top-[-12%] -right-[6%]',
    waveBClass: 'midnight-wave-3',
    waveBDuration: '16s',
    waveBDelay: '-3s',
    waveBDirection: 'reverse',
    waveBPos: '-left-[2%] bottom-[-16%]',
    sheenDuration: '10.8s',
    sheenDelay: '-5.5s',
  },
  {
    angle: '175deg',
    flowClass: 'midnight-flow-a',
    bgDuration: '13.5s',
    bgDelay: '-6s',
    bgDirection: 'reverse',
    waveAClass: 'midnight-wave-3',
    waveADuration: '14s',
    waveADelay: '-4.5s',
    waveADirection: 'reverse',
    waveAPos: '-top-[20%] left-[0%]',
    waveBClass: 'midnight-wave-1',
    waveBDuration: '15s',
    waveBDelay: '-9s',
    waveBDirection: 'normal',
    waveBPos: 'right-[-2%] -bottom-[12%]',
    sheenDuration: '12.6s',
    sheenDelay: '-8s',
  },
];

function ServiceGlyph({ kind }: { kind: ServiceItem['glyph'] }) {
  const iconStyle: CSSProperties = { color: MIDNIGHT_PURPLE.accentText };
  const colorClass = 'h-10 w-10 drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)]';

  switch (kind) {
    case 'layout':
      return (
        <svg viewBox="0 0 48 48" className={colorClass} style={iconStyle} fill="none" aria-hidden="true">
          <rect x="6" y="8" width="36" height="32" rx="3" stroke="currentColor" strokeWidth="1.65" />
          <line x1="6" y1="16" x2="42" y2="16" stroke="currentColor" strokeWidth="1.4" opacity="0.65" />
          <rect x="11" y="21" width="12" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.4" opacity="0.75" />
          <line x1="27" y1="24" x2="37" y2="24" stroke="currentColor" strokeWidth="1.4" />
          <line x1="27" y1="29" x2="35" y2="29" stroke="currentColor" strokeWidth="1.4" opacity="0.65" />
        </svg>
      );
    case 'film':
      return (
        <svg viewBox="0 0 48 48" className={colorClass} style={iconStyle} fill="none" aria-hidden="true">
          <rect x="7" y="10" width="34" height="28" rx="3" stroke="currentColor" strokeWidth="1.65" />
          <polygon points="21,18 31,24 21,30" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
        </svg>
      );
    case 'pen':
      return (
        <svg viewBox="0 0 48 48" className={colorClass} style={iconStyle} fill="none" aria-hidden="true">
          <path d="M10 38L16 20L30 6L42 18L28 32L10 38Z" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
          <line x1="16" y1="20" x2="28" y2="32" stroke="currentColor" strokeWidth="1.4" opacity="0.65" />
          <circle cx="24" cy="24" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'grid':
      return (
        <svg viewBox="0 0 48 48" className={colorClass} style={iconStyle} fill="none" aria-hidden="true">
          <rect x="8" y="8" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="1.65" />
          <rect x="27" y="8" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="1.65" opacity="0.65" />
          <rect x="8" y="27" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="1.65" opacity="0.65" />
          <rect x="27" y="27" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="1.65" />
        </svg>
      );
    case 'brand':
      return (
        <svg viewBox="0 0 48 48" className={colorClass} style={iconStyle} fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="16" stroke="currentColor" strokeWidth="1.65" />
          <line x1="24" y1="8" x2="24" y2="40" stroke="currentColor" strokeWidth="1.4" opacity="0.55" />
          <line x1="8" y1="24" x2="40" y2="24" stroke="currentColor" strokeWidth="1.4" opacity="0.55" />
          <circle cx="24" cy="24" r="5" fill="currentColor" />
        </svg>
      );
    case 'spark':
      return (
        <svg viewBox="0 0 48 48" className={colorClass} style={iconStyle} fill="none" aria-hidden="true">
          <polygon points="24,6 28,20 42,24 28,28 24,42 20,28 6,24 20,20" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
        </svg>
      );
  }
}

function MidnightPurpleBackdrop({
  variant,
  isBack = false,
}: {
  variant: MidnightFlowVariant;
  isBack?: boolean;
}) {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
      aria-hidden="true"
    >
      {/* Continuously flowing Midnight Purple (#171321) base liquid gradient */}
      <div
        className={`midnight-card-bg ${variant.flowClass} absolute inset-0 transition-[filter] duration-500 ${
          isBack
            ? 'brightness-[0.88] group-hover:brightness-[1.02]'
            : 'brightness-[0.98] group-hover:brightness-[1.12]'
        }`}
        style={{
          backgroundImage: `linear-gradient(${variant.angle}, ${MIDNIGHT_PURPLE.base} 0%, ${MIDNIGHT_PURPLE.base} 20%, ${MIDNIGHT_PURPLE.deep} 38%, ${MIDNIGHT_PURPLE.muted} 54%, ${MIDNIGHT_PURPLE.soft} 64%, ${MIDNIGHT_PURPLE.deep} 80%, ${MIDNIGHT_PURPLE.base} 100%)`,
          animationDuration: variant.bgDuration,
          animationDelay: variant.bgDelay,
          animationDirection: variant.bgDirection,
        }}
      />

      {/* First subtle Muted Purple aurora wave */}
      <div
        className={`${variant.waveAClass} ${variant.waveAPos} absolute h-[78%] w-[88%] rounded-full blur-[28px] mix-blend-screen`}
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(102,80,128,0.62) 0%, rgba(68,49,95,0.38) 48%, transparent 76%)',
          animationDuration: variant.waveADuration,
          animationDelay: variant.waveADelay,
          animationDirection: variant.waveADirection,
        }}
      />

      {/* Second soft Deep-to-Soft Purple liquid wave */}
      <div
        className={`${variant.waveBClass} ${variant.waveBPos} absolute h-[74%] w-[84%] rounded-full blur-[26px] mix-blend-screen`}
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(102,80,128,0.5) 0%, rgba(41,33,61,0.36) 46%, transparent 75%)',
          animationDuration: variant.waveBDuration,
          animationDelay: variant.waveBDelay,
          animationDirection: variant.waveBDirection,
        }}
      />

      {/* Very subtle Soft Purple sheen drifting across the surface */}
      <div
        className="midnight-sheen absolute inset-y-[-20%] left-0 w-[42%]"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(162,146,184,0.2) 50%, transparent 100%)',
          animationDuration: variant.sheenDuration,
          animationDelay: variant.sheenDelay,
        }}
      />

      {/* Dark Midnight Purple vignette keeping cards comfortable on the eyes and text sharp */}
      <div
        className="absolute inset-0"
        style={{
          background: isBack
            ? 'linear-gradient(160deg, rgba(23,19,33,0.44) 0%, rgba(16,13,24,0.64) 100%)'
            : 'linear-gradient(170deg, rgba(23,19,33,0.24) 0%, rgba(23,19,33,0.12) 45%, rgba(16,13,24,0.54) 100%)',
        }}
      />

      {/* Delicate muted purple specular top hairline */}
      <div
        className="absolute inset-x-0 top-0 h-[1px] opacity-55 transition-opacity duration-500 group-hover:opacity-90"
        style={{
          background:
            'linear-gradient(90deg, transparent 10%, rgba(162,146,184,0.42) 50%, transparent 90%)',
        }}
      />
    </div>
  );
}

function ServiceCard3D({
  service,
  variant,
}: {
  service: ServiceItem;
  variant: MidnightFlowVariant;
}) {
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handleMouseMove = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 11,
      ry: (px - 0.5) * 13,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  const tiltStyle =
    !flipped && tilt.active
      ? {
          transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
          transition: 'transform 100ms ease-out',
        }
      : undefined;

  return (
    <div className="ability-scene h-[350px]">
      <button
        type="button"
        onClick={() => setFlipped((prev) => !prev)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        aria-pressed={flipped}
        aria-label={`${service.title}. ${flipped ? 'Showing included items. Click to flip back.' : 'Click to inspect included services and details.'}`}
        className="group relative h-full w-full text-left cursor-pointer"
      >
        <div
          className="ability-card-inner relative h-full w-full"
          data-flipped={flipped}
          style={tiltStyle}
        >
          {/* Front Face — Final Midnight Purple (#171321) */}
          <div className="ability-face absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border border-[#A292B8]/16 p-7 shadow-[0_14px_36px_rgba(10,8,16,0.42),0_0_20px_rgba(41,33,61,0.22)] transition-all duration-500 group-hover:border-[#A292B8]/32 group-hover:shadow-[0_18px_46px_rgba(10,8,16,0.52),0_0_32px_rgba(102,80,128,0.28)]">
            <MidnightPurpleBackdrop variant={variant} />

            {/* Subtle purple ambient light following cursor */}
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: tilt.active ? 1 : 0,
                background: `radial-gradient(280px circle at ${tilt.gx}% ${tilt.gy}%, rgba(162, 146, 184, 0.12), transparent 65%)`,
              }}
              aria-hidden="true"
            />

            <div className="relative z-10 flex items-start justify-between">
              <div>
                <span
                  className="font-mono text-[12px] font-medium tabular-nums"
                  style={{ color: MIDNIGHT_PURPLE.accentText }}
                >
                  {service.index}
                </span>
                <p className="mt-1 text-[12px] font-medium text-[#ECE8F2]/72">
                  {service.shortLabel}
                </p>
              </div>
              <ServiceGlyph kind={service.glyph} />
            </div>

            <div className="relative z-10">
              <h3 className="text-[22px] font-semibold leading-[1.2] tracking-[-0.015em] text-[#F5F2F8]">
                {service.title}
              </h3>
              <p className="mt-2.5 text-[14px] leading-[1.6] text-[#E6E0EE]/80">
                {service.description}
              </p>

              <div className="mt-5 flex items-center justify-between border-t border-[#A292B8]/16 pt-3.5 text-[12px] font-medium">
                <span className="text-[#E6E0EE]/70">
                  {service.offerings.length} focus areas
                </span>
                <span
                  className="inline-flex items-center gap-1.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  style={{ color: MIDNIGHT_PURPLE.accentText }}
                >
                  Flip card
                  <RotateCw
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-45"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </div>
          </div>

          {/* Back Face — Matching Continuous Midnight Purple (#171321) */}
          <div className="ability-face ability-face-back absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border border-[#A292B8]/22 p-7 text-[#F5F2F8] shadow-[0_18px_44px_rgba(10,8,16,0.48),0_0_24px_rgba(41,33,61,0.28)] transition-all duration-500 group-hover:border-[#A292B8]/38 group-hover:shadow-[0_22px_52px_rgba(10,8,16,0.56),0_0_34px_rgba(102,80,128,0.34)]">
            <MidnightPurpleBackdrop variant={variant} isBack />

            <div className="relative z-10 flex items-start justify-between gap-4">
              <div>
                <span
                  className="font-mono text-[12px] tabular-nums"
                  style={{ color: MIDNIGHT_PURPLE.accentText }}
                >
                  {service.index} &middot; Included
                </span>
                <h3 className="mt-1 text-[19px] font-semibold tracking-tight text-[#F5F2F8]">
                  {service.title}
                </h3>
              </div>
              <RotateCw
                className="h-4 w-4 shrink-0"
                style={{ color: MIDNIGHT_PURPLE.accentText }}
                aria-hidden="true"
              />
            </div>

            <ul className="relative z-10 space-y-2 text-[14px] text-[#F5F2F8]/90">
              {service.offerings.map((item) => (
                <li key={item} className="flex items-baseline gap-2.5">
                  <span style={{ color: MIDNIGHT_PURPLE.accentText }} aria-hidden="true">
                    &mdash;
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="relative z-10 space-y-1.5 border-t border-[#A292B8]/16 pt-4 text-[12px] text-[#E6E0EE]/76">
              <p>
                <span className="font-medium text-[#F5F2F8]">Timeline:</span> {service.timelineNote}
              </p>
              <p>
                <span className="font-medium text-[#F5F2F8]">Tools:</span> {service.toolsNote}
              </p>
            </div>
          </div>
        </div>
      </button>
    </div>
  );
}

export default function AbilityCardsSection() {
  return (
    <section
      id="services"
      className="border-b border-[#1C1917]/12 bg-[#E8E4E0] py-20 transition-colors duration-300 dark:border-[#F0ECE6]/10 dark:bg-[#161514] md:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-6 md:px-10">
        <RevealBlock>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-[13px] font-medium text-[#A4552C] dark:text-[#D47E50]">
                02. Services &amp; Capabilities
              </p>
              <h2 className="mt-3 text-[clamp(1.9rem,3vw,2.75rem)] font-semibold leading-[1.1] tracking-[-0.025em] text-[#1C1917] dark:text-[#F0ECE6]">
                Six creative disciplines built to move brands forward.
              </h2>
            </div>

            <p className="max-w-sm text-[14px] leading-[1.6] text-[#5C544D] dark:text-[#B0A79E]">
              Hover each card to tilt and intensify the glow, or click any card to flip it over
              for the full breakdown of what&apos;s included.
            </p>
          </div>
        </RevealBlock>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service, idx) => (
            <RevealBlock key={service.id} delayMs={idx * 45}>
              <ServiceCard3D
                service={service}
                variant={MIDNIGHT_FLOW_VARIANTS[idx % MIDNIGHT_FLOW_VARIANTS.length]}
              />
            </RevealBlock>
          ))}
        </div>
      </div>
    </section>
  );
}
