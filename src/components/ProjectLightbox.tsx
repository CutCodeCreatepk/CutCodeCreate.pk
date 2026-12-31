import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink, VolumeX, X } from 'lucide-react';
import type { ProjectSlotItem } from '../data/portfolioData';
import { sanitizeHttpUrl, sanitizeMediaUrl, type ProjectRecord } from '../types/cms';

interface ProjectLightboxProps {
  project: ProjectSlotItem | null;
  liveProject?: ProjectRecord | null;
  liveIndexLabel?: string;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onStartSimilar: (category: string) => void;
}

export default function ProjectLightbox({
  project,
  liveProject = null,
  liveIndexLabel = '01',
  onClose,
  onPrev,
  onNext,
  onStartSimilar,
}: ProjectLightboxProps) {
  const isOpen = Boolean(project || liveProject);
  const [activeMediaIndex, setActiveMediaIndex] = useState<number>(0);

  const activeItemKey = liveProject?.id ?? project?.id ?? '';

  useEffect(() => {
    setActiveMediaIndex(0);
  }, [activeItemKey]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft') onPrev();
      if (event.key === 'ArrowRight') onNext();
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose, onPrev, onNext]);

  if (!project && !liveProject) return null;

  const isLive = Boolean(liveProject);
  const title = liveProject ? liveProject.title : project!.title;
  const category = liveProject ? liveProject.category : project!.category;
  const categoryDisplay = liveProject?.categoryLabel || category;
  const clientLabel = liveProject ? liveProject.client : project!.clientLabel;
  const yearLabel = liveProject ? liveProject.year : project!.yearLabel;
  const summary = liveProject ? liveProject.summary : project!.summary;
  const indexBadge = liveProject ? `Project ${liveIndexLabel}` : `Slot ${project!.index}`;
  const safeImageUrl = liveProject ? sanitizeMediaUrl(liveProject.imageUrl) : '';
  const safeVideoUrl = liveProject ? sanitizeMediaUrl(liveProject.videoUrl) : '';
  const isVerticalVideo = Boolean(safeVideoUrl && liveProject?.aspectHint === 'vertical');
  const isMutedVideo = Boolean(liveProject?.mutedVideo);
  const safeLiveUrl = liveProject ? sanitizeHttpUrl(liveProject.liveUrl) : '';
  const listHeading = liveProject ? 'Deliverables' : 'Case Study Details Ready to Populate';
  const listItems = liveProject ? liveProject.deliverables : project!.fieldsReady;

  const safeScreenshots = (liveProject?.screenshots ?? [])
    .map((shot) => ({
      url: sanitizeMediaUrl(shot.url),
      caption: shot.caption || 'Screenshot',
    }))
    .filter((shot) => Boolean(shot.url));

  const mediaSlides: Array<{ type: 'video' | 'image'; url: string; label: string }> = [];
  if (safeVideoUrl) {
    mediaSlides.push({
      type: 'video',
      url: safeVideoUrl,
      label: isVerticalVideo ? 'Reel Video' : 'Site Walkthrough',
    });
  }
  if (safeScreenshots.length > 0) {
    if (!safeVideoUrl && safeImageUrl) {
      mediaSlides.push({ type: 'image', url: safeImageUrl, label: 'Overview' });
    }
    safeScreenshots.forEach((shot) => {
      mediaSlides.push({ type: 'image', url: shot.url, label: shot.caption });
    });
  }
  const activeSlide =
    mediaSlides.length > 0 ? mediaSlides[Math.min(activeMediaIndex, mediaSlides.length - 1)] : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/75 p-4 backdrop-blur-sm dark:bg-black/80 md:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-rise relative flex max-h-[92vh] w-full max-w-[920px] flex-col overflow-hidden rounded-2xl border border-[#1C1917]/10 bg-[#F2EFEA] text-[#1C1917] shadow-2xl dark:border-[#F0ECE6]/12 dark:bg-[#1D1B1A] dark:text-[#F0ECE6]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#1C1917]/12 px-6 py-4 dark:border-[#F0ECE6]/12 md:px-8">
          <div className="flex items-center gap-2 text-[13px] text-[#5C544D] truncate dark:text-[#B0A79E]">
            <span className="font-mono tabular-nums text-[#A4552C] dark:text-[#D47E50]">
              {indexBadge}
            </span>
            <span aria-hidden="true">&middot;</span>
            <span className="truncate">{categoryDisplay}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project detail view"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#1C1917]/15 text-[#1C1917] transition-colors hover:bg-[#1C1917] hover:text-[#F7F4F0] dark:border-[#F0ECE6]/15 dark:text-[#F0ECE6] dark:hover:bg-[#F0ECE6] dark:hover:text-[#161514] cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-8 md:px-10 md:py-10">
          <h2
            id="lightbox-title"
            className="text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em] text-[#1C1917] dark:text-[#F0ECE6]"
          >
            {title}
          </h2>
          <p className="mt-3 text-[15px] text-[#5C544D] dark:text-[#B0A79E]">
            {clientLabel} &middot; {categoryDisplay} &middot; Year: {yearLabel}
          </p>

          {activeSlide?.type === 'video' || (!activeSlide && safeVideoUrl) ? (
            <div className="relative mt-7 flex flex-col items-center justify-center overflow-hidden rounded-xl border border-[#1C1917]/12 bg-[#171321] p-4 sm:p-6 dark:border-[#F0ECE6]/12">
              {safeImageUrl && isVerticalVideo && (
                <img
                  src={safeImageUrl}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-22 blur-2xl"
                />
              )}
              <video
                key={safeVideoUrl}
                src={safeVideoUrl}
                poster={safeImageUrl || undefined}
                controls
                playsInline
                preload="metadata"
                autoPlay={isMutedVideo}
                loop={isMutedVideo}
                muted={isMutedVideo}
                controlsList={isMutedVideo ? 'nodownload noplaybackrate' : undefined}
                onVolumeChange={
                  isMutedVideo
                    ? (e) => {
                        if (!e.currentTarget.muted || e.currentTarget.volume !== 0) {
                          e.currentTarget.muted = true;
                          e.currentTarget.volume = 0;
                        }
                      }
                    : undefined
                }
                className={`relative z-10 rounded-lg bg-black shadow-[0_20px_60px_rgba(0,0,0,0.55)] ${
                  isVerticalVideo
                    ? 'max-h-[560px] w-auto max-w-full aspect-[9/16]'
                    : 'w-full aspect-[16/9] object-contain'
                }`}
              >
                Your browser does not support embedded video playback.
              </video>
              {isMutedVideo && (
                <p className="relative z-10 mt-3 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#C6BCD4]/80">
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                  Audio removed — silent screen recording
                </p>
              )}
            </div>
          ) : activeSlide?.type === 'image' ? (
            <div className="mt-7 overflow-hidden rounded-xl border border-[#1C1917]/12 bg-[#171321] dark:border-[#F0ECE6]/12">
              <img
                src={activeSlide.url}
                alt={`${title} — ${activeSlide.label} by CutCodeCreate`}
                className="aspect-[16/9] w-full object-contain bg-[#110E19]"
              />
            </div>
          ) : safeImageUrl && liveProject?.aspectHint === 'vertical' ? (
            <div className="relative mt-7 flex items-center justify-center overflow-hidden rounded-xl border border-[#1C1917]/12 bg-[#171321] p-4 sm:p-6 dark:border-[#F0ECE6]/12">
              <img
                src={safeImageUrl}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-26 blur-2xl"
              />
              <img
                src={safeImageUrl}
                alt={`${title} — ${categoryDisplay} by CutCodeCreate`}
                className="relative z-10 max-h-[600px] w-auto max-w-full rounded-lg border border-[#F5F2F8]/18 object-contain shadow-[0_20px_60px_rgba(0,0,0,0.55)]"
              />
            </div>
          ) : safeImageUrl ? (
            <div className="mt-7 overflow-hidden rounded-xl border border-[#1C1917]/12 bg-[#171321] dark:border-[#F0ECE6]/12">
              <img
                src={safeImageUrl}
                alt={`${title} — ${categoryDisplay} by CutCodeCreate`}
                className="aspect-[16/9] w-full object-cover"
              />
            </div>
          ) : (
            <div className="mt-7 flex aspect-[16/9] w-full flex-col justify-between rounded-xl border border-[#1C1917]/10 bg-[#171321] p-7 text-[#F5F2F8] dark:border-[#F0ECE6]/10 md:p-10">
              <span className="font-mono text-[12px] text-[#C6BCD4]">
                {isLive ? categoryDisplay : 'Media Area Ready'}
              </span>
              <div>
                <p className="text-[clamp(1.4rem,2.6vw,2.15rem)] font-semibold tracking-tight">
                  {isLive ? title : 'Screenshots, video previews & live project links plug in here.'}
                </p>
                <p className="mt-3 max-w-lg text-[14px] text-[#E6E0EE]/78">{summary}</p>
              </div>
              <span className="text-[12px] text-[#E6E0EE]/58">
                {isLive ? `CutCodeCreate.pk · ${yearLabel}` : 'CutCodeCreate.pk Case Study Template'}
              </span>
            </div>
          )}

          {mediaSlides.length > 1 && (
            <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Project media gallery">
              {mediaSlides.map((slide, idx) => {
                const active = activeMediaIndex === idx;
                return (
                  <button
                    key={`${slide.type}-${slide.url}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveMediaIndex(idx)}
                    className={`min-h-[38px] rounded-md border px-3.5 py-1.5 text-[13px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[#1C1917] bg-[#1C1917] text-[#F7F4F0] dark:border-[#F0ECE6] dark:bg-[#F0ECE6] dark:text-[#161514]'
                        : 'border-[#1C1917]/16 bg-transparent text-[#5C544D] hover:border-[#1C1917]/40 hover:text-[#1C1917] dark:border-[#F0ECE6]/16 dark:text-[#B0A79E] dark:hover:border-[#F0ECE6]/40 dark:hover:text-[#F0ECE6]'
                    }`}
                  >
                    {slide.label}
                  </button>
                );
              })}
            </div>
          )}

          {(safeVideoUrl || safeImageUrl) && (
            <p className="mt-6 max-w-[68ch] text-[15px] leading-[1.7] text-[#5C544D] dark:text-[#B0A79E]">
              {summary}
            </p>
          )}

          {listItems.length > 0 && (
            <div className="mt-8 border-t border-[#1C1917]/12 pt-6 dark:border-[#F0ECE6]/12">
              <h3 className="text-[15px] font-semibold text-[#1C1917] dark:text-[#F0ECE6]">
                {listHeading}
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {listItems.map((field, idx) => (
                  <div
                    key={`${field}-${idx}`}
                    className="flex items-center gap-3 border-b border-[#1C1917]/10 pb-2.5 text-[14px] text-[#5C544D] dark:border-[#F0ECE6]/10 dark:text-[#B0A79E]"
                  >
                    <span className="font-mono text-[12px] tabular-nums text-[#A4552C] dark:text-[#D47E50]">
                      0{idx + 1}
                    </span>
                    <span>{field}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-col justify-between gap-4 border-t border-[#1C1917]/12 pt-6 dark:border-[#F0ECE6]/12 sm:flex-row sm:items-center">
            <p className="text-[13px] text-[#5C544D] dark:text-[#B0A79E]">
              Want us to build something in {category}?
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {safeLiveUrl && (
                <a
                  href={safeLiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md border border-[#1C1917]/20 px-4 py-2 text-[14px] font-medium text-[#1C1917] whitespace-nowrap shrink-0 transition-colors hover:bg-[#1C1917] hover:text-[#F7F4F0] dark:border-[#F0ECE6]/20 dark:text-[#F0ECE6] dark:hover:bg-[#F0ECE6] dark:hover:text-[#161514]"
                >
                  Open Live Project
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
              <button
                type="button"
                onClick={() => onStartSimilar(category)}
                className="inline-flex min-h-[42px] items-center justify-center rounded-md bg-[#A4552C] px-5 py-2 text-[14px] font-medium text-[#F7F4F0] whitespace-nowrap shrink-0 transition-colors hover:bg-[#894421] dark:bg-[#C66F42] dark:text-[#141210] dark:hover:bg-[#D98458] cursor-pointer"
              >
                Inquire About This Service
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[#1C1917]/12 bg-[#E8E4E0] px-6 py-3.5 dark:border-[#F0ECE6]/12 dark:bg-[#161514] md:px-8">
          <button
            type="button"
            onClick={onPrev}
            className="inline-flex min-h-[40px] items-center gap-2 text-[14px] font-medium text-[#1C1917] transition-colors hover:text-[#A4552C] dark:text-[#F0ECE6] dark:hover:text-[#D47E50] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {isLive ? 'Previous Project' : 'Previous Slot'}
          </button>

          <button
            type="button"
            onClick={onNext}
            className="inline-flex min-h-[40px] items-center gap-2 text-[14px] font-medium text-[#1C1917] transition-colors hover:text-[#A4552C] dark:text-[#F0ECE6] dark:hover:text-[#D47E50] cursor-pointer"
          >
            {isLive ? 'Next Project' : 'Next Slot'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
