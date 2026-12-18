import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Instagram, Mail, MessageCircle } from 'lucide-react';
import Navbar from './components/Navbar';
import PullCordSwitch from './components/PullCordSwitch';
import DoorWallHero from './components/DoorWallHero';
import { AboutSection, ProcessSection } from './components/AboutAndProcess';
import AbilityCardsSection from './components/AbilityCardsSection';
import WorkSection from './components/WorkSection';
import TestimonialsSection from './components/TestimonialsSection';
import ProjectLightbox from './components/ProjectLightbox';
import HireMeModal, { HireMeForm } from './components/HireMeModal';
import Footer from './components/Footer';
import RevealBlock from './components/RevealBlock';
import { BRAND, PROJECT_SLOTS, type ProjectSlotItem } from './data/portfolioData';

const THEME_STORAGE_KEY = 'ccc-theme-mode';

export default function App() {
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [hireModalOpen, setHireModalOpen] = useState(false);
  const [prefilledService, setPrefilledService] = useState<string | undefined>(undefined);
  const [cursorGlow, setCursorGlow] = useState({ x: -400, y: -400 });
  const [founderPhotos, setFounderPhotos] = useState<Record<string, string>>({});
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage quota errors in restricted sandboxes
    }
  }, [isDark]);

  useEffect(() => {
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
  }, []);

  const selectedIndex = useMemo(
    () => PROJECT_SLOTS.findIndex((item) => item.id === selectedSlotId),
    [selectedSlotId],
  );

  const selectedProject: ProjectSlotItem | null =
    selectedIndex >= 0 ? PROJECT_SLOTS[selectedIndex] : null;

  const handleOpenHire = (service?: string) => {
    setPrefilledService(service);
    setHireModalOpen(true);
  };

  const handleUploadPhoto = (founderId: string, file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFounderPhotos((prev) => ({ ...prev, [founderId]: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePrevProject = () => {
    if (selectedIndex < 0) return;
    const prevIdx = (selectedIndex - 1 + PROJECT_SLOTS.length) % PROJECT_SLOTS.length;
    setSelectedSlotId(PROJECT_SLOTS[prevIdx].id);
  };

  const handleNextProject = () => {
    if (selectedIndex < 0) return;
    const nextIdx = (selectedIndex + 1) % PROJECT_SLOTS.length;
    setSelectedSlotId(PROJECT_SLOTS[nextIdx].id);
  };

  const handleStartSimilar = (category: string) => {
    setSelectedSlotId(null);
    handleOpenHire(category);
  };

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
          founderPhotos={founderPhotos}
          onUploadPhoto={handleUploadPhoto}
          onOpenHire={() => handleOpenHire()}
        />

        <AboutSection founderPhotos={founderPhotos} onUploadPhoto={handleUploadPhoto} />

        <AbilityCardsSection />

        <WorkSection onSelectSlot={(slot) => setSelectedSlotId(slot.id)} />

        <ProcessSection />

        <TestimonialsSection />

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
                  {BRAND.availability} Reach out directly via email, WhatsApp, or Instagram—or
                  share your project brief using the form.
                </p>

                <div className="mt-10 divide-y divide-[#1C1917]/12 border-y border-[#1C1917]/12 text-[14px] dark:divide-[#F0ECE6]/12 dark:border-[#F0ECE6]/12">
                  <a
                    href={BRAND.emailUrl}
                    className="group flex items-center justify-between gap-4 py-4 text-[#1C1917] transition-all duration-200 hover:pl-1.5 hover:text-[#A4552C] dark:text-[#F0ECE6] dark:hover:text-[#D47E50]"
                  >
                    <span className="inline-flex items-center gap-3 font-medium">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#1C1917]/12 bg-[#F2EFEA] text-[#A4552C] transition-all duration-200 group-hover:border-[#A4552C]/40 group-hover:bg-[#A4552C] group-hover:text-[#F7F4F0] dark:border-[#F0ECE6]/12 dark:bg-[#1D1B1A] dark:text-[#D47E50] dark:group-hover:bg-[#D47E50] dark:group-hover:text-[#141210]">
                        <Mail className="h-4 w-4" aria-hidden="true" />
                      </span>
                      Email
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#5C544D] transition-colors group-hover:text-[#A4552C] dark:text-[#B0A79E] dark:group-hover:text-[#D47E50]">
                      {BRAND.email}
                      <ArrowUpRight
                        className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </a>

                  <a
                    href={BRAND.whatsappUrl}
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
                      {BRAND.whatsappDisplay}
                      <ArrowUpRight
                        className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </a>

                  <a
                    href={BRAND.instagramUrl}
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
                      @{BRAND.instagramHandle}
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
      </main>

      <Footer />

      <ProjectLightbox
        project={selectedProject}
        onClose={() => setSelectedSlotId(null)}
        onPrev={handlePrevProject}
        onNext={handleNextProject}
        onStartSimilar={handleStartSimilar}
      />

      <HireMeModal
        open={hireModalOpen}
        initialService={prefilledService}
        onClose={() => setHireModalOpen(false)}
      />
    </div>
  );
}
