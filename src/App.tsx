import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Instagram, Mail, MessageCircle } from 'lucide-react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from './firebase';
import Navbar from './components/Navbar';
import PullCordSwitch from './components/PullCordSwitch';
import DoorWallHero from './components/DoorWallHero';
import { AboutSection, ProcessSection } from './components/AboutAndProcess';
import AbilityCardsSection from './components/AbilityCardsSection';
import WorkSection from './components/WorkSection';
import ReviewsSection from './components/ReviewsSection';
import AdminDashboard from './components/AdminDashboard';
import RoomPageView, {
  DOOR_TO_ROOM,
  ROOM_TO_DOOR,
  type RoomSlug,
} from './components/RoomPageView';
import ErrorBoundary from './components/ErrorBoundary';
import ProjectLightbox from './components/ProjectLightbox';
import HireMeModal, { HireMeForm } from './components/HireMeModal';
import Footer from './components/Footer';
import RevealBlock from './components/RevealBlock';
const CCAChatWidget = lazy(() => import('./components/CCAChatWidget'));
import {
  BRAND,
  FEATURED_PROJECTS,
  PROJECT_SLOTS,
  type DoorItem,
  type ProjectSlotItem,
  type ServiceCategory,
} from './data/portfolioData';
import {
  DEFAULT_SITE_CONFIG,
  sanitizeHttpUrl,
  type ProjectRecord,
  type SiteConfigData,
} from './types/cms';

function checkIsAdminHash(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.hash.toLowerCase() === '#admin';
}

const ROOM_SLUGS: RoomSlug[] = ['team', 'services', 'projects', 'hire'];

function getRoomFromHash(): RoomSlug | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash.toLowerCase();
  for (const slug of ROOM_SLUGS) {
    if (hash === `#room/${slug}`) return slug;
  }
  const cleanPath = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  for (const slug of ROOM_SLUGS) {
    if (cleanPath === `/${slug}`) return slug;
  }
  return null;
}

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(checkIsAdminHash);
  const [activeRoom, setActiveRoom] = useState<RoomSlug | null>(getRoomFromHash);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [selectedLiveProjectId, setSelectedLiveProjectId] = useState<string | null>(null);
  const [liveProjects, setLiveProjects] = useState<ProjectRecord[]>([]);
  const [siteConfig, setSiteConfig] = useState<SiteConfigData>(DEFAULT_SITE_CONFIG);
  const [hireModalOpen, setHireModalOpen] = useState(false);
  const [prefilledService, setPrefilledService] = useState<string | undefined>(undefined);
  const [cursorGlow, setCursorGlow] = useState({ x: -400, y: -400 });
  const [isDark, setIsDark] = useState<boolean>(true);

  // Sync #admin and #room/* routes with URL hash (supports browser Back/Forward)
  useEffect(() => {
    const syncRoute = () => {
      setIsAdminRoute(checkIsAdminHash());
      setActiveRoom(getRoomFromHash());
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  // Keep unique SEO title, meta description, Open Graph/Twitter tags, canonical URL, and robots directive per route
  useEffect(() => {
    const seoByRoute: Record<'home' | RoomSlug, { title: string; description: string }> = {
      home: {
        title: 'CutCodeCreate | Website Design, Graphic Design & Video Editing',
        description:
          "CutCodeCreate is a creative digital studio offering professional website design, graphic design, poster design and video editing services in Pakistan. Let's bring your ideas to life.",
      },
      team: {
        title: 'Meet the Team | CutCodeCreate Creative Studio Pakistan',
        description:
          'Meet Zaviyaar Bin Yaser (Graphic Designer & Video Editor) and Hassan Ali (Website Designer & Web Developer), the creative duo behind CutCodeCreate in Islamabad, Pakistan.',
      },
      services: {
        title: 'Services | Website Design, Graphic Design & Video Editing',
        description:
          'Explore CutCodeCreate services in Pakistan: responsive website design & development, graphic & poster design, Instagram Reels video editing, social media creatives, and brand identity.',
      },
      projects: {
        title: 'Portfolio & Projects | CutCodeCreate Creative Studio',
        description:
          'Browse CutCodeCreate portfolio work featuring modern e-commerce websites like ZevoraTech, cinematic short-form video edits, automotive and beverage advertising posters, and social media designs.',
      },
      hire: {
        title: 'Hire CutCodeCreate | Start Your Web or Design Project',
        description:
          'Ready to launch a modern website, promotional poster, or engaging video edit? Share your project brief with CutCodeCreate or reach us on WhatsApp and Instagram.',
      },
    };

    const meta = isAdminRoute
      ? {
          title: 'Admin Studio — CutCodeCreate.pk',
          description: 'Private management console for CutCodeCreate.pk.',
        }
      : seoByRoute[activeRoom ?? 'home'];

    document.title = meta.title;

    const upsertMeta = (attr: 'name' | 'property', key: string, content: string) => {
      let tag = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attr, key);
        document.head.appendChild(tag);
      }
      tag.content = content;
    };

    const origin = window.location.origin;
    const canonicalHref = activeRoom ? `${origin}/${activeRoom}` : `${origin}/`;

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalHref;

    upsertMeta('name', 'description', meta.description);
    upsertMeta('name', 'robots', isAdminRoute ? 'noindex, nofollow' : 'index, follow');
    upsertMeta('property', 'og:title', meta.title);
    upsertMeta('property', 'og:description', meta.description);
    upsertMeta('property', 'og:url', canonicalHref);
    upsertMeta('name', 'twitter:title', meta.title);
    upsertMeta('name', 'twitter:description', meta.description);
  }, [isAdminRoute, activeRoom]);

  // Sync dark mode class
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  // Ambient cursor light on desktop pointers
  useEffect(() => {
    if (isAdminRoute) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer =
      typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

    if (prefersReduced || isCoarsePointer) return;

    const handleMove = (event: MouseEvent) => {
      setCursorGlow({ x: event.clientX, y: event.clientY });
    };
    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, [isAdminRoute]);

  // Real-time published projects from Firestore (sorted client-side to avoid composite index)
  useEffect(() => {
    const projectsPath = 'projects';
    const q = query(
      collection(db, projectsPath),
      where('published', '==', true),
      limit(50),
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const rows: ProjectRecord[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            title: String(data.title ?? ''),
            category: (data.category as ServiceCategory) ?? 'Website Design & Development',
            client: String(data.client ?? ''),
            year: String(data.year ?? ''),
            summary: String(data.summary ?? ''),
            liveUrl: String(data.liveUrl ?? ''),
            imageUrl: String(data.imageUrl ?? ''),
            deliverables: Array.isArray(data.deliverables)
              ? data.deliverables.map((item) => String(item))
              : [],
            published: Boolean(data.published),
            createdAt: (data.createdAt as Timestamp | null) ?? null,
            updatedAt: (data.updatedAt as Timestamp | null) ?? null,
          };
        });
        rows.sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
        setLiveProjects(rows);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, projectsPath);
        } catch {
          // Structured error logged inside handleFirestoreError
        }
      },
    );

    return unsubscribe;
  }, []);

  // Real-time site configuration from Firestore (/site_config/main)
  useEffect(() => {
    const configPath = 'site_config/main';
    const unsubscribe = onSnapshot(
      doc(db, 'site_config', 'main'),
      (snap) => {
        if (!snap.exists()) {
          setSiteConfig(DEFAULT_SITE_CONFIG);
          return;
        }
        const data = snap.data();
        setSiteConfig({
          tagline: String(data.tagline ?? DEFAULT_SITE_CONFIG.tagline),
          intro: String(data.intro ?? DEFAULT_SITE_CONFIG.intro),
          availability: String(data.availability ?? DEFAULT_SITE_CONFIG.availability),
          location: String(data.location ?? DEFAULT_SITE_CONFIG.location),
          email: String(data.email ?? DEFAULT_SITE_CONFIG.email),
          whatsappDisplay: String(data.whatsappDisplay ?? DEFAULT_SITE_CONFIG.whatsappDisplay),
          whatsappUrl: String(data.whatsappUrl ?? DEFAULT_SITE_CONFIG.whatsappUrl),
          instagramHandle: String(data.instagramHandle ?? DEFAULT_SITE_CONFIG.instagramHandle),
          instagramUrl: String(data.instagramUrl ?? DEFAULT_SITE_CONFIG.instagramUrl),
          statProjects: String(data.statProjects ?? DEFAULT_SITE_CONFIG.statProjects),
          statClients: String(data.statClients ?? DEFAULT_SITE_CONFIG.statClients),
          statResponse: String(data.statResponse ?? DEFAULT_SITE_CONFIG.statResponse),
          zaviyaarPhotoUrl: String(data.zaviyaarPhotoUrl ?? DEFAULT_SITE_CONFIG.zaviyaarPhotoUrl),
          hassanPhotoUrl: String(data.hassanPhotoUrl ?? DEFAULT_SITE_CONFIG.hassanPhotoUrl),
        });
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, configPath);
        } catch {
          // Logged by handleFirestoreError
        }
      },
    );

    return unsubscribe;
  }, []);

  const handleExitAdmin = () => {
    setIsAdminRoute(false);
    if (window.location.hash.toLowerCase() === '#admin') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const allProjects = useMemo<ProjectRecord[]>(() => {
    const featuredRecords: ProjectRecord[] = FEATURED_PROJECTS.map((item) => ({
      ...item,
      published: true,
      createdAt: null,
      updatedAt: null,
    }));
    const existingIds = new Set(liveProjects.map((p) => p.id));
    return [...liveProjects, ...featuredRecords.filter((f) => !existingIds.has(f.id))];
  }, [liveProjects]);

  const selectedSlotIndex = useMemo(
    () => PROJECT_SLOTS.findIndex((item) => item.id === selectedSlotId),
    [selectedSlotId],
  );

  const selectedProject: ProjectSlotItem | null =
    selectedSlotIndex >= 0 ? PROJECT_SLOTS[selectedSlotIndex] : null;

  const selectedLiveIndex = useMemo(
    () => allProjects.findIndex((item) => item.id === selectedLiveProjectId),
    [allProjects, selectedLiveProjectId],
  );

  const selectedLiveProject: ProjectRecord | null =
    selectedLiveIndex >= 0 ? allProjects[selectedLiveIndex] : null;

  const handleOpenHire = (service?: string) => {
    setPrefilledService(service);
    setHireModalOpen(true);
  };

  const handleCloseLightbox = () => {
    setSelectedSlotId(null);
    setSelectedLiveProjectId(null);
  };

  const handlePrevProject = () => {
    if (selectedLiveIndex >= 0 && allProjects.length > 0) {
      const prevIdx = (selectedLiveIndex - 1 + allProjects.length) % allProjects.length;
      setSelectedLiveProjectId(allProjects[prevIdx].id);
      return;
    }
    if (selectedSlotIndex >= 0) {
      const prevIdx = (selectedSlotIndex - 1 + PROJECT_SLOTS.length) % PROJECT_SLOTS.length;
      setSelectedSlotId(PROJECT_SLOTS[prevIdx].id);
    }
  };

  const handleNextProject = () => {
    if (selectedLiveIndex >= 0 && allProjects.length > 0) {
      const nextIdx = (selectedLiveIndex + 1) % allProjects.length;
      setSelectedLiveProjectId(allProjects[nextIdx].id);
      return;
    }
    if (selectedSlotIndex >= 0) {
      const nextIdx = (selectedSlotIndex + 1) % PROJECT_SLOTS.length;
      setSelectedSlotId(PROJECT_SLOTS[nextIdx].id);
    }
  };

  const handleStartSimilar = (category: string) => {
    handleCloseLightbox();
    handleOpenHire(category);
  };

  const handleNavigateRoom = (room: RoomSlug) => {
    setActiveRoom(room);
    window.history.pushState(null, '', `/${room}`);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleEnterDoor = (door: DoorItem) => {
    const room = DOOR_TO_ROOM[door.target];
    handleNavigateRoom(room);
  };

  const handleBackToDoorWall = () => {
    setActiveRoom(null);
    window.history.pushState(null, '', '/');
    window.setTimeout(() => {
      const wall = document.getElementById('door-wall');
      if (wall) {
        wall.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 60);
  };

  // Dedicated standalone Admin Studio route (#admin)
  if (isAdminRoute) {
    return (
      <ErrorBoundary>
        <AdminDashboard onExit={handleExitAdmin} />
      </ErrorBoundary>
    );
  }

  // Dedicated room page opened through one of the 4 Doors (#room/*)
  if (activeRoom) {
    return (
      <div className="relative min-h-screen bg-[#E8E4E0] text-[#1C1917] transition-colors duration-300 dark:bg-[#161514] dark:text-[#F0ECE6]">
        <PullCordSwitch isDark={isDark} onToggle={() => setIsDark((prev) => !prev)} />
        <ErrorBoundary>
          <RoomPageView
            room={activeRoom}
            siteConfig={siteConfig}
            liveProjects={allProjects}
            prefilledService={prefilledService}
            onBackToWall={handleBackToDoorWall}
            onSwitchRoom={handleNavigateRoom}
            onSelectSlot={(slot) => {
              setSelectedLiveProjectId(null);
              setSelectedSlotId(slot.id);
            }}
            onSelectLiveProject={(project) => {
              setSelectedSlotId(null);
              setSelectedLiveProjectId(project.id);
            }}
          />
        </ErrorBoundary>
        <ProjectLightbox
          project={selectedProject}
          liveProject={selectedLiveProject}
          liveIndexLabel={
            selectedLiveIndex >= 0 ? String(selectedLiveIndex + 1).padStart(2, '0') : '01'
          }
          onClose={handleCloseLightbox}
          onPrev={handlePrevProject}
          onNext={handleNextProject}
          onStartSimilar={handleStartSimilar}
        />
        <HireMeModal
          open={hireModalOpen}
          initialService={prefilledService}
          onClose={() => setHireModalOpen(false)}
        />
        <Suspense fallback={null}>
          <CCAChatWidget
            siteConfig={siteConfig}
            projects={allProjects}
            onSelectProject={(project) => {
              setSelectedSlotId(null);
              setSelectedLiveProjectId(project.id);
            }}
          />
        </Suspense>
      </div>
    );
  }

  const mailHref = siteConfig.email ? `mailto:${siteConfig.email}` : BRAND.emailUrl;
  const whatsappHref = sanitizeHttpUrl(siteConfig.whatsappUrl) || BRAND.whatsappUrl;
  const instagramHref = sanitizeHttpUrl(siteConfig.instagramUrl) || BRAND.instagramUrl;

  return (
    <div className="relative min-h-screen bg-[#E8E4E0] text-[#1C1917] transition-colors duration-300 dark:bg-[#161514] dark:text-[#F0ECE6]">
      {/* Subtle warm ambient cursor light */}
      <div
        className="pointer-events-none fixed inset-0 z-30 hidden lg:block"
        style={{
          background: isDark
            ? `radial-gradient(380px circle at ${cursorGlow.x}px ${cursorGlow.y}px, rgba(212, 126, 80, 0.065), transparent 70%)`
            : `radial-gradient(360px circle at ${cursorGlow.x}px ${cursorGlow.y}px, rgba(164, 85, 44, 0.045), transparent 70%)`,
        }}
        aria-hidden="true"
      />

      {/* Iconic Hanging Pull-Cord Dark Mode Switch */}
      <PullCordSwitch isDark={isDark} onToggle={() => setIsDark((prev) => !prev)} />

      <Navbar onOpenHire={() => handleOpenHire()} />

      <main>
        <DoorWallHero
          onOpenHire={() => handleOpenHire()}
          onEnterDoor={handleEnterDoor}
          siteConfig={siteConfig}
        />

        <AboutSection siteConfig={siteConfig} />

        <AbilityCardsSection />

        <WorkSection
          liveProjects={allProjects}
          onSelectSlot={(slot) => {
            setSelectedLiveProjectId(null);
            setSelectedSlotId(slot.id);
          }}
          onSelectLiveProject={(project) => {
            setSelectedSlotId(null);
            setSelectedLiveProjectId(project.id);
          }}
        />

        <ProcessSection />

        {/* Contact / Hire Us Section */}
        <section
          id="contact"
          className="bg-[#E8E4E0] py-20 transition-colors duration-300 dark:bg-[#161514] md:py-28"
        >
          <div className="mx-auto max-w-[1280px] px-6 md:px-10">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
              <RevealBlock className="lg:col-span-5">
                <p className="text-[13px] font-medium text-[#A4552C] dark:text-[#D47E50]">
                  06. Contact / Hire Us
                </p>
                <h2 className="mt-3 text-[clamp(2rem,3.2vw,2.9rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[#1C1917] dark:text-[#F0ECE6]">
                  Let&apos;s build something amazing together.
                </h2>
                <p className="mt-5 max-w-[42ch] text-[15px] leading-[1.68] text-[#5C544D] dark:text-[#B0A79E]">
                  {siteConfig.availability} Reach out directly via email, WhatsApp, or Instagram—or
                  share your project brief using the form.
                </p>

                <div className="mt-10 divide-y divide-[#1C1917]/12 border-y border-[#1C1917]/12 text-[14px] dark:divide-[#F0ECE6]/12 dark:border-[#F0ECE6]/12">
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
                      <ArrowUpRight
                        className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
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
                      <ArrowUpRight
                        className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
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
                      <ArrowUpRight
                        className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </a>
                </div>
              </RevealBlock>

              <RevealBlock delayMs={80} className="lg:col-span-7">
                <div className="rounded-2xl border border-[#1C1917]/12 bg-[#F2EFEA] p-6 transition-colors duration-300 dark:border-[#F0ECE6]/12 dark:bg-[#1D1B1A] md:p-8">
                  <HireMeForm initialService={prefilledService} />
                </div>
              </RevealBlock>
            </div>
          </div>
        </section>

        <ErrorBoundary>
          <ReviewsSection />
        </ErrorBoundary>
      </main>

      <Footer siteConfig={siteConfig} />

      <ProjectLightbox
        project={selectedProject}
        liveProject={selectedLiveProject}
        liveIndexLabel={
          selectedLiveIndex >= 0 ? String(selectedLiveIndex + 1).padStart(2, '0') : '01'
        }
        onClose={handleCloseLightbox}
        onPrev={handlePrevProject}
        onNext={handleNextProject}
        onStartSimilar={handleStartSimilar}
      />

      <HireMeModal
        open={hireModalOpen}
        initialService={prefilledService}
        onClose={() => setHireModalOpen(false)}
      />

      <Suspense fallback={null}>
        <CCAChatWidget
          siteConfig={siteConfig}
          projects={allProjects}
          onSelectProject={(project) => {
            setSelectedSlotId(null);
            setSelectedLiveProjectId(project.id);
          }}
        />
      </Suspense>
    </div>
  );
}
