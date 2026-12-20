import { useEffect, useRef, useState } from 'react';
import { ArrowDownRight, ArrowRight, ImagePlus, X } from 'lucide-react';
import { BRAND, DOOR_ITEMS, FOUNDERS, STATS, type DoorItem } from '../data/portfolioData';
import { DEFAULT_SITE_CONFIG, type SiteConfigData } from '../types/cms';
import PortraitColorReveal from './PortraitColorReveal';

interface DoorWallHeroProps {
  founderPhotos: Record<string, string>;
  onUploadPhoto: (founderId: string, file: File) => void;
  onOpenHire: () => void;
  siteConfig?: SiteConfigData;
}

export default function DoorWallHero({
  founderPhotos,
  onUploadPhoto,
  onOpenHire,
  siteConfig = DEFAULT_SITE_CONFIG,
}: DoorWallHeroProps) {
  const [hoveredDoorId, setHoveredDoorId] = useState<string | null>(null);
  const [pinnedDoorId, setPinnedDoorId] = useState<string | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const doorWallRef = useRef<HTMLDivElement | null>(null);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const activeDoorId = pinnedDoorId ?? hoveredDoorId;
  const activeDoor = DOOR_ITEMS.find((door) => door.id === activeDoorId) ?? null;

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setHoveredDoorId(null);
        setPinnedDoorId(null);
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (doorWallRef.current && !doorWallRef.current.contains(event.target as Node)) {
        setPinnedDoorId(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      clearCloseTimer();
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleDoorEnter = (doorId: string) => {
    clearCloseTimer();
    setHoveredDoorId(doorId);
  };

  const handleDoorLeave = () => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setHoveredDoorId(null);
    }, 150);
  };

  const handleDoorClick = (door: DoorItem) => {
    clearCloseTimer();
    setPinnedDoorId((current) => (current === door.id ? null : door.id));
  };

  const handleClosePreview = () => {
    clearCloseTimer();
    setPinnedDoorId(null);
    setHoveredDoorId(null);
  };

  const handleEnterDoor = (door: DoorItem) => {
    handleClosePreview();
    const section = document.getElementById(door.target);
    if (section) {
      setTimeout(() => {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 90);
    } else if (door.target === 'contact') {
      setTimeout(() => {
        onOpenHire();
      }, 90);
    }
  };

  return (
    <section
      id="top"
      className="relative overflow-x-clip border-b border-[#1C1917]/12 bg-[#E8E4E0] transition-colors duration-300 dark:border-[#F0ECE6]/10 dark:bg-[#161514]"
    >
      <div className="mx-auto max-w-[1280px] px-4 pt-10 pb-16 sm:px-6 md:px-10 md:pt-14 md:pb-20">
        {/* Top Hero Split: Onest Headline left, Interactive B&W-to-Color Founder Portraits right */}
        <div className="grid grid-cols-1 items-end gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Typographic Anchor */}
          <div className="flex flex-col justify-between pb-2 lg:col-span-5 lg:pb-6">
            <div>
              <p className="animate-hero-enter mb-6 text-[13px] font-medium text-[#5C544D] dark:text-[#B0A79E]">
                {siteConfig.location} &middot; Creative Design, Video &amp; Web Duo
              </p>

              <h1 className="animate-hero-enter-delay-1 text-[clamp(2.5rem,4.7vw,4.25rem)] font-semibold leading-[1.04] tracking-[-0.03em] text-[#1C1917] dark:text-[#F0ECE6]">
                We Design.
                <br />
                We Create.
                <br />
                <span className="text-[#A4552C] dark:text-[#D47E50]">We Make It Happen.</span>
              </h1>

              <p className="animate-hero-enter-delay-2 mt-6 max-w-[44ch] text-[16px] leading-[1.68] text-[#5C544D] dark:text-[#B0A79E]">
                {siteConfig.intro}
              </p>

              <div className="animate-hero-enter-delay-2 mt-9 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={onOpenHire}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-md bg-[#1C1917] px-6 py-2.5 text-[15px] font-medium text-[#F7F4F0] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#A4552C] dark:bg-[#F0ECE6] dark:text-[#161514] dark:hover:bg-[#D47E50] dark:hover:text-[#141210] cursor-pointer"
                >
                  Hire Us
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <a
                  href="#work"
                  className="inline-flex min-h-[46px] items-center gap-2 border-b border-[#1C1917]/35 px-1 py-2 text-[15px] font-medium text-[#1C1917] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#A4552C] hover:text-[#A4552C] dark:border-[#F0ECE6]/35 dark:text-[#F0ECE6] dark:hover:border-[#D47E50] dark:hover:text-[#D47E50]"
                >
                  View Projects
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="mt-10 border-t border-[#1C1917]/12 pt-5 text-[13px] text-[#5C544D] dark:border-[#F0ECE6]/12 dark:text-[#B0A79E]">
              {siteConfig.availability}
            </div>
          </div>

          {/* Right: 2-Column Founder Portraits with Independent B&W-to-Color Reveal */}
          <div className="lg:col-span-7">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {FOUNDERS.map((founder, idx) => {
                const portraitSrc = founderPhotos[founder.id] || founder.image;

                return (
                  <article
                    key={founder.id}
                    className={`group flex flex-col overflow-hidden rounded-2xl border border-[#1C1917]/12 bg-[#F2EFEA] p-4 transition-colors duration-300 dark:border-[#F0ECE6]/12 dark:bg-[#1D1B1A] ${
                      idx === 0 ? 'animate-hero-enter-delay-1' : 'animate-hero-enter-delay-2'
                    }`}
                  >
                    <input
                      ref={(el) => {
                        fileInputRefs.current[founder.id] = el;
                      }}
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) onUploadPhoto(founder.id, file);
                      }}
                    />

                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#DFD9D2]/50 dark:bg-[#24211F]">
                      <PortraitColorReveal
                        src={portraitSrc}
                        alt={founder.imageAlt}
                        fit="cover"
                        objectPosition="top"
                        brushRadius={98}
                      />

                      <button
                        type="button"
                        onClick={() => fileInputRefs.current[founder.id]?.click()}
                        className="absolute right-3 bottom-3 z-20 inline-flex items-center gap-1.5 rounded-md bg-[#1C1917]/75 px-2.5 py-1.5 text-[11px] font-medium text-[#F7F4F0] opacity-0 backdrop-blur-sm transition-opacity duration-200 hover:bg-[#A4552C] focus-visible:opacity-100 group-hover:opacity-100 cursor-pointer"
                      >
                        <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                        Change Photo
                      </button>
                    </div>

                    <div className="mt-4 flex items-start justify-between gap-3 px-1 pb-1">
                      <div>
                        <p className="text-[16px] font-semibold tracking-tight text-[#1C1917] dark:text-[#F0ECE6]">
                          {founder.name}
                        </p>
                        <p className="mt-0.5 text-[13px] font-medium text-[#A4552C] dark:text-[#D47E50]">
                          {founder.role}
                        </p>
                      </div>
                      <span className="font-mono text-[12px] tabular-nums text-[#5C544D] dark:text-[#B0A79E]">
                        {founder.index}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
            <p className="mt-3 text-right text-[12px] text-[#5C544D] dark:text-[#B0A79E]">
              Hover or drag across either portrait to reveal color
            </p>
          </div>
        </div>

        {/* Full-Viewport Heavy Background Blur (85-90%) when a Door Preview is Active */}
        <div
          aria-hidden="true"
          onClick={pinnedDoorId ? handleClosePreview : undefined}
          className={`fixed inset-0 z-[55] transition-[opacity,backdrop-filter,background-color] ease-out ${
            activeDoorId
              ? 'duration-300 opacity-100 backdrop-blur-[28px] bg-[#E8E4E0]/58 dark:bg-[#0D0C0B]/64'
              : 'duration-[240ms] opacity-0 backdrop-blur-0 bg-[#E8E4E0]/0 dark:bg-[#0D0C0B]/0'
          } ${pinnedDoorId ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'}`}
        />

        {/* Full-Width Signature 4-Door Tall Architectural Wall with Connected Side Preview */}
        <div
          ref={doorWallRef}
          className="relative mt-16 overflow-x-clip rounded-2xl border border-[#1C1917]/10 bg-[#DFD9D2]/85 px-4 pt-7 pb-0 transition-colors duration-300 dark:border-[#F0ECE6]/10 dark:bg-[#22201E] sm:mt-20 sm:px-10 sm:pt-12 lg:overflow-visible lg:px-14"
          aria-label="Interactive CutCodeCreate.pk room navigation"
          onMouseLeave={handleDoorLeave}
        >
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-56 rounded-t-2xl opacity-60 dark:opacity-15"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0) 100%)',
            }}
            aria-hidden="true"
          />

          <div className="relative mb-6 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5C544D] dark:text-[#B0A79E] sm:mb-10 sm:text-[12px]">
            <span>The Door Wall</span>
            <span>Hover or click a door to preview inside</span>
          </div>

          <div className="relative grid grid-cols-2 items-end gap-x-4 gap-y-7 sm:grid-cols-2 sm:gap-10 lg:grid-cols-4 lg:gap-12">
            {DOOR_ITEMS.map((door, idx) => {
              const isOpen = activeDoorId === door.id;
              const isDimmed = activeDoorId !== null && !isOpen;
              const openToRight = idx < 2;

              return (
                <div
                  key={door.id}
                  className={`relative mx-auto w-full max-w-[144px] min-[390px]:max-w-[158px] sm:max-w-[232px] transition-opacity ${
                    activeDoorId ? 'duration-300' : 'duration-[240ms]'
                  } ${
                    isOpen ? 'z-[60]' : 'z-10'
                  } ${isDimmed ? 'opacity-45 lg:opacity-35' : 'opacity-100'}`}
                  onMouseEnter={() => handleDoorEnter(door.id)}
                >
                  <div
                    className="pointer-events-none absolute -inset-x-2 -top-3 bottom-3 rounded-t-full opacity-55 blur-xl dark:opacity-15 sm:-inset-x-5 sm:-top-6 sm:bottom-6"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 35%, rgba(255,252,247,0.9), transparent 72%)',
                    }}
                    aria-hidden="true"
                  />

                  <div className="relative rounded-t-full border-[4px] border-b-0 border-[#F6F3EE] bg-[#EAE5DF] p-[4px] pb-0 shadow-[0_-4px_24px_rgba(28,25,23,0.09)] transition-colors duration-300 dark:border-[#34312E] dark:bg-[#191716] dark:shadow-[0_-4px_24px_rgba(0,0,0,0.5)] sm:border-[6px] sm:border-b-0 sm:p-[6px] sm:pb-0">
                    <button
                      type="button"
                      data-open={isOpen}
                      aria-expanded={isOpen}
                      aria-controls={`preview-${door.id}`}
                      onClick={() => handleDoorClick(door)}
                      onFocus={() => handleDoorEnter(door.id)}
                      aria-label={`Preview ${door.label}: ${door.summary}`}
                      className="door-frame door-perspective group relative flex h-[218px] w-full flex-col overflow-hidden rounded-t-full bg-[#1C1917]/20 text-left cursor-pointer min-[390px]:h-[240px] sm:h-[395px] lg:h-[440px]"
                    >
                      <div
                        className="absolute inset-0 flex flex-col justify-between p-3 pb-4 sm:p-5 sm:pb-7"
                        style={{
                          background: `linear-gradient(160deg, ${door.interiorGlow} 0%, #1F1B18 100%)`,
                        }}
                      >
                        <span className="mt-6 font-mono text-[10px] tabular-nums text-[#F7F4F0]/90 sm:mt-10 sm:text-[11px]">
                          {door.room}
                        </span>
                        <div>
                          <p className="text-[10px] leading-[1.35] text-[#F7F4F0]/80 sm:text-[12px] sm:leading-[1.4]">
                            {door.summary}
                          </p>
                          <p className="mt-1.5 text-[11px] font-semibold text-[#F7F4F0] sm:mt-2 sm:text-[13px]">
                            Preview &rarr;
                          </p>
                        </div>
                      </div>

                      <div
                        className="door-leaf door-fluted relative z-10 flex h-full w-full flex-col justify-between rounded-t-full border border-black/25 px-2.5 pt-11 pb-3 shadow-[inset_0_0_28px_rgba(0,0,0,0.24)] sm:px-4 sm:pt-24 sm:pb-6 lg:pt-28"
                        style={{ backgroundColor: door.surface }}
                      >
                        <div
                          className="relative mx-auto flex w-[90%] items-center justify-center rounded-[2px] border border-[#6E5322]/65 px-1.5 py-1.5 text-center shadow-[0_3px_8px_rgba(0,0,0,0.42)] sm:w-[84%] sm:px-2.5 sm:py-3"
                          style={{
                            background:
                              'linear-gradient(135deg, #F2DD9E 0%, #C69E4B 48%, #9B742B 100%)',
                          }}
                        >
                          <span
                            className="absolute top-1/2 left-1 h-[3px] w-[3px] -translate-y-1/2 rounded-full bg-[#6E5322]/70 sm:left-1.5 sm:h-[4px] sm:w-[4px]"
                            aria-hidden="true"
                          />
                          <span className="text-[10px] font-bold leading-tight tracking-[0.04em] text-[#2A1D08] uppercase sm:text-[13px] sm:tracking-[0.05em]">
                            {door.label}
                          </span>
                          <span
                            className="absolute top-1/2 right-1 h-[3px] w-[3px] -translate-y-1/2 rounded-full bg-[#6E5322]/70 sm:right-1.5 sm:h-[4px] sm:w-[4px]"
                            aria-hidden="true"
                          />
                        </div>

                        <div className="my-auto flex flex-col items-end pr-1 pt-3 sm:pr-2 sm:pt-12">
                          <div className="flex items-center">
                            <span
                              className="h-[5px] w-6 -mr-1 rounded-l-full shadow-[0_3px_5px_rgba(0,0,0,0.45)] sm:h-[7px] sm:w-9"
                              style={{
                                background:
                                  'linear-gradient(180deg, #F7E4AC 0%, #C69E4B 55%, #7D5E23 100%)',
                              }}
                              aria-hidden="true"
                            />
                            <span
                              className="h-3 w-3 rounded-full border border-[#6E5322]/75 shadow-[0_3px_6px_rgba(0,0,0,0.45)] sm:h-4 sm:w-4"
                              style={{
                                background:
                                  'radial-gradient(circle at 35% 35%, #F7E4AC 0%, #C19A4B 60%, #6D501D 100%)',
                              }}
                              aria-hidden="true"
                            />
                          </div>
                          <span
                            className="mt-2 mr-[2.5px] flex h-4 w-2 items-center justify-center rounded-full border border-[#6E5322]/75 shadow-[0_2px_4px_rgba(0,0,0,0.4)] sm:mt-3 sm:mr-[3.5px] sm:h-6 sm:w-2.5"
                            style={{
                              background:
                                'linear-gradient(180deg, #EAD086 0%, #A98236 100%)',
                            }}
                            aria-hidden="true"
                          >
                            <span className="h-2 w-[1.5px] rounded-full bg-[#241908] sm:h-3 sm:w-[2px]" />
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-[9px] text-[#F5F2EE]/72 sm:text-[11px]">
                          <span className="font-mono tabular-nums">{door.index}</span>
                          <span className="text-[9px] sm:text-[10px]">{door.room}</span>
                        </div>
                      </div>
                    </button>
                  </div>

                  {/* Subtle architectural ledge under the top row doors on mobile/tablet 2x2 grid */}
                  {idx < 2 && (
                    <div
                      className="relative -mx-1 h-[6px] rounded-[2px] border-t border-[#ECE7E1] bg-gradient-to-b from-[#F5F2EE] to-[#D8D2C9] shadow-[0_3px_8px_rgba(28,25,23,0.1)] dark:border-[#3A3632] dark:from-[#2E2B28] dark:to-[#1E1C1A] lg:hidden"
                      aria-hidden="true"
                    />
                  )}

                  {/* Connected Desktop Side Preview Panel */}
                  {isOpen && (
                    <aside
                      id={`preview-${door.id}`}
                      role="region"
                      aria-label={`${door.label} room preview`}
                      onMouseEnter={() => handleDoorEnter(door.id)}
                      onMouseLeave={handleDoorLeave}
                      className={`hidden lg:flex absolute top-1/2 z-[70] w-[340px] -translate-y-1/2 flex-col rounded-2xl border border-[#1C1917]/14 bg-[#F7F4F0]/98 p-6 shadow-[0_28px_72px_rgba(28,25,23,0.28)] backdrop-blur-md transition-colors dark:border-[#F0ECE6]/16 dark:bg-[#1A1817]/98 dark:shadow-[0_30px_76px_rgba(0,0,0,0.72)] xl:w-[372px] xl:p-7 ${
                        openToRight
                          ? 'left-[calc(100%+20px)] animate-door-preview-right'
                          : 'right-[calc(100%+20px)] animate-door-preview-left'
                      }`}
                    >
                      {/* Invisible hover bridge across the gap so cursor moves smoothly into the panel */}
                      <span
                        className={`absolute inset-y-0 w-[24px] ${
                          openToRight ? '-left-[24px]' : '-right-[24px]'
                        }`}
                        aria-hidden="true"
                      />

                      {/* Subtle ambient glow spilling from the doorway */}
                      <div
                        className="pointer-events-none absolute inset-0 rounded-2xl opacity-18 dark:opacity-26"
                        style={{
                          background: `radial-gradient(circle at ${openToRight ? '0% 20%' : '100% 20%'}, ${door.interiorGlow} 0%, transparent 62%)`,
                        }}
                        aria-hidden="true"
                      />

                      {/* Door color accent rail along the connected edge */}
                      <span
                        className={`pointer-events-none absolute inset-y-6 w-[3.5px] rounded-full ${
                          openToRight ? 'left-0' : 'right-0'
                        }`}
                        style={{ backgroundColor: door.surface }}
                        aria-hidden="true"
                      />

                      {/* Directional pointer bridging panel to its door arch */}
                      <span
                        className={`pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 rotate-45 border-[#1C1917]/14 bg-[#F7F4F0] dark:border-[#F0ECE6]/16 dark:bg-[#1A1817] ${
                          openToRight
                            ? '-left-[8px] border-b border-l'
                            : '-right-[8px] border-t border-r'
                        }`}
                        aria-hidden="true"
                      />

                      <div className="relative flex items-start justify-between gap-4">
                        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#A4552C] dark:text-[#D47E50]">
                          Door {door.index} &middot; {door.room}
                        </span>
                        {pinnedDoorId === door.id && (
                          <button
                            type="button"
                            onClick={handleClosePreview}
                            aria-label="Close door preview"
                            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#1C1917]/12 text-[#5C544D] transition-colors hover:bg-[#1C1917]/8 hover:text-[#1C1917] dark:border-[#F0ECE6]/14 dark:text-[#B0A79E] dark:hover:bg-[#F0ECE6]/10 dark:hover:text-[#F0ECE6] cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>

                      <h3 className="relative mt-2.5 text-[28px] font-semibold leading-[1.08] tracking-[-0.025em] text-[#1C1917] dark:text-[#F0ECE6]">
                        {door.previewHeading}
                      </h3>

                      <p className="relative mt-2 text-[14px] leading-[1.55] text-[#5C544D] dark:text-[#B0A79E]">
                        {door.tagline}
                      </p>

                      <ul className="relative mt-5 space-y-2.5 border-t border-[#1C1917]/10 pt-4 text-[13px] leading-[1.45] text-[#1C1917]/90 dark:border-[#F0ECE6]/10 dark:text-[#F0ECE6]/88">
                        {door.highlights.map((item) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <span
                              className="mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full ring-2 ring-[#F7F4F0] dark:ring-[#D47E50]/40"
                              style={{ backgroundColor: door.surface }}
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      <button
                        type="button"
                        onClick={() => handleEnterDoor(door)}
                        className="relative mt-6 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#1C1917] px-5 py-2.5 text-[14px] font-semibold text-[#F7F4F0] transition-colors duration-150 hover:bg-[#A4552C] dark:bg-[#F0ECE6] dark:text-[#161514] dark:hover:bg-[#D47E50] dark:hover:text-[#141210] cursor-pointer"
                      >
                        Click to Enter
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </aside>
                  )}
                </div>
              );
            })}
          </div>

          {/* Mobile & Tablet Preview Panel (centered viewport overlay above the blur) */}
          {activeDoor && (
            <div
              onClick={handleClosePreview}
              className="fixed inset-0 z-[70] flex items-center justify-center p-4 lg:hidden"
            >
              <aside
                role="region"
                aria-label={`${activeDoor.label} room preview`}
                onClick={(event) => event.stopPropagation()}
                className="animate-door-preview-up relative w-full max-w-[390px] max-h-[82dvh] overflow-y-auto rounded-2xl border border-[#1C1917]/14 bg-[#F7F4F0] p-6 shadow-[0_28px_72px_rgba(28,25,23,0.34)] dark:border-[#F0ECE6]/16 dark:bg-[#1A1817] dark:shadow-[0_30px_76px_rgba(0,0,0,0.82)]"
              >
                <span
                  className="pointer-events-none absolute inset-x-0 top-0 h-[3.5px]"
                  style={{ backgroundColor: activeDoor.surface }}
                  aria-hidden="true"
                />
                <div className="flex items-start justify-between gap-4">
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#A4552C] dark:text-[#D47E50]">
                    Door {activeDoor.index} &middot; {activeDoor.room}
                  </span>
                  <button
                    type="button"
                    onClick={handleClosePreview}
                    aria-label="Close door preview"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#1C1917]/12 text-[#5C544D] transition-colors hover:text-[#1C1917] dark:border-[#F0ECE6]/14 dark:text-[#B0A79E] dark:hover:text-[#F0ECE6] cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <h3 className="mt-2 text-[26px] font-semibold leading-[1.1] tracking-[-0.025em] text-[#1C1917] dark:text-[#F0ECE6]">
                  {activeDoor.previewHeading}
                </h3>
                <p className="mt-2 text-[14px] leading-[1.55] text-[#5C544D] dark:text-[#B0A79E]">
                  {activeDoor.tagline}
                </p>
                <ul className="mt-5 space-y-2.5 border-t border-[#1C1917]/10 pt-4 text-[13.5px] leading-[1.48] text-[#1C1917]/90 dark:border-[#F0ECE6]/10 dark:text-[#F0ECE6]/88">
                  {activeDoor.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span
                        className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full ring-2 ring-[#F7F4F0] dark:ring-[#D47E50]/40"
                        style={{ backgroundColor: activeDoor.surface }}
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => handleEnterDoor(activeDoor)}
                  className="mt-6 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md bg-[#1C1917] px-5 py-2.5 text-[14px] font-semibold text-[#F7F4F0] transition-colors hover:bg-[#A4552C] dark:bg-[#F0ECE6] dark:text-[#161514] dark:hover:bg-[#D47E50] dark:hover:text-[#141210] cursor-pointer"
                >
                  Click to Enter
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </aside>
            </div>
          )}

          <div
            className="relative -mx-4 h-3.5 overflow-hidden rounded-b-2xl border-t-2 border-[#ECE7E1] bg-gradient-to-b from-[#F5F2EE] to-[#E2DDD6] dark:-mx-4 dark:border-[#3A3632] dark:from-[#2E2B28] dark:to-[#22201E] sm:-mx-10 sm:h-4 sm:dark:-mx-10 lg:-mx-14 lg:dark:-mx-14"
            aria-hidden="true"
          />
        </div>

        {/* Full-width 4-column Stats Strip */}
        <div className="mt-14 grid grid-cols-2 gap-x-8 gap-y-8 border-t border-[#1C1917]/12 pt-10 md:grid-cols-4 dark:border-[#F0ECE6]/10">
          {STATS.map((stat) => {
            const liveValue =
              stat.label === 'Projects Completed'
                ? siteConfig.statProjects
                : stat.label === 'Happy Clients'
                  ? siteConfig.statClients
                  : stat.label === 'Avg. Response Time'
                    ? siteConfig.statResponse
                    : stat.value;

            return (
              <div key={stat.label} className="flex flex-col">
                <span
                  className={`font-mono text-[clamp(1.75rem,2.6vw,2.35rem)] font-medium leading-none tracking-[-0.03em] tabular-nums ${
                    liveValue === '06'
                      ? 'text-[#A4552C] dark:text-[#D47E50]'
                      : 'text-[#1C1917]/75 dark:text-[#F0ECE6]/80'
                  }`}
                >
                  {liveValue}
                </span>
                <span className="mt-3 text-[14px] font-semibold text-[#1C1917] dark:text-[#F0ECE6]">
                  {stat.label}
                </span>
                <span className="mt-1 text-[13px] leading-[1.5] text-[#5C544D] dark:text-[#B0A79E]">
                  {stat.detail}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Subtle architectural marquee divider */}
      <div
        className="marquee-wrapper overflow-hidden border-t border-[#1C1917]/10 bg-[#DFD9D2]/60 py-3.5 transition-colors duration-300 dark:border-[#F0ECE6]/10 dark:bg-[#1D1B1A]"
        aria-hidden="true"
      >
        <div className="marquee-track flex w-max items-center gap-10 whitespace-nowrap text-[13px] font-medium text-[#5C544D] dark:text-[#B0A79E]">
          {[0, 1].map((loop) => (
            <div key={loop} className="flex items-center gap-10">
              <span>{BRAND.name}</span>
              <span className="text-[#A4552C] dark:text-[#D47E50]">&middot;</span>
              <span>Website Design &amp; Development</span>
              <span className="text-[#A4552C] dark:text-[#D47E50]">&middot;</span>
              <span>Graphic Design &amp; Posters</span>
              <span className="text-[#A4552C] dark:text-[#D47E50]">&middot;</span>
              <span>Video Editing &amp; Reels</span>
              <span className="text-[#A4552C] dark:text-[#D47E50]">&middot;</span>
              <span>Brand Identity</span>
              <span className="text-[#A4552C] dark:text-[#D47E50]">&middot;</span>
              <span>{siteConfig.location}</span>
              <span className="text-[#A4552C] dark:text-[#D47E50]">&middot;</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
