import { useState, type MouseEvent } from 'react';
import { RotateCw } from 'lucide-react';
import { SERVICES, type ServiceItem } from '../data/portfolioData';
import RevealBlock from './RevealBlock';

function ServiceGlyph({ kind }: { kind: ServiceItem['glyph'] }) {
  const colorClass = 'h-10 w-10 text-[#A4552C] dark:text-[#D47E50]';
  switch (kind) {
    case 'layout':
      return (
        <svg viewBox="0 0 48 48" className={colorClass} fill="none" aria-hidden="true">
          <rect x="6" y="8" width="36" height="32" rx="3" stroke="currentColor" strokeWidth="1.65" />
          <line x1="6" y1="16" x2="42" y2="16" stroke="currentColor" strokeWidth="1.4" opacity="0.6" />
          <rect x="11" y="21" width="12" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.4" opacity="0.7" />
          <line x1="27" y1="24" x2="37" y2="24" stroke="currentColor" strokeWidth="1.4" />
          <line x1="27" y1="29" x2="35" y2="29" stroke="currentColor" strokeWidth="1.4" opacity="0.6" />
        </svg>
      );
    case 'film':
      return (
        <svg viewBox="0 0 48 48" className={colorClass} fill="none" aria-hidden="true">
          <rect x="7" y="10" width="34" height="28" rx="3" stroke="currentColor" strokeWidth="1.65" />
          <polygon points="21,18 31,24 21,30" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
        </svg>
      );
    case 'pen':
      return (
        <svg viewBox="0 0 48 48" className={colorClass} fill="none" aria-hidden="true">
          <path d="M10 38L16 20L30 6L42 18L28 32L10 38Z" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
          <line x1="16" y1="20" x2="28" y2="32" stroke="currentColor" strokeWidth="1.4" opacity="0.6" />
          <circle cx="24" cy="24" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'grid':
      return (
        <svg viewBox="0 0 48 48" className={colorClass} fill="none" aria-hidden="true">
          <rect x="8" y="8" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="1.65" />
          <rect x="27" y="8" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="1.65" opacity="0.6" />
          <rect x="8" y="27" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="1.65" opacity="0.6" />
          <rect x="27" y="27" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="1.65" />
        </svg>
      );
    case 'brand':
      return (
        <svg viewBox="0 0 48 48" className={colorClass} fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="16" stroke="currentColor" strokeWidth="1.65" />
          <line x1="24" y1="8" x2="24" y2="40" stroke="currentColor" strokeWidth="1.4" opacity="0.5" />
          <line x1="8" y1="24" x2="40" y2="24" stroke="currentColor" strokeWidth="1.4" opacity="0.5" />
          <circle cx="24" cy="24" r="5" fill="currentColor" />
        </svg>
      );
    case 'spark':
      return (
        <svg viewBox="0 0 48 48" className={colorClass} fill="none" aria-hidden="true">
          <polygon points="24,6 28,20 42,24 28,28 24,42 20,28 6,24 20,20" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
        </svg>
      );
  }
}

function ServiceCard3D({ service }: { service: ServiceItem }) {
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
          {/* Front Face */}
          <div className="ability-face absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border border-[#1C1917]/12 bg-[#F2EFEA] p-7 transition-colors group-hover:border-[#A4552C]/50 dark:border-[#F0ECE6]/12 dark:bg-[#1D1B1A] dark:group-hover:border-[#D47E50]/55">
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-200"
              style={{
                opacity: tilt.active ? 1 : 0,
                background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(164, 85, 44, 0.14), transparent 62%)`,
              }}
              aria-hidden="true"
            />

            <div className="relative z-10 flex items-start justify-between">
              <div>
                <span className="font-mono text-[12px] tabular-nums text-[#A4552C] dark:text-[#D47E50]">
                  {service.index}
                </span>
                <p className="mt-1 text-[12px] text-[#5C544D] dark:text-[#B0A79E]">
                  {service.shortLabel}
                </p>
              </div>
              <ServiceGlyph kind={service.glyph} />
            </div>

            <div className="relative z-10">
              <h3 className="text-[22px] font-semibold leading-[1.2] tracking-[-0.015em] text-[#1C1917] dark:text-[#F0ECE6]">
                {service.title}
              </h3>
              <p className="mt-2.5 text-[14px] leading-[1.6] text-[#5C544D] dark:text-[#B0A79E]">
                {service.description}
              </p>

              <div className="mt-5 flex items-center justify-between border-t border-[#1C1917]/10 pt-3.5 text-[12px] font-medium dark:border-[#F0ECE6]/10">
                <span className="text-[#5C544D] dark:text-[#B0A79E]">
                  {service.offerings.length} focus areas
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#1C1917] transition-colors group-hover:text-[#A4552C] dark:text-[#F0ECE6] dark:group-hover:text-[#D47E50]">
                  Flip card
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </div>
          </div>

          {/* Back Face */}
          <div className="ability-face ability-face-back absolute inset-0 flex flex-col justify-between rounded-2xl border border-[#1C1917]/12 bg-[#1C1917] p-7 text-[#F2EFEA] dark:border-[#D47E50]/45 dark:bg-[#262320]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-[12px] tabular-nums text-[#E8E4E0]/65">
                  {service.index} &middot; Included
                </span>
                <h3 className="mt-1 text-[19px] font-semibold tracking-tight text-[#F2EFEA]">
                  {service.title}
                </h3>
              </div>
              <RotateCw className="h-4 w-4 shrink-0 text-[#E8E4E0]/75" aria-hidden="true" />
            </div>

            <ul className="space-y-2 text-[14px] text-[#F2EFEA]/90">
              {service.offerings.map((item) => (
                <li key={item} className="flex items-baseline gap-2.5">
                  <span className="text-[#D47E50]" aria-hidden="true">&mdash;</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="space-y-1.5 border-t border-[#F2EFEA]/15 pt-4 text-[12px] text-[#E8E4E0]/75">
              <p>
                <span className="text-[#F2EFEA]">Timeline:</span> {service.timelineNote}
              </p>
              <p>
                <span className="text-[#F2EFEA]">Tools:</span> {service.toolsNote}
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
              Hover each card to feel its perspective plane, or click any card to flip it over for
              the full breakdown of what&apos;s included.
            </p>
          </div>
        </RevealBlock>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service, idx) => (
            <RevealBlock key={service.id} delayMs={idx * 45}>
              <ServiceCard3D service={service} />
            </RevealBlock>
          ))}
        </div>
      </div>
    </section>
  );
}
