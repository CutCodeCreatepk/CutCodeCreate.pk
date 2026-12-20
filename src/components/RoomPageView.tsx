import { ArrowLeft, ArrowUpRight, Instagram, Mail, MessageCircle } from 'lucide-react';
import {
  BRAND,
  DOOR_ITEMS,
  type DoorItem,
  type ProjectSlotItem,
} from '../data/portfolioData';
import { sanitizeHttpUrl, type ProjectRecord, type SiteConfigData } from '../types/cms';
import { AboutSection, ProcessSection } from './AboutAndProcess';
import AbilityCardsSection from './AbilityCardsSection';
import WorkSection from './WorkSection';
import { HireMeForm } from './HireMeModal';
import ReviewsSection from './ReviewsSection';
import ErrorBoundary from './ErrorBoundary';
import Footer from './Footer';

export type RoomSlug = 'team' | 'services' | 'projects' | 'hire';

export const DOOR_TO_ROOM: Record<DoorItem['target'], RoomSlug> = {
  about: 'team',
  services: 'services',
  work: 'projects',
  process: 'projects',
  contact: 'hire',
};

export const ROOM_TO_DOOR: Record<RoomSlug, DoorItem> = {
  team: DOOR_ITEMS[0],
  services: DOOR_ITEMS[1],
  projects: DOOR_ITEMS[2],
  hire: DOOR_ITEMS[3],
};

interface RoomPageViewProps {
  room: RoomSlug;
  siteConfig: SiteConfigData;
  liveProjects: ProjectRecord[];
  prefilledService?: string;
  onBackToWall: () => void;
  onSwitchRoom: (nextRoom: RoomSlug) => void;
  onSelectSlot: (slot: ProjectSlotItem) => void;
  onSelectLiveProject: (project: ProjectRecord) => void;
}

export default function RoomPageView({
  room,
  siteConfig,
  liveProjects,
  prefilledService,
  onBackToWall,
  onSwitchRoom,
  onSelectSlot,
  onSelectLiveProject,
}: RoomPageViewProps) {
  const door = ROOM_TO_DOOR[room];
  const mailHref = siteConfig.email ? `mailto:${siteConfig.email}` : BRAND.emailUrl;
  const whatsappHref = sanitizeHttpUrl(siteConfig.whatsappUrl) || BRAND.whatsappUrl;
  const instagramHref = sanitizeHttpUrl(siteConfig.instagramUrl) || BRAND.instagramUrl;

  return (
    <div className="animate-room-enter min-h-screen bg-[#E8E4E0] text-[#1C1917] transition-colors duration-300 dark:bg-[#161514] dark:text-[#F0ECE6]">
      {/* Dedicated Room Top Bar with Smooth Back to Door Wall */}
      <header className="sticky top-0 z-40 border-b border-[#1C1917]/12 bg-[#E8E4E0]/94 backdrop-blur-md transition-colors duration-300 dark:border-[#F0ECE6]/12 dark:bg-[#161514]/94">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 pl-4 pr-16 sm:pl-6 sm:pr-20 md:pl-10 md:pr-24">
          <button
            type="button"
            onClick={onBackToWall}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#1C1917]/14 bg-[#F2EFEA] px-3.5 py-2 text-[13.5px] font-medium text-[#1C1917] whitespace-nowrap shrink-0 transition-all duration-150 hover:border-[#A4552C]/50 hover:text-[#A4552C] dark:border-[#F0ECE6]/14 dark:bg-[#1D1B1A] dark:text-[#F0ECE6] dark:hover:border-[#D47E50]/50 dark:hover:text-[#D47E50] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Door Wall</span>
          </button>

          <div className="hidden items-center gap-2 text-[12.5px] text-[#5C544D] sm:flex dark:text-[#B0A79E]">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: door.surface }}
              aria-hidden="true"
            />
            <span className="font-mono uppercase tracking-[0.06em]">
              Door {door.index} &middot; {door.room}
            </span>
          </div>

          <nav
            aria-label="Switch studio room"
            className="hidden items-center gap-1 lg:flex"
          >
            {(
              [
                { slug: 'team', label: 'The Team' },
                { slug: 'services', label: 'Services' },
                { slug: 'projects', label: 'Projects' },
                { slug: 'hire', label: 'Hire Us' },
              ] as Array<{ slug: RoomSlug; label: string }>
            ).map((item) => {
              const active = room === item.slug;
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => onSwitchRoom(item.slug)}
                  className={`min-h-[34px] rounded-md px-3 py-1 text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1C1917] text-[#F7F4F0] dark:bg-[#F0ECE6] dark:text-[#161514]'
                      : 'text-[#5C544D] hover:bg-[#1C1917]/6 hover:text-[#1C1917] dark:text-[#B0A79E] dark:hover:bg-[#F0ECE6]/8 dark:hover:text-[#F0ECE6]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Architectural Room Header Banner */}
      <section className="relative overflow-hidden border-b border-[#1C1917]/12 dark:border-[#F0ECE6]/12">
        <div
          className="pointer-events-none absolute inset-0 opacity-16 dark:opacity-28"
          style={{
            background: `radial-gradient(650px circle at 15% 10%, ${door.interiorGlow} 0%, transparent 65%), radial-gradient(500px circle at 88% 90%, ${door.surface} 0%, transparent 68%)`,
          }}
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-[1280px] px-6 py-12 md:px-10 md:py-16">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[#A4552C] dark:text-[#D47E50]">
                Door {door.index} &middot; {door.room} Room
              </p>
              <h1 className="mt-2.5 text-[clamp(2.1rem,4vw,3.4rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[#1C1917] dark:text-[#F0ECE6]">
                {door.previewHeading}
              </h1>
              <p className="mt-3 max-w-[56ch] text-[15.5px] leading-[1.65] text-[#5C544D] dark:text-[#B0A79E]">
                {door.tagline}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 lg:hidden">
              {(
                [
                  { slug: 'team', label: 'The Team' },
                  { slug: 'services', label: 'Services' },
                  { slug: 'projects', label: 'Projects' },
                  { slug: 'hire', label: 'Hire Us' },
                ] as Array<{ slug: RoomSlug; label: string }>
              ).map((item) => {
                const active = room === item.slug;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => onSwitchRoom(item.slug)}
                    className={`min-h-[36px] rounded-md px-3 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1C1917] text-[#F7F4F0] dark:bg-[#F0ECE6] dark:text-[#161514]'
                        : 'border border-[#1C1917]/14 bg-[#F2EFEA]/80 text-[#5C544D] dark:border-[#F0ECE6]/14 dark:bg-[#1D1B1A] dark:text-[#B0A79E]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Dedicated Room Content */}
      <main>
        {room === 'team' && (
          <>
            <AboutSection siteConfig={siteConfig} />
            <ProcessSection />
          </>
        )}

        {room === 'services' && (
          <>
            <AbilityCardsSection />
            <section className="border-t border-[#1C1917]/12 bg-[#E8E4E0] py-16 transition-colors duration-300 dark:border-[#F0ECE6]/10 dark:bg-[#161514] md:py-20">
              <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center md:px-10">
                <div>
                  <h2 className="text-[clamp(1.5rem,2.4vw,2.1rem)] font-semibold tracking-[-0.02em] text-[#1C1917] dark:text-[#F0ECE6]">
                    Ready to start a project?
                  </h2>
                  <p className="mt-2 text-[14.5px] text-[#5C544D] dark:text-[#B0A79E]">
                    {siteConfig.availability}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSwitchRoom('hire')}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#A4552C] px-6 py-2.5 text-[14px] font-semibold text-[#F7F4F0] transition-colors hover:bg-[#894421] dark:bg-[#C66F42] dark:text-[#141210] dark:hover:bg-[#D98458] cursor-pointer"
                >
                  Open Hire Us Room &rarr;
                </button>
              </div>
            </section>
          </>
        )}

        {room === 'projects' && (
          <>
            <WorkSection
              liveProjects={liveProjects}
              onSelectSlot={onSelectSlot}
              onSelectLiveProject={onSelectLiveProject}
            />
            <ProcessSection />
          </>
        )}

        {room === 'hire' && (
          <>
            <section
              id="contact"
              className="bg-[#E8E4E0] py-16 transition-colors duration-300 dark:bg-[#161514] md:py-24"
            >
              <div className="mx-auto max-w-[1280px] px-6 md:px-10">
                <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
                  <div className="lg:col-span-5">
                    <p className="text-[13px] font-medium text-[#A4552C] dark:text-[#D47E50]">
                      Direct Channels
                    </p>
                    <h2 className="mt-3 text-[clamp(1.9rem,3vw,2.7rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[#1C1917] dark:text-[#F0ECE6]">
                      Let&apos;s build something amazing together.
                    </h2>
                    <p className="mt-4 max-w-[42ch] text-[15px] leading-[1.68] text-[#5C544D] dark:text-[#B0A79E]">
                      {siteConfig.availability} Reach out directly via email, WhatsApp, or
                      Instagram—or share your project brief using the form.
                    </p>

                    <div className="mt-9 divide-y divide-[#1C1917]/12 border-y border-[#1C1917]/12 text-[14px] dark:divide-[#F0ECE6]/12 dark:border-[#F0ECE6]/12">
                      <a
                        href={mailHref}
                        className="group flex items-center justify-between gap-4 py-4 text-[#1C1917] transition-all duration-200 hover:pl-1.5 hover:text-[#A4552C] dark:text-[#F0ECE6] dark:hover:text-[#D47E50]"
                      >
                        <span className="inline-flex items-center gap-3 font-medium">
                          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#1C1917]/12 bg-[#F2EFEA] text-[#A4552C] transition-all duration-200 group-hover:border-[#A4552C]/40 group-hover:bg-[#A4552C] group-hover:text-[#F7F4F0] dark:border-[#F0ECE6]/12 dark:bg-[#1D1B1A] dark:text-[#D47E50] dark:group-hover:bg-[#D47E50] dark:group-hover:text-[#141210]">
                            <Mail className="h-4 w-4" aria-hidden="true" />
                          </span>
                          Email
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[#5C544D] transition-colors group-hover:text-[#A4552C] dark:text-[#B0A79E] dark:group-hover:text-[#D47E50]">
                          {siteConfig.email}
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </a>

                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between gap-4 py-4 text-[#1C1917] transition-all duration-200 hover:pl-1.5 hover:text-[#A4552C] dark:text-[#F0ECE6] dark:hover:text-[#D47E50]"
                      >
                        <span className="inline-flex items-center gap-3 font-medium">
                          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#1C1917]/12 bg-[#F2EFEA] text-[#A4552C] transition-all duration-200 group-hover:border-[#A4552C]/40 group-hover:bg-[#A4552C] group-hover:text-[#F7F4F0] dark:border-[#F0ECE6]/12 dark:bg-[#1D1B1A] dark:text-[#D47E50] dark:group-hover:bg-[#D47E50] dark:group-hover:text-[#141210]">
                            <MessageCircle className="h-4 w-4" aria-hidden="true" />
                          </span>
                          WhatsApp
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[#5C544D] transition-colors group-hover:text-[#A4552C] dark:text-[#B0A79E] dark:group-hover:text-[#D47E50]">
                          {siteConfig.whatsappDisplay}
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </a>

                      <a
                        href={instagramHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between gap-4 py-4 text-[#1C1917] transition-all duration-200 hover:pl-1.5 hover:text-[#A4552C] dark:text-[#F0ECE6] dark:hover:text-[#D47E50]"
                      >
                        <span className="inline-flex items-center gap-3 font-medium">
                          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#1C1917]/12 bg-[#F2EFEA] text-[#A4552C] transition-all duration-200 group-hover:border-[#A4552C]/40 group-hover:bg-[#A4552C] group-hover:text-[#F7F4F0] dark:border-[#F0ECE6]/12 dark:bg-[#1D1B1A] dark:text-[#D47E50] dark:group-hover:bg-[#D47E50] dark:group-hover:text-[#141210]">
                            <Instagram className="h-4 w-4" aria-hidden="true" />
                          </span>
                          Instagram
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[#5C544D] transition-colors group-hover:text-[#A4552C] dark:text-[#B0A79E] dark:group-hover:text-[#D47E50]">
                          @{siteConfig.instagramHandle}
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </a>
                    </div>
                  </div>

                  <div className="lg:col-span-7">
                    <div className="rounded-2xl border border-[#1C1917]/12 bg-[#F2EFEA] p-6 transition-colors duration-300 dark:border-[#F0ECE6]/12 dark:bg-[#1D1B1A] md:p-8">
                      <HireMeForm initialService={prefilledService} />
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <ErrorBoundary>
              <ReviewsSection />
            </ErrorBoundary>
          </>
        )}
      </main>

      <Footer siteConfig={siteConfig} />
    </div>
  );
}
