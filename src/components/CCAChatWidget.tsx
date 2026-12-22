import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import {
  ArrowUpRight,
  Check,
  Instagram,
  Loader2,
  MessageCircle,
  MessageSquareText,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { BRAND, SERVICE_OPTIONS } from '../data/portfolioData';
import { OperationType, db, handleFirestoreError } from '../firebase';
import {
  CCA_QUICK_PROMPTS,
  CCA_WELCOME_MESSAGE,
  buildCCAContext,
} from '../lib/ccaKnowledge';
import {
  INQUIRY_LIMITS,
  sanitizeHttpUrl,
  sanitizeMediaUrl,
  type ProjectRecord,
  type SiteConfigData,
} from '../types/cms';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  suggestedProjectIds?: string[];
  offerInquiry?: boolean;
  recommendedService?: string;
  showContactLinks?: boolean;
  isError?: boolean;
}

interface CCAChatResponse {
  reply?: string;
  suggestedProjects?: string[];
  openInquiryForm?: boolean;
  recommendedService?: string;
  showContactLinks?: boolean;
  error?: string;
}

interface CCAChatWidgetProps {
  siteConfig: SiteConfigData;
  projects: ProjectRecord[];
  onSelectProject: (project: ProjectRecord) => void;
}

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function createWelcomeMessage(): ChatMessage {
  return {
    id: 'cca-welcome',
    role: 'assistant',
    text: CCA_WELCOME_MESSAGE,
  };
}

interface InlineInquiryCardProps {
  initialService?: string;
  whatsappHref: string;
  instagramHref: string;
  onSubmitted: (summary: { name: string; service: string }) => void;
  onCancel: () => void;
}

function InlineInquiryCard({
  initialService,
  whatsappHref,
  instagramHref,
  onSubmitted,
  onCancel,
}: InlineInquiryCardProps) {
  const defaultService =
    initialService && SERVICE_OPTIONS.includes(initialService as (typeof SERVICE_OPTIONS)[number])
      ? initialService
      : SERVICE_OPTIONS[0];

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [service, setService] = useState(defaultService);
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (
      initialService &&
      SERVICE_OPTIONS.includes(initialService as (typeof SERVICE_OPTIONS)[number])
    ) {
      setService(initialService);
    }
  }, [initialService]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanDesc = description.trim();

    if (cleanName.length < INQUIRY_LIMITS.nameMin || cleanName.length > INQUIRY_LIMITS.nameMax) {
      setError(`Please enter your name (${INQUIRY_LIMITS.nameMin}–${INQUIRY_LIMITS.nameMax} chars).`);
      return;
    }
    if (
      cleanEmail.length < INQUIRY_LIMITS.emailMin ||
      cleanEmail.length > INQUIRY_LIMITS.emailMax ||
      !INQUIRY_LIMITS.emailPattern.test(cleanEmail)
    ) {
      setError('Please enter a valid email address.');
      return;
    }
    if (
      cleanDesc.length < INQUIRY_LIMITS.messageMin ||
      cleanDesc.length > INQUIRY_LIMITS.messageMax
    ) {
      setError(
        `Share a short project description (${INQUIRY_LIMITS.messageMin}+ characters).`,
      );
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      await addDoc(collection(db, 'inquiries'), {
        name: cleanName,
        email: cleanEmail,
        phone: '',
        company: '',
        services: [service],
        budget: 'To be discussed (via CCA)',
        message: cleanDesc,
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setDone(true);
      onSubmitted({ name: cleanName, service });
    } catch (err) {
      setError('Could not save your inquiry right now. Please try WhatsApp or Email.');
      try {
        handleFirestoreError(err, OperationType.CREATE, 'inquiries');
      } catch {
        // Structured context logged by handleFirestoreError
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    const waText = encodeURIComponent(
      `Hi CutCodeCreate! I just shared a project inquiry via CCA.\n\nName: ${name.trim()}\nEmail: ${email.trim()}\nProject Type: ${service}\nDetails: ${description.trim()}`,
    );
    return (
      <div className="rounded-xl border border-[#A4552C]/25 bg-[#F7F4F0] p-4 dark:border-[#D47E50]/30 dark:bg-[#161514]">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#A4552C] text-[#F7F4F0] dark:bg-[#C66F42] dark:text-[#141210]">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[13.5px] font-semibold text-[#1C1917] dark:text-[#F0ECE6]">
              Inquiry received, {name.trim().split(' ')[0]}!
            </p>
            <p className="mt-1 text-[12.5px] leading-[1.55] text-[#5C544D] dark:text-[#B0A79E]">
              Hassan &amp; Zaviyaar have your brief for{' '}
              <span className="font-medium text-[#1C1917] dark:text-[#F0ECE6]">{service}</span>.
              Want an even faster reply? Ping us directly:
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href={`${whatsappHref}${whatsappHref.includes('?') ? '&' : '?'}text=${waText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md bg-[#1C1917] px-3 py-1.5 text-[12px] font-medium text-[#F7F4F0] transition-colors hover:bg-[#A4552C] dark:bg-[#F0ECE6] dark:text-[#161514] dark:hover:bg-[#D47E50] dark:hover:text-[#141210]"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                WhatsApp
              </a>
              <a
                href={instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#1C1917]/15 px-3 py-1.5 text-[12px] font-medium text-[#1C1917] transition-colors hover:border-[#A4552C] hover:text-[#A4552C] dark:border-[#F0ECE6]/15 dark:text-[#F0ECE6] dark:hover:border-[#D47E50] dark:hover:text-[#D47E50]"
              >
                <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
                Instagram
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const fieldClass =
    'mt-1 w-full rounded-md border border-[#1C1917]/16 bg-[#E8E4E0]/55 px-3 py-2 text-[13px] text-[#1C1917] placeholder:text-[#776E66] focus:border-[#A4552C] focus:outline-none dark:border-[#F0ECE6]/14 dark:bg-[#1D1B1A] dark:text-[#F0ECE6] dark:placeholder:text-[#7D756D] dark:focus:border-[#D47E50]';

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-3 rounded-xl border border-[#1C1917]/12 bg-[#F7F4F0] p-3.5 dark:border-[#F0ECE6]/12 dark:bg-[#161514]"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[#1C1917]/10 pb-2 dark:border-[#F0ECE6]/10">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#A4552C] dark:text-[#D47E50]">
          Project Brief
        </p>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Hide inquiry form"
          className="text-[11.5px] font-medium text-[#5C544D] transition-colors hover:text-[#1C1917] dark:text-[#B0A79E] dark:hover:text-[#F0ECE6] cursor-pointer"
        >
          Close
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="cca-inquiry-name"
            className="block text-[11.5px] font-medium text-[#1C1917] dark:text-[#F0ECE6]"
          >
            Your Name *
          </label>
          <input
            id="cca-inquiry-name"
            type="text"
            maxLength={INQUIRY_LIMITS.nameMax}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ali Khan"
            className={fieldClass}
          />
        </div>
        <div>
          <label
            htmlFor="cca-inquiry-email"
            className="block text-[11.5px] font-medium text-[#1C1917] dark:text-[#F0ECE6]"
          >
            Email *
          </label>
          <input
            id="cca-inquiry-email"
            type="email"
            maxLength={INQUIRY_LIMITS.emailMax}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@brand.com"
            className={fieldClass}
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="cca-inquiry-service"
          className="block text-[11.5px] font-medium text-[#1C1917] dark:text-[#F0ECE6]"
        >
          Project Type *
        </label>
        <select
          id="cca-inquiry-service"
          value={service}
          onChange={(e) => setService(e.target.value)}
          className={fieldClass}
        >
          {SERVICE_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="cca-inquiry-desc"
          className="block text-[11.5px] font-medium text-[#1C1917] dark:text-[#F0ECE6]"
        >
          Short Project Description *
        </label>
        <textarea
          id="cca-inquiry-desc"
          rows={2}
          maxLength={INQUIRY_LIMITS.messageMax}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Tell us what you need, goals, or inspiration..."
          className={fieldClass}
        />
      </div>

      {error && (
        <p role="alert" className="text-[12px] font-medium text-[#892B1B] dark:text-[#F09A89]">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-md bg-[#A4552C] px-4 py-2 text-[12.5px] font-semibold text-[#F7F4F0] transition-colors hover:bg-[#894421] disabled:cursor-not-allowed disabled:opacity-70 dark:bg-[#C66F42] dark:text-[#141210] dark:hover:bg-[#D98458] cursor-pointer"
      >
        {submitting ? (
          <>
            Sending Brief...
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          </>
        ) : (
          <>
            Send Project Brief
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}

export default function CCAChatWidget({
  siteConfig,
  projects,
  onSelectProject,
}: CCAChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [createWelcomeMessage()]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showInquiryForm, setShowInquiryForm] = useState(false);
  const [suggestedService, setSuggestedService] = useState<string | undefined>(undefined);
  const [hasOpenedOnce, setHasOpenedOnce] = useState(false);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const whatsappHref = sanitizeHttpUrl(siteConfig.whatsappUrl) || BRAND.whatsappUrl;
  const instagramHref = sanitizeHttpUrl(siteConfig.instagramUrl) || BRAND.instagramUrl;

  const projectMap = useMemo(() => {
    const map = new Map<string, ProjectRecord>();
    for (const proj of projects) {
      map.set(proj.id, proj);
    }
    return map;
  }, [projects]);

  useEffect(() => {
    if (!isOpen) return;
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [isOpen, messages, loading, showInquiryForm]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 140);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleToggleOpen = () => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) setHasOpenedOnce(true);
      return next;
    });
  };

  const handleResetChat = () => {
    setMessages([createWelcomeMessage()]);
    setInput('');
    setShowInquiryForm(false);
    setSuggestedService(undefined);
    inputRef.current?.focus();
  };

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = {
      id: createId(),
      role: 'user',
      text: text.slice(0, 1500),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      // Exclude welcome message and any client error notices from API turns
      const apiTurns = nextHistory
        .filter((msg) => msg.id !== 'cca-welcome' && !msg.isError)
        .slice(-16)
        .map((msg) => ({
          role: msg.role,
          text: msg.text,
        }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiTurns,
          context: buildCCAContext(siteConfig, projects),
        }),
      });

      const data = (await response.json().catch(() => ({}))) as CCAChatResponse;

      if (!response.ok || !data.reply) {
        const errorText =
          typeof data.error === 'string' && data.error.trim()
            ? data.error.trim()
            : 'Sorry, I could not respond right now. Please try again or contact us directly on WhatsApp or Instagram.';
        setMessages((prev) => [
          ...prev,
          {
            id: createId(),
            role: 'assistant',
            text: errorText,
            showContactLinks: true,
            offerInquiry: true,
            isError: true,
          },
        ]);
        return;
      }

      if (data.recommendedService) {
        setSuggestedService(data.recommendedService);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: createId(),
          role: 'assistant',
          text: data.reply || '',
          suggestedProjectIds: Array.isArray(data.suggestedProjects)
            ? data.suggestedProjects.filter((id) => projectMap.has(id)).slice(0, 3)
            : [],
          offerInquiry: Boolean(data.openInquiryForm),
          recommendedService: data.recommendedService || undefined,
          showContactLinks: Boolean(data.showContactLinks),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: createId(),
          role: 'assistant',
          text: 'Network issue connecting to CCA right now. You can still share your project brief below or reach us instantly on WhatsApp or Instagram!',
          showContactLinks: true,
          offerInquiry: true,
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (event: FormEvent) => {
    event.preventDefault();
    void sendMessage(input);
  };

  const handleInputKeyDown = (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void sendMessage(input);
    }
  };

  const handleOpenProjectFromChat = (project: ProjectRecord) => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setIsOpen(false);
    }
    onSelectProject(project);
  };

  const hasUserMessages = messages.some((msg) => msg.role === 'user');

  return (
    <>
      {/* Chat Panel */}
      {isOpen && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label="CCA — CutCodeCreate AI Assistant"
          className="animate-modal-rise fixed inset-x-3 bottom-3 z-40 flex h-[84dvh] max-h-[84dvh] flex-col overflow-hidden rounded-2xl border border-[#1C1917]/15 bg-[#E8E4E0] text-[#1C1917] shadow-[0_24px_64px_rgba(22,21,20,0.34)] dark:border-[#F0ECE6]/14 dark:bg-[#1D1B1A] dark:text-[#F0ECE6] dark:shadow-[0_24px_68px_rgba(0,0,0,0.68)] sm:inset-x-auto sm:bottom-22 sm:right-6 sm:h-[600px] sm:max-h-[calc(100dvh-6.75rem)] sm:w-[400px]"
        >
          {/* Branded Header */}
          <header className="relative flex shrink-0 items-center justify-between gap-3 border-b border-[#1C1917]/10 bg-[#171321] px-4 py-3.5 text-[#F0ECE6] dark:border-[#F0ECE6]/10">
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_12%_20%,rgba(212,126,80,0.22),transparent_55%),radial-gradient(circle_at_90%_80%,rgba(92,66,133,0.3),transparent_58%)]"
              aria-hidden="true"
            />
            <div className="relative flex min-w-0 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#F0ECE6]/18 bg-[#A4552C] text-[#F7F4F0] shadow-sm dark:bg-[#C66F42] dark:text-[#141210]">
                <Sparkles className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="truncate text-[15px] font-semibold tracking-[-0.01em] text-[#F0ECE6]">
                    CCA
                  </h2>
                  <span className="rounded border border-[#F0ECE6]/18 bg-[#F0ECE6]/8 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[#E6DDD4]">
                    AI
                  </span>
                </div>
                <p className="truncate text-[11.5px] text-[#CFC5BA]">
                  CutCodeCreate Assistant
                </p>
              </div>
            </div>

            <div className="relative flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => setShowInquiryForm((prev) => !prev)}
                className="rounded-md border border-[#F0ECE6]/16 bg-[#F0ECE6]/8 px-2.5 py-1.5 text-[11.5px] font-medium text-[#F0ECE6] transition-colors hover:border-[#D47E50]/70 hover:bg-[#D47E50] hover:text-[#141210] cursor-pointer"
              >
                {showInquiryForm ? 'Hide Brief' : 'Start Project'}
              </button>
              <button
                type="button"
                onClick={handleResetChat}
                aria-label="Reset conversation"
                title="Reset conversation"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#CFC5BA] transition-colors hover:bg-[#F0ECE6]/12 hover:text-[#F0ECE6] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close CCA chat"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#CFC5BA] transition-colors hover:bg-[#F0ECE6]/12 hover:text-[#F0ECE6] cursor-pointer"
              >
                <X className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Messages Scroll Area */}
          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              const recommendedProjects = (msg.suggestedProjectIds || [])
                .map((id) => projectMap.get(id))
                .filter((item): item is ProjectRecord => Boolean(item));

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-[1.58] whitespace-pre-line ${
                      isUser
                        ? 'rounded-br-sm bg-[#A4552C] text-[#F7F4F0] dark:bg-[#C66F42] dark:text-[#141210]'
                        : msg.isError
                          ? 'rounded-bl-sm border border-[#892B1B]/25 bg-[#F2EFEA] text-[#5C3028] dark:border-[#F09A89]/25 dark:bg-[#161514] dark:text-[#F0C2B9]'
                          : 'rounded-bl-sm border border-[#1C1917]/10 bg-[#F2EFEA] text-[#1C1917] dark:border-[#F0ECE6]/10 dark:bg-[#161514] dark:text-[#F0ECE6]'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {/* Clickable Portfolio Project Suggestions */}
                  {recommendedProjects.length > 0 && (
                    <div className="mt-2.5 flex w-full max-w-[92%] flex-col gap-2">
                      {recommendedProjects.map((project) => {
                        const thumbUrl = sanitizeMediaUrl(project.imageUrl);
                        return (
                          <button
                            key={project.id}
                            type="button"
                            onClick={() => handleOpenProjectFromChat(project)}
                            className="group flex w-full items-center gap-3 rounded-xl border border-[#1C1917]/12 bg-[#F7F4F0] p-2 text-left transition-all duration-150 hover:border-[#A4552C]/55 hover:bg-[#FFFFFF] dark:border-[#F0ECE6]/12 dark:bg-[#161514] dark:hover:border-[#D47E50]/55 dark:hover:bg-[#23201E] cursor-pointer"
                          >
                            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#171321]">
                              {thumbUrl ? (
                                <img
                                  src={thumbUrl}
                                  alt={project.title}
                                  className="h-full w-full object-cover"
                                  loading="lazy"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center font-mono text-[10px] text-[#CFC5BA]">
                                  CCC
                                </div>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[12.5px] font-semibold text-[#1C1917] group-hover:text-[#A4552C] dark:text-[#F0ECE6] dark:group-hover:text-[#D47E50]">
                                {project.title}
                              </p>
                              <p className="truncate text-[11px] text-[#5C544D] dark:text-[#B0A79E]">
                                {project.categoryLabel || project.category}
                              </p>
                            </div>
                            <ArrowUpRight
                              className="h-4 w-4 shrink-0 text-[#776E66] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#A4552C] dark:text-[#9A9086] dark:group-hover:text-[#D47E50]"
                              aria-hidden="true"
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Contextual Inquiry / Direct Contact Actions */}
                  {(msg.offerInquiry || msg.showContactLinks) && (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {msg.offerInquiry && !showInquiryForm && (
                        <button
                          type="button"
                          onClick={() => {
                            if (msg.recommendedService) {
                              setSuggestedService(msg.recommendedService);
                            }
                            setShowInquiryForm(true);
                          }}
                          className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md bg-[#1C1917] px-2.5 py-1 text-[11.5px] font-medium text-[#F7F4F0] transition-colors hover:bg-[#A4552C] dark:bg-[#F0ECE6] dark:text-[#161514] dark:hover:bg-[#D47E50] dark:hover:text-[#141210] cursor-pointer"
                        >
                          <Sparkles className="h-3 w-3" aria-hidden="true" />
                          Share Project Details
                        </button>
                      )}
                      {msg.showContactLinks && (
                        <>
                          <a
                            href={whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-[#1C1917]/15 bg-[#F7F4F0] px-2.5 py-1 text-[11.5px] font-medium text-[#1C1917] transition-colors hover:border-[#A4552C] hover:text-[#A4552C] dark:border-[#F0ECE6]/15 dark:bg-[#161514] dark:text-[#F0ECE6] dark:hover:border-[#D47E50] dark:hover:text-[#D47E50]"
                          >
                            <MessageCircle className="h-3 w-3" aria-hidden="true" />
                            WhatsApp
                          </a>
                          <a
                            href={instagramHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-[#1C1917]/15 bg-[#F7F4F0] px-2.5 py-1 text-[11.5px] font-medium text-[#1C1917] transition-colors hover:border-[#A4552C] hover:text-[#A4552C] dark:border-[#F0ECE6]/15 dark:bg-[#161514] dark:text-[#F0ECE6] dark:hover:border-[#D47E50] dark:hover:text-[#D47E50]"
                          >
                            <Instagram className="h-3 w-3" aria-hidden="true" />
                            Instagram
                          </a>
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Starter Prompts (before first user turn) */}
            {!hasUserMessages && !loading && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {CCA_QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="rounded-lg border border-[#1C1917]/14 bg-[#F7F4F0] px-2.5 py-1.5 text-[12px] font-medium text-[#1C1917] transition-colors hover:border-[#A4552C] hover:text-[#A4552C] dark:border-[#F0ECE6]/14 dark:bg-[#161514] dark:text-[#EAE3DC] dark:hover:border-[#D47E50] dark:hover:text-[#D47E50] cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {/* Inline Project Brief Collector */}
            {showInquiryForm && (
              <InlineInquiryCard
                initialService={suggestedService}
                whatsappHref={whatsappHref}
                instagramHref={instagramHref}
                onCancel={() => setShowInquiryForm(false)}
                onSubmitted={({ name, service }) => {
                  setMessages((prev) => [
                    ...prev,
                    {
                      id: createId(),
                      role: 'assistant',
                      text: `Awesome, ${name.split(' ')[0]}! Your brief for ${service} is saved directly for Hassan & Zaviyaar. Feel free to ask anything else or jump onto WhatsApp for a quicker chat.`,
                      showContactLinks: true,
                    },
                  ]);
                }}
              />
            )}

            {/* Typing Indicator */}
            {loading && (
              <div className="flex items-start">
                <div
                  role="status"
                  aria-label="CCA is typing"
                  className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-[#1C1917]/10 bg-[#F2EFEA] px-3.5 py-3 dark:border-[#F0ECE6]/10 dark:bg-[#161514]"
                >
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#A4552C] [animation-delay:-0.2s] dark:bg-[#D47E50]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#A4552C] [animation-delay:-0.1s] dark:bg-[#D47E50]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#A4552C] dark:bg-[#D47E50]" />
                </div>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Direct Contact Strip & Input Composer */}
          <footer className="shrink-0 border-t border-[#1C1917]/10 bg-[#F2EFEA] px-3.5 pb-3 pt-2.5 dark:border-[#F0ECE6]/10 dark:bg-[#161514]">
            <div className="mb-2 flex items-center justify-between gap-2 text-[11px] text-[#5C544D] dark:text-[#A69C92]">
              <span className="truncate font-mono uppercase tracking-[0.04em]">
                Direct contact
              </span>
              <div className="flex items-center gap-3">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#1C1917] transition-colors hover:text-[#A4552C] dark:text-[#F0ECE6] dark:hover:text-[#D47E50]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#A4552C] dark:text-[#D47E50]" aria-hidden="true" />
                  WhatsApp
                </a>
                <a
                  href={instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#1C1917] transition-colors hover:text-[#A4552C] dark:text-[#F0ECE6] dark:hover:text-[#D47E50]"
                >
                  <Instagram className="h-3.5 w-3.5 text-[#A4552C] dark:text-[#D47E50]" aria-hidden="true" />
                  Instagram
                </a>
              </div>
            </div>

            <form onSubmit={handleFormSubmit} className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                rows={1}
                maxLength={1500}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Ask about services, projects, or start a brief..."
                aria-label="Message CCA"
                className="max-h-24 min-h-[42px] flex-1 resize-none rounded-xl border border-[#1C1917]/16 bg-[#F7F4F0] px-3.5 py-2.5 text-[13.5px] leading-[1.4] text-[#1C1917] placeholder:text-[#776E66] focus:border-[#A4552C] focus:outline-none dark:border-[#F0ECE6]/14 dark:bg-[#1D1B1A] dark:text-[#F0ECE6] dark:placeholder:text-[#7D756D] dark:focus:border-[#D47E50]"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-[#A4552C] text-[#F7F4F0] transition-colors hover:bg-[#894421] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#C66F42] dark:text-[#141210] dark:hover:bg-[#D98458] cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </form>
          </footer>
        </section>
      )}

      {/* Floating Bottom-Right Chat Button */}
      <button
        type="button"
        onClick={handleToggleOpen}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close CCA chat assistant' : 'Open CCA AI chat assistant'}
        className={`group fixed bottom-5 right-5 z-40 items-center gap-2.5 rounded-full border border-[#F0ECE6]/16 bg-[#171321] text-[#F0ECE6] shadow-[0_12px_32px_rgba(22,21,20,0.34)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D47E50]/70 hover:bg-[#A4552C] dark:border-[#F0ECE6]/18 dark:bg-[#C66F42] dark:text-[#141210] dark:shadow-[0_12px_36px_rgba(0,0,0,0.55)] dark:hover:bg-[#D98458] sm:bottom-6 sm:right-6 cursor-pointer ${
          isOpen
            ? 'hidden sm:inline-flex h-12 w-12 justify-center p-0'
            : 'inline-flex h-13 px-4 sm:h-13 sm:px-4.5'
        }`}
      >
        {!isOpen && !hasOpenedOnce && (
          <span
            className="pointer-events-none absolute -inset-1 rounded-full border border-[#A4552C]/45 animate-ping dark:border-[#D47E50]/40 motion-reduce:hidden"
            aria-hidden="true"
            style={{ animationDuration: '2.8s' }}
          />
        )}
        {isOpen ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <>
            <span className="relative inline-flex items-center justify-center">
              <MessageSquareText className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-[13.5px] font-semibold tracking-[-0.01em] whitespace-nowrap">
              Ask CCA
            </span>
          </>
        )}
      </button>
    </>
  );
}
