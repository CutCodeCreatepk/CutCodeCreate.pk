import { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  PROJECT_FILTERS,
  PROJECT_SLOTS,
  type ProjectSlotItem,
  type ServiceCategory,
} from '../data/portfolioData';
import RevealBlock from './RevealBlock';

interface WorkSectionProps {
  onSelectSlot: (slot: ProjectSlotItem) => void;
}

export default function WorkSection({ onSelectSlot }: WorkSectionProps) {
  const [activeFilter, setActiveFilter] = useState<'All' | ServiceCategory>('All');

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
                  Project showcase ready for our real launches.
                </h2>
              </div>

              <p className="max-w-sm text-[14px] leading-[1.6] text-[#5C544D] dark:text-[#B0A79E]">
                No placeholder mockups or fake client metrics. Each frame below is wired to hold
                verified screenshots, links, and case study details once shared.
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
      </div>
    </section>
  );
}
