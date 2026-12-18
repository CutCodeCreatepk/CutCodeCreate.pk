import { useRef, useState } from 'react';
import { ChevronDown, ImagePlus, MapPin } from 'lucide-react';
import { FOUNDERS, PROCESS_STEPS } from '../data/portfolioData';
import RevealBlock from './RevealBlock';

interface AboutSectionProps {
  founderPhotos: Record<string, string>;
  onUploadPhoto: (founderId: string, file: File) => void;
}

export function AboutSection({ founderPhotos, onUploadPhoto }: AboutSectionProps) {
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  return (
    <section
      id="about"
      className="border-b border-[#1C1917]/12 bg-[#F2EFEA] py-20 transition-colors duration-300 dark:border-[#F0ECE6]/10 dark:bg-[#1D1B1A] md:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-6 md:px-10">
        <RevealBlock>
          <div className="flex flex-col justify-between gap-6 border-b border-[#1C1917]/12 pb-10 dark:border-[#F0ECE6]/12 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-[13px] font-medium text-[#A4552C] dark:text-[#D47E50]">
                01. About Us / Meet the Team
              </p>
              <h2 className="mt-3 text-[clamp(1.9rem,3vw,2.75rem)] font-semibold leading-[1.1] tracking-[-0.025em] text-[#1C1917] dark:text-[#F0ECE6]">
                Visual storytelling meets modern web engineering.
              </h2>
            </div>
            <p className="max-w-sm text-[14px] leading-[1.6] text-[#5C544D] dark:text-[#B0A79E]">
              Based in Islamabad, Pakistan—combining sharp graphic design, video editing, and
              thoughtful websites under one roof.
            </p>
          </div>
        </RevealBlock>

        {/* 2-Column Team Profiles featuring portrait placeholder frames */}
        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-2">
          {FOUNDERS.map((founder, idx) => {
            const portraitSrc = founderPhotos[founder.id] || founder.image;

            return (
              <RevealBlock key={founder.id} delayMs={idx * 70}>
                <article className="group flex h-full flex-col justify-between rounded-2xl border border-[#1C1917]/10 bg-[#E8E4E0]/55 p-6 transition-colors duration-300 dark:border-[#F0ECE6]/10 dark:bg-[#24211F] sm:p-8">
                  <div className="grid grid-cols-1 items-start gap-6 sm:grid-cols-12">
                    <div className="sm:col-span-5">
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
                      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#DFD9D2]/60 dark:bg-[#1D1B1A]">
                        <img
                          src={portraitSrc}
                          alt={founder.imageAlt}
                          className="h-full w-full object-cover object-top"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRefs.current[founder.id]?.click()}
                          className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-md bg-[#1C1917]/75 px-2.5 py-1 text-[11px] font-medium text-[#F7F4F0] opacity-0 backdrop-blur-sm transition-opacity duration-200 hover:bg-[#A4552C] focus-visible:opacity-100 group-hover:opacity-100 cursor-pointer"
                        >
                          <ImagePlus className="h-3 w-3" aria-hidden="true" />
                          Change
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col justify-between sm:col-span-7">
                      <div>
                        <div className="flex items-center gap-1.5 text-[12px] text-[#5C544D] dark:text-[#B0A79E]">
                          <MapPin
                            className="h-3.5 w-3.5 text-[#A4552C] dark:text-[#D47E50]"
                            aria-hidden="true"
                          />
                          <span>{founder.location}</span>
                        </div>
                        <h3 className="mt-2.5 text-[24px] font-semibold leading-[1.18] tracking-[-0.02em] text-[#1C1917] dark:text-[#F0ECE6]">
                          {founder.name}
                        </h3>
                        <p className="mt-1 text-[14px] font-medium text-[#A4552C] dark:text-[#D47E50]">
                          {founder.role}
                        </p>
                        <p className="mt-4 text-[14px] leading-[1.68] text-[#5C544D] dark:text-[#B0A79E]">
                          {founder.bio}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-7 border-t border-[#1C1917]/10 pt-5 dark:border-[#F0ECE6]/10">
                    <p className="text-[12px] font-semibold text-[#1C1917] dark:text-[#F0ECE6]">
                      Core Skills
                    </p>
                    <p className="mt-2 text-[13px] leading-[1.7] text-[#5C544D] dark:text-[#B0A79E]">
                      {founder.skills.join(' · ')}
                    </p>
                  </div>
                </article>
              </RevealBlock>
            );
          })}
        </div>

        {/* Honest Experience & Education area */}
        <RevealBlock>
          <div className="mt-12 flex flex-col justify-between gap-4 rounded-2xl border border-dashed border-[#1C1917]/18 bg-[#E8E4E0]/50 p-6 transition-colors duration-300 dark:border-[#F0ECE6]/16 dark:bg-[#24211F]/60 sm:flex-row sm:items-center sm:p-8">
            <div>
              <p className="text-[12px] font-medium text-[#A4552C] dark:text-[#D47E50]">
                Experience &amp; Education
              </p>
              <h3 className="mt-1.5 text-[20px] font-semibold text-[#1C1917] dark:text-[#F0ECE6]">
                Timeline &amp; milestones reserved for finalized details.
              </h3>
            </div>
            <p className="max-w-sm text-[13px] leading-[1.6] text-[#5C544D] dark:text-[#B0A79E]">
              Professional history, certifications, and achievements will appear here once
              confirmed—kept free of filler dates or invented roles.
            </p>
          </div>
        </RevealBlock>
      </div>
    </section>
  );
}

export function ProcessSection() {
  const [openStepIndex, setOpenStepIndex] = useState<string>('01');

  return (
    <section
      id="process"
      className="border-b border-[#1C1917]/12 bg-[#E8E4E0] py-20 transition-colors duration-300 dark:border-[#F0ECE6]/10 dark:bg-[#161514] md:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <RevealBlock className="lg:col-span-4">
            <p className="text-[13px] font-medium text-[#A4552C] dark:text-[#D47E50]">
              04. Our Work Process
            </p>
            <h2 className="mt-3 text-[clamp(1.9rem,3vw,2.6rem)] font-semibold leading-[1.12] tracking-[-0.025em] text-[#1C1917] dark:text-[#F0ECE6]">
              Five clear stages from idea to delivery.
            </h2>
            <p className="mt-4 max-w-[36ch] text-[15px] leading-[1.65] text-[#5C544D] dark:text-[#B0A79E]">
              A straightforward workflow that keeps design, video, and web development aligned
              from kickoff to launch.
            </p>
          </RevealBlock>

          <div className="divide-y divide-[#1C1917]/12 border-y border-[#1C1917]/12 dark:divide-[#F0ECE6]/12 dark:border-[#F0ECE6]/12 lg:col-span-8">
            {PROCESS_STEPS.map((step) => {
              const isOpen = openStepIndex === step.index;
              return (
                <div key={step.index} className="py-1.5">
                  <button
                    type="button"
                    onClick={() => setOpenStepIndex(isOpen ? '' : step.index)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-6 py-4 text-left cursor-pointer"
                  >
                    <div className="flex items-baseline gap-5">
                      <span className="font-mono text-[13px] tabular-nums text-[#A4552C] dark:text-[#D47E50]">
                        {step.index}
                      </span>
                      <span className="text-[20px] font-semibold tracking-[-0.015em] text-[#1C1917] dark:text-[#F0ECE6] sm:text-[22px]">
                        {step.title}
                      </span>
                    </div>

                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#5C544D] transition-transform duration-200 dark:text-[#B0A79E] ${
                        isOpen ? 'rotate-180 text-[#A4552C] dark:text-[#D47E50]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen && (
                    <div className="pb-6 pl-0 sm:pl-11">
                      <p className="max-w-[58ch] text-[15px] leading-[1.65] text-[#5C544D] dark:text-[#B0A79E]">
                        {step.summary}
                      </p>
                      <p className="mt-3 text-[13px] font-medium text-[#1C1917] dark:text-[#F0ECE6]">
                        Output:{' '}
                        <span className="text-[#A4552C] dark:text-[#D47E50]">
                          {step.deliverableHint}
                        </span>
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
