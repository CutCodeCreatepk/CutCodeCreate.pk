import { useMemo, useState } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import {
  PROJECT_FILTERS,
  PROJECT_SLOTS,
  type ProjectSlotItem,
  type ServiceCategory,
} from '../data/portfolioData';
import { sanitizeMediaUrl, type ProjectRecord } from '../types/cms';
import RevealBlock from './RevealBlock';

interface WorkSectionProps {
  liveProjects: ProjectRecord[];
  onSelectSlot: (slot: ProjectSlotItem) => void;
  onSelectLiveProject: (project: ProjectRecord) => void;
}

export default function WorkSection({
  liveProjects,
  onSelectSlot,
  onSelectLiveProject,
}: WorkSectionProps) {
  const [activeFilter, setActiveFilter] = useState<'All' | ServiceCategory>('All');
  const hasLiveProjects = liveProjects.length > 0;

  const filteredLive = useMemo(() => {
    if (activeFilter === 'All') return liveProjects;
    return liveProjects.filter(
      (project) =>
        project.category === activeFilter || project.secondaryCategory === activeFilter,
    );
  }, [activeFilter, liveProjects]);

  const filteredSlots = useMemo(() => {
    if (activeFilter === 'All') return PROJECT_SLOTS;
    return PROJECT_SLOTS.filter((slot) => slot.category === activeFilter);
  }, [activeFilter]);

  return (
    <section
      id="work"
      className="border-b border-[#1C1917]/12 bg-[#F2EFEA] py-20 transition-colors duration-300 dark:border-[#F0ECE6]/10 dark:bg-[#1D1B1A] md:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-6 md:px-10">
        <RevealBlock>
          <div className="flex flex-col justify-between gap-8 border-b border-[#1C1917]/12 pb-10 dark:border-[#F0ECE6]/12">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="text-[13px] font-medium text-[#A4552C] dark:text-[#D47E50]">
                  03. Selected Projects
                </p>
                <h2 className="mt-3 text-[clamp(1.9rem,3vw,2.75rem)] font-semibold leading-[1.1] tracking-[-0.025em] text-[#1C1917] dark:text-[#F0ECE6]">
                  {hasLiveProjects
                    ? 'Selected work crafted for real clients.'
                    : 'Project showcase ready for our real launches.'}
                </h2>
              </div>

              <p className="max-w-sm text-[14px] leading-[1.6] text-[#5C544D] dark:text-[#B0A79E]">
                {hasLiveProjects
                  ? 'Explore our published websites, edits, designs, and brand campaigns. Click any project to inspect details and live links.'
                  : 'No placeholder mockups or fake client metrics. Each frame below is wired to hold verified screenshots, links, and case study details once shared.'}
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="flex flex-wrap items-center gap-1 rounded-lg bg-[#E8E4E0] p-1 dark:bg-[#141312]"
            >
              {PROJECT_FILTERS.map((filter) => {
                const active = activeFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveFilter(filter)}
                    className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                      active
                        ? 'bg-[#1C1917] text-[#F7F4F0] dark:bg-[#F0ECE6] dark:text-[#161514]'
                        : 'text-[#5C544D] hover:text-[#1C1917] dark:text-[#B0A79E] dark:hover:text-[#F0ECE6]'
                    }`}
                  >
                    {filter === 'Website Design & Development' ? 'Websites' : filter}
                  </button>
                );
              })}
            </div>
          </div>
        </RevealBlock>

        {hasLiveProjects ? (
          filteredLive.length === 0 ? (
            <div className="mt-12 rounded-2xl border border-[#1C1917]/12 bg-[#E8E4E0] px-6 py-14 text-center text-[15px] text-[#5C544D] dark:border-[#F0ECE6]/12 dark:bg-[#161514] dark:text-[#B0A79E]">
              No published projects in {activeFilter} yet. Select &ldquo;All&rdquo; to browse our
              current work.
            </div>
          ) : (
            <div
              className={
                activeFilter === 'Graphic Design'
                  ? 'mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7'
                  : 'mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-12'
              }
            >
              {filteredLive.map((project, idx) => {
                const isGraphicGrid = activeFilter === 'Graphic Design';
                const isWide =
                  activeFilter === 'All' &&
                  filteredLive.length > 1 &&
                  (idx === 0 || (filteredLive.length >= 6 && idx === 5));
                const colSpan = isGraphicGrid
                  ? ''
                  : filteredLive.length === 1
                    ? 'lg:col-span-8'
                    : isWide
                      ? 'lg:col-span-7'
                      : 'lg:col-span-5';
                const aspect = isGraphicGrid
                  ? 'aspect-[4/5]'
                  : isWide || filteredLive.length === 1
                    ? 'aspect-[16/9]'
                    : 'aspect-[4/3]';
                const safeImageUrl = sanitizeMediaUrl(project.imageUrl);
                const safeVideoUrl = sanitizeMediaUrl(project.videoUrl);
                const isVerticalVideo = Boolean(safeVideoUrl && project.aspectHint === 'vertical');
                const isVerticalPoster = Boolean(!safeVideoUrl && safeImageUrl && project.aspectHint === 'vertical');
                const categoryDisplay = project.categoryLabel || project.category;
                const indexLabel = String(idx + 1).padStart(2, '0');

                return (
                  <RevealBlock key={project.id} delayMs={idx * 45} className={colSpan}>
                    <article className="group h-full">
                      <button
                        type="button"
                        onClick={() => onSelectLiveProject(project)}
                        className="flex h-full w-full flex-col text-left cursor-pointer"
                      >
                        <div
                          className={`relative flex w-full flex-col justify-between overflow-hidden rounded-2xl border border-[#A292B8]/20 bg-gradient-to-br from-[#171321] via-[#221B33] to-[#29213D] text-[#F5F2F8] transition-transform duration-300 group-hover:scale-[1.01] ${aspect}`}
                        >
                          {isVerticalVideo ? (
                            <>
                              {safeImageUrl && (
                                <img
                                  src={safeImageUrl}
                                  alt=""
                                  aria-hidden="true"
                                  loading="lazy"
                                  className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl"
                                />
                              )}
                              <div
                                className="absolute inset-0 bg-gradient-to-t from-[#171321]/92 via-[#171321]/40 to-[#171321]/65"
                                aria-hidden="true"
                              />
                              <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-5 sm:p-7">
                                <div className="relative h-full aspect-[9/16] overflow-hidden rounded-xl border border-[#F5F2F8]/18 bg-[#0E0B14] shadow-[0_18px_48px_rgba(0,0,0,0.55)] transition-transform duration-500 group-hover:scale-[1.03]">
                                  {safeImageUrl ? (
                                    <img
                                      src={safeImageUrl}
                                      alt={`${project.title} — ${project.categoryLabel || project.category} by CutCodeCreate`}
                                      loading="lazy"
                                      className="h-full w-full object-cover"
                                    />
                                  ) : (
                                    <video
                                      src={safeVideoUrl}
                                      muted
                                      playsInline
                                      preload="metadata"
                                      className="h-full w-full object-cover"
                                    />
                                  )}
                                  <div
                                    className="absolute inset-0 flex items-center justify-center bg-black/18 transition-colors duration-200 group-hover:bg-black/8"
                                    aria-hidden="true"
                                  >
                                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#F5F2F8]/40 bg-[#171321]/80 text-[#F5F2F8] shadow-lg backdrop-blur-sm transition-transform duration-200 group-hover:scale-110 group-hover:bg-[#A4552C] dark:group-hover:bg-[#C66F42] dark:group-hover:text-[#141210]">
                                      <Play className="ml-0.5 h-5 w-5 fill-current" />
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </>
                          ) : isVerticalPoster ? (
                            <>
                              <img
                                src={safeImageUrl}
                                alt=""
                                aria-hidden="true"
                                loading="lazy"
                                className="absolute inset-0 h-full w-full scale-110 object-cover opacity-38 blur-2xl"
                              />
                              <div
                                className="absolute inset-0 bg-gradient-to-t from-[#171321]/90 via-[#171321]/30 to-[#171321]/60"
                                aria-hidden="true"
                              />
                              <div
                                className={`pointer-events-none absolute inset-0 flex items-center justify-center ${
                                  isGraphicGrid ? 'p-4 pt-12 pb-12 sm:p-5 sm:pt-12 sm:pb-12' : 'p-5 sm:p-7'
                                }`}
                              >
                                <img
                                  src={safeImageUrl}
                                  alt={`${project.title} — ${project.categoryLabel || project.category} by CutCodeCreate`}
                                  loading="lazy"
                                  className="h-full w-auto max-w-full rounded-lg border border-[#F5F2F8]/20 object-contain shadow-[0_18px_48px_rgba(0,0,0,0.55)] transition-transform duration-500 group-hover:scale-[1.03]"
                                />
                              </div>
                            </>
                          ) : safeImageUrl ? (
                            <>
                              <img
                                src={safeImageUrl}
                                alt={`${project.title} — ${project.categoryLabel || project.category} by CutCodeCreate`}
                                loading="lazy"
                                className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                              />
                              <div
                                className="absolute inset-0 bg-gradient-to-t from-[#171321]/85 via-[#171321]/18 to-[#171321]/45"
                                aria-hidden="true"
                              />
                              {safeVideoUrl && (
                                <div
                                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                                  aria-hidden="true"
                                >
                                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#F5F2F8]/45 bg-[#171321]/78 text-[#F5F2F8] shadow-lg backdrop-blur-sm transition-transform duration-200 group-hover:scale-110 group-hover:bg-[#A4552C] dark:group-hover:bg-[#C66F42] dark:group-hover:text-[#141210]">
                                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                                  </span>
                                </div>
                              )}
                            </>
                          ) : null}

                          <div
                            className={`relative z-10 flex h-full flex-col justify-between ${
                              isGraphicGrid ? 'p-4 sm:p-5' : 'p-6 sm:p-8'
                            }`}
                          >
                            <div className="flex items-center justify-between text-[12px] text-[#E6E0EE]/88">
                              <span className="font-mono tabular-nums text-[#C6BCD4]">
                                {indexLabel}
                              </span>
                              <span>
                                {isVerticalVideo
                                  ? `9:16 Reel · ${project.year}`
                                  : isVerticalPoster
                                    ? `Poster · ${project.year}`
                                    : safeVideoUrl
                                      ? `Live Demo · ${project.year}`
                                      : project.year}
                              </span>
                            </div>

                            {!safeImageUrl && !isVerticalVideo && (
                              <div className="my-auto py-4">
                                <p className="text-[clamp(1.4rem,2.3vw,1.95rem)] font-semibold leading-[1.16] tracking-[-0.02em] text-[#F5F2F8]">
                                  {project.title}
                                </p>
                                <div className="mt-4 h-[1.5px] w-12 bg-[#A292B8] transition-all duration-300 group-hover:w-24" />
                              </div>
                            )}

                            <div className="flex items-center justify-between gap-3 text-[12px] text-[#E6E0EE]/90">
                              <span className="truncate">{categoryDisplay}</span>
                              <span className="shrink-0 font-medium text-[#F5F2F8] transition-colors group-hover:text-[#C6BCD4]">
                                {isVerticalVideo
                                  ? 'Watch reel →'
                                  : isVerticalPoster
                                    ? 'View poster →'
                                    : safeVideoUrl
                                      ? 'Watch demo →'
                                      : 'View details →'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-1 flex-col justify-between">
                          <div>
                            <div className="flex items-center gap-2 text-[13px] text-[#5C544D] dark:text-[#B0A79E]">
                              <span>{project.client}</span>
                              <span aria-hidden="true">&middot;</span>
                              <span className="font-mono tabular-nums">{project.year}</span>
                            </div>
                            <div className="mt-1.5 flex items-start justify-between gap-4">
                              <h3 className="text-[20px] font-semibold tracking-[-0.015em] text-[#1C1917] transition-colors group-hover:text-[#A4552C] dark:text-[#F0ECE6] dark:group-hover:text-[#D47E50]">
                                {project.title}
                              </h3>
                              <ArrowUpRight
                                className="mt-1 h-5 w-5 shrink-0 text-[#5C544D] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#A4552C] dark:text-[#B0A79E] dark:group-hover:text-[#D47E50]"
                                aria-hidden="true"
                              />
                            </div>
                            <p className="mt-2 max-w-[58ch] text-[14px] leading-[1.6] text-[#5C544D] dark:text-[#B0A79E]">
                              {project.summary}
                            </p>
                          </div>
                        </div>
                      </button>
                    </article>
                  </RevealBlock>
                );
              })}
            </div>
          )
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-12">
            {filteredSlots.map((slot, idx) => {
              const isWide = activeFilter === 'All' && (idx === 0 || idx === 5);
              const colSpan = isWide ? 'lg:col-span-7' : 'lg:col-span-5';
              const aspect = isWide ? 'aspect-[16/9]' : 'aspect-[4/3]';
              const isDarkSurface = idx % 2 === 0;

              return (
                <RevealBlock key={slot.id} delayMs={idx * 45} className={colSpan}>
                  <article className="group h-full">
                    <button
                      type="button"
                      onClick={() => onSelectSlot(slot)}
                      className="flex h-full w-full flex-col text-left cursor-pointer"
                    >
                      <div
                        className={`relative flex w-full flex-col justify-between overflow-hidden rounded-2xl border p-6 transition-transform duration-300 group-hover:scale-[1.01] sm:p-8 ${aspect} ${
                          isDarkSurface
                            ? 'border-[#1C1917]/10 bg-[#1C1917] text-[#F2EFEA] dark:border-[#F0ECE6]/10 dark:bg-[#121110]'
                            : 'border-[#1C1917]/10 bg-[#DFD9D2] text-[#1C1917] dark:border-[#F0ECE6]/10 dark:bg-[#262320] dark:text-[#F0ECE6]'
                        }`}
                      >
                        <div
                          className={`flex items-center justify-between text-[12px] ${
                            isDarkSurface
                              ? 'text-[#E8E4E0]/70'
                              : 'text-[#5C544D] dark:text-[#B0A79E]'
                          }`}
                        >
                          <span
                            className={`font-mono tabular-nums ${
                              isDarkSurface
                                ? 'text-[#D47E50]'
                                : 'text-[#A4552C] dark:text-[#D47E50]'
                            }`}
                          >
                            Slot {slot.index}
                          </span>
                          <span>Awaiting media &amp; live link</span>
                        </div>

                        <div className="my-auto py-4">
                          <p className="text-[clamp(1.4rem,2.3vw,1.95rem)] font-semibold leading-[1.16] tracking-[-0.02em]">
                            {slot.title}
                          </p>
                          <div className="mt-4 h-[1.5px] w-12 bg-[#A4552C] transition-all duration-300 group-hover:w-24 dark:bg-[#D47E50]" />
                        </div>

                        <div
                          className={`flex items-center justify-between text-[12px] ${
                            isDarkSurface
                              ? 'text-[#E8E4E0]/70'
                              : 'text-[#5C544D] dark:text-[#B0A79E]'
                          }`}
                        >
                          <span>{slot.category}</span>
                          <span
                            className={`font-medium transition-colors ${
                              isDarkSurface
                                ? 'text-[#F2EFEA] group-hover:text-[#D47E50]'
                                : 'text-[#1C1917] group-hover:text-[#A4552C] dark:text-[#F0ECE6] dark:group-hover:text-[#D47E50]'
                            }`}
                          >
                            Inspect fields &rarr;
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-2 text-[13px] text-[#5C544D] dark:text-[#B0A79E]">
                            <span>{slot.category}</span>
                            <span aria-hidden="true">&middot;</span>
                            <span className="font-mono tabular-nums">{slot.yearLabel}</span>
                          </div>
                          <div className="mt-1.5 flex items-start justify-between gap-4">
                            <h3 className="text-[20px] font-semibold tracking-[-0.015em] text-[#1C1917] transition-colors group-hover:text-[#A4552C] dark:text-[#F0ECE6] dark:group-hover:text-[#D47E50]">
                              {slot.title}
                            </h3>
                            <ArrowUpRight
                              className="mt-1 h-5 w-5 shrink-0 text-[#5C544D] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#A4552C] dark:text-[#B0A79E] dark:group-hover:text-[#D47E50]"
                              aria-hidden="true"
                            />
                          </div>
                          <p className="mt-2 max-w-[58ch] text-[14px] leading-[1.6] text-[#5C544D] dark:text-[#B0A79E]">
                            {slot.summary}
                          </p>
                        </div>
                      </div>
                    </button>
                  </article>
                </RevealBlock>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
