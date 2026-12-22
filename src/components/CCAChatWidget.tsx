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

// Exact Midnight Purple liquid palette matching the portfolio service cards
const MIDNIGHT_PURPLE = {
  base: '#171321',
  deep: '#29213D',
  muted: '#44315F',
  soft: '#665080',
  accentText: '#C6BCD4',
};

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  suggestedProjectIds?: string[];
  offerInquiry?: boolean;
  recommendedService?: string;
  showContactLinks?: boolean;
  isError?: boolean;
  isStreaming?: boolean;
}

interface CCAMetaEvent {
  suggestedProjects?: string[];
  openInquiryForm?: boolean;
  recommendedService?: string;
  showContactLinks?: boolean;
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

/** Safely render **bold** spans as React elements (no raw HTML injection) */
function renderFormattedText(text: string) {
  const parts = text.split(/(\*\*[^*\n]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#F5F2F8]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

/** Shared flowing Midnight Purple liquid aurora background from AbilityCardsSection */
function MidnightLiquidBackdrop({ roundedClass = 'rounded-2xl' }: { roundedClass?: string }) {
  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${roundedClass}`}
      aria-hidden="true"
    >
      {/* Continuously flowing Midnight Purple (#171321) base liquid gradient */}
      <div
        className="midnight-card-bg midnight-flow-a absolute inset-0 brightness-[0.98]"
        style={{
          backgroundImage: `linear-gradient(140deg, ${MIDNIGHT_PURPLE.base} 0%, ${MIDNIGHT_PURPLE.base} 20%, ${MIDNIGHT_PURPLE.deep} 38%, ${MIDNIGHT_PURPLE.muted} 54%, ${MIDNIGHT_PURPLE.soft} 64%, ${MIDNIGHT_PURPLE.deep} 80%, ${MIDNIGHT_PURPLE.base} 100%)`,
          animationDuration: '13s',
          animationDelay: '-1.5s',
        }}
      />

      {/* First Muted-to-Soft Purple aurora wave */}
      <div
        className="midnight-wave-1 absolute -top-[16%] left-[2%] h-[68%] w-[92%] rounded-full blur-[34px] mix-blend-screen"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(102,80,128,0.62) 0%, rgba(68,49,95,0.38) 48%, transparent 76%)',
          animationDuration: '14s',
          animationDelay: '-2s',
        }}
      />

      {/* Second Deep-to-Soft Purple liquid wave */}
      <div
        className="midnight-wave-2 absolute -bottom-[16%] right-[0%] h-[64%] w-[88%] rounded-full blur-[32px] mix-blend-screen"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(102,80,128,0.52) 0%, rgba(41,33,61,0.38) 46%, transparent 75%)',
          animationDuration: '16s',
          animationDelay: '-5s',
        }}
      />

      {/* Subtle Soft Purple sheen drifting diagonally */}
      <div
        className="midnight-sheen absolute inset-y-[-20%] left-0 w-[44%]"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(162,146,184,0.18) 50%, transparent 100%)',
          animationDuration: '12.5s',
          animationDelay: '-3.5s',
        }}
      />

      {/* Readability vignette keeping text razor-sharp and comfortable on the eyes */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(175deg, rgba(18,14,27,0.44) 0%, rgba(20,16,30,0.54) 48%, rgba(14,11,21,0.72) 100%)',
        }}
      />

      {/* Delicate muted purple specular top hairline */}
      <div
        className="absolute inset-x-0 top-0 h-[1px] opacity-75"
        style={{
          background:
            'linear-gradient(90deg, transparent 10%, rgba(162,146,184,0.48) 50%, transparent 90%)',
        }}
      />
    </div>
  );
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
      <div className="rounded-xl border border-[#D47E50]/35 bg-[#171321]/80 p-4 backdrop-blur-md">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#C66F42] text-[#141210]">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[13.5px] font-semibold text-[#F5F2F8]">
              Inquiry received, {name.trim().split(' ')[0]}!
            </p>
            <p className="mt-1 text-[12.5px] leading-[1.55] text-[#DDD6E8]/85">
              Hassan &amp; Zaviyaar have your brief for{' '}
              <span className="font-medium text-[#F5F2F8]">{service}</span>. Want an even faster
              reply? Ping us directly:
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href={`${whatsappHref}${whatsappHref.includes('?') ? '&' : '?'}text=${waText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md bg-[#F0ECE6] px-3 py-1.5 text-[12px] font-medium text-[#161514] transition-colors hover:bg-[#D47E50]"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                WhatsApp
              </a>
              <a
                href={instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#A292B8]/30 bg-[#29213D]/60 px-3 py-1.5 text-[12px] font-medium text-[#F5F2F8] transition-colors hover:border-[#D47E50] hover:text-[#D47E50]"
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
    'mt-1 w-full rounded-md border border-[#A292B8]/25 bg-[#120E1C]/80 px-3 py-2 text-[13px] text-[#F5F2F8] placeholder:text-[#A89DBB] focus:border-[#D47E50] focus:outline-none';

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-3 rounded-xl border border-[#A292B8]/26 bg-[#171321]/80 p-3.5 backdrop-blur-md"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[#A292B8]/18 pb-2">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#D47E50]">
          Project Brief
        </p>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Hide inquiry form"
          className="text-[11.5px] font-medium text-[#C6BCD4] transition-colors hover:text-[#F5F2F8] cursor-pointer"
        >
          Close
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="cca-inquiry-name"
            className="block text-[11.5px] font-medium text-[#ECE8F2]"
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
            className="block text-[11.5px] font-medium text-[#ECE8F2]"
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
          className="block text-[11.5px] font-medium text-[#ECE8F2]"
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
            <option key={option} value={option} className="bg-[#171321] text-[#F5F2F8]">
              {option}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="cca-inquiry-desc"
          className="block text-[11.5px] font-medium text-[#ECE8F2]"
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
        <p role="alert" className="text-[12px] font-medium text-[#F5A89B]">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-md bg-[#C66F42] px-4 py-2 text-[12.5px] font-semibold text-[#141210] transition-colors hover:bg-[#D98458] disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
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

/** Parse Server-Sent Events block strings incrementally */
function parseSseBlock(block: string): { event: string; data: string } | null {
  const lines = block.split('\n');
  let event = 'message';
  const dataLines: string[] = [];
  for (const line of lines) {
    if (line.startsWith('event:')) {
      event = line.slice(6).trim();
    } else if (line.startsWith('data:')) {
      dataLines.push(line.slice(5).trim());
    }
  }
  if (dataLines.length === 0) return null;
  return { event, data: dataLines.join('\n') };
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
  const abortRef = useRef<AbortController | null>(null);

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
    scrollEndRef.current?.scrollIntoView({ behavior: 'auto', block: 'end' });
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

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleToggleOpen = () => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) setHasOpenedOnce(true);
      return next;
    });
  };

  const handleResetChat = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
    setMessages([createWelcomeMessage()]);
    setInput('');
    setShowInquiryForm(false);
    setSuggestedService(undefined);
    inputRef.current?.focus();
  };

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || loading) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const userMsg: ChatMessage = {
      id: createId(),
      role: 'user',
      text: text.slice(0, 1500),
    };

    const assistantMsgId = createId();
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    let insertedAssistant = false;
    const upsertAssistant = (updater: (existing: ChatMessage) => ChatMessage) => {
      setMessages((prev) => {
        const idx = prev.findIndex((m) => m.id === assistantMsgId);
        if (idx === -1) {
          const base: ChatMessage = {
            id: assistantMsgId,
            role: 'assistant',
            text: '',
            isStreaming: true,
          };
          return [...prev, updater(base)];
        }
        const copy = [...prev];
        copy[idx] = updater(copy[idx]);
        return copy;
      });
    };

    try {
      const apiTurns = nextHistory
        .filter((msg) => msg.id !== 'cca-welcome' && !msg.isError && !msg.isStreaming)
        .slice(-14)
        .map((msg) => ({
          role: msg.role,
          text: msg.text,
        }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          messages: apiTurns,
          context: buildCCAContext(siteConfig, projects),
        }),
      });

      const contentType = response.headers.get('content-type') || '';

      // Handle standard JSON error responses (400/429/503) before stream begins
      if (!response.ok || contentType.includes('application/json')) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        const errorText =
          typeof data.error === 'string' && data.error.trim()
            ? data.error.trim()
            : 'Sorry, I could not respond right now. Please try again or contact us on WhatsApp or Instagram.';
        upsertAssistant((m) => ({
          ...m,
          text: errorText,
          showContactLinks: true,
          offerInquiry: true,
          isError: true,
          isStreaming: false,
        }));
        insertedAssistant = true;
        return;
      }

      if (!response.body) {
        throw new Error('Streaming unavailable');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';
      let receivedError = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const blocks = buffer.split('\n\n');
        buffer = blocks.pop() ?? '';

        for (const rawBlock of blocks) {
          const parsed = parseSseBlock(rawBlock.trim());
          if (!parsed) continue;

          if (parsed.event === 'delta') {
            try {
              const payload = JSON.parse(parsed.data) as { t?: string };
              if (payload.t) {
                accumulated += payload.t;
                insertedAssistant = true;
                upsertAssistant((m) => ({
                  ...m,
                  text: accumulated,
                  isStreaming: true,
                }));
              }
            } catch {
              // Skip malformed chunk safely
            }
          } else if (parsed.event === 'meta') {
            try {
              const meta = JSON.parse(parsed.data) as CCAMetaEvent;
              if (meta.recommendedService) {
                setSuggestedService(meta.recommendedService);
              }
              upsertAssistant((m) => ({
                ...m,
                text: m.text.trimEnd(),
                suggestedProjectIds: Array.isArray(meta.suggestedProjects)
                  ? meta.suggestedProjects.filter((id) => projectMap.has(id)).slice(0, 3)
                  : [],
                offerInquiry: Boolean(meta.openInquiryForm),
                recommendedService: meta.recommendedService || undefined,
                showContactLinks: Boolean(meta.showContactLinks),
                isStreaming: false,
              }));
            } catch {
              // Skip malformed meta safely
            }
          } else if (parsed.event === 'error') {
            receivedError = true;
            let errorMessage =
              'CCA had trouble generating a reply just now. Please try again or reach us on WhatsApp or Instagram.';
            try {
              const errData = JSON.parse(parsed.data) as { error?: string };
              if (typeof errData.error === 'string' && errData.error.trim()) {
                errorMessage = errData.error.trim();
              }
            } catch {
              // Use fallback message
            }
            insertedAssistant = true;
            upsertAssistant((m) => ({
              ...m,
              text: accumulated || errorMessage,
              showContactLinks: true,
              offerInquiry: true,
              isError: !accumulated,
              isStreaming: false,
            }));
          } else if (parsed.event === 'done') {
            upsertAssistant((m) => ({ ...m, isStreaming: false }));
          }
        }
      }

      if (!insertedAssistant && !receivedError) {
        upsertAssistant((m) => ({
          ...m,
          text: 'CCA returned an empty response. Please try asking again.',
          showContactLinks: true,
          offerInquiry: true,
          isError: true,
          isStreaming: false,
        }));
      } else {
        upsertAssistant((m) => ({ ...m, isStreaming: false }));
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      upsertAssistant((m) => ({
        ...m,
        text:
          m.text ||
          'Network issue connecting to CCA right now. You can still share your project brief below or reach us instantly on WhatsApp or Instagram!',
        showContactLinks: true,
        offerInquiry: true,
        isError: !m.text,
        isStreaming: false,
      }));
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setLoading(false);
      }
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
  const hasStreamingMessage = messages.some((msg) => msg.isStreaming);

  return (
    <>
      {/* Chat Panel — Signature Flowing Midnight Purple Liquid Gradient */}
      {isOpen && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label="CCA — CutCodeCreate AI Assistant"
          className="animate-modal-rise fixed inset-x-3 bottom-3 z-40 flex h-[84dvh] max-h-[84dvh] flex-col overflow-hidden rounded-2xl border border-[#A292B8]/28 bg-[#171321] text-[#F5F2F8] shadow-[0_24px_68px_rgba(10,8,16,0.62),0_0_36px_rgba(102,80,128,0.28)] sm:inset-x-auto sm:bottom-22 sm:right-6 sm:h-[600px] sm:max-h-[calc(100dvh-6.75rem)] sm:w-[404px]"
        >
          {/* Full continuous Midnight Purple liquid aurora background */}
          <MidnightLiquidBackdrop roundedClass="rounded-2xl" />

          {/* Header */}
          <header className="relative z-10 flex shrink-0 items-center justify-between gap-3 border-b border-[#A292B8]/18 bg-[#171321]/55 px-4 py-3.5 backdrop-blur-md">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#F5F2F8]/18 bg-[#C66F42] text-[#141210] shadow-[0_4px_14px_rgba(198,111,66,0.35)]">
                <Sparkles className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="truncate text-[15px] font-semibold tracking-[-0.01em] text-[#F5F2F8]">
                    CCA
                  </h2>
                  <span
                    className="rounded border border-[#A292B8]/28 bg-[#29213D]/70 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em]"
                    style={{ color: MIDNIGHT_PURPLE.accentText }}
                  >
                    AI
                  </span>
                </div>
                <p className="truncate text-[11.5px] text-[#DDD6E8]/78">
                  CutCodeCreate Assistant
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => setShowInquiryForm((prev) => !prev)}
                className="rounded-md border border-[#A292B8]/28 bg-[#29213D]/65 px-2.5 py-1.5 text-[11.5px] font-medium text-[#F5F2F8] transition-colors hover:border-[#D47E50]/75 hover:bg-[#C66F42] hover:text-[#141210] cursor-pointer"
              >
                {showInquiryForm ? 'Hide Brief' : 'Start Project'}
              </button>
              <button
                type="button"
                onClick={handleResetChat}
                aria-label="Reset conversation"
                title="Reset conversation"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#C6BCD4] transition-colors hover:bg-[#F5F2F8]/10 hover:text-[#F5F2F8] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close CCA chat"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#C6BCD4] transition-colors hover:bg-[#F5F2F8]/10 hover:text-[#F5F2F8] cursor-pointer"
              >
                <X className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Messages Scroll Area */}
          <div className="relative z-10 flex-1 space-y-4 overflow-y-auto px-4 py-4">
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
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-[1.6] whitespace-pre-line ${
                      isUser
                        ? 'rounded-br-sm border border-[#D98458]/30 bg-[#C66F42] text-[#141210] font-medium shadow-[0_6px_18px_rgba(198,111,66,0.28)]'
                        : msg.isError
                          ? 'rounded-bl-sm border border-[#F09A89]/30 bg-[#2A1821]/78 text-[#F7CBC2] backdrop-blur-md'
                          : 'rounded-bl-sm border border-[#A292B8]/22 bg-[#171321]/72 text-[#F5F2F8] shadow-[0_6px_18px_rgba(10,8,16,0.26)] backdrop-blur-md'
                    }`}
                  >
                    {isUser ? msg.text : renderFormattedText(msg.text)}
                    {msg.isStreaming && (
                      <span
                        className="ml-0.5 inline-block h-[14px] w-[2px] translate-y-[2px] animate-pulse bg-[#D47E50]"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  {/* Clickable Portfolio Project Suggestions */}
                  {!msg.isStreaming && recommendedProjects.length > 0 && (
                    <div className="mt-2.5 flex w-full max-w-[92%] flex-col gap-2">
                      {recommendedProjects.map((project) => {
                        const thumbUrl = sanitizeMediaUrl(project.imageUrl);
                        return (
                          <button
                            key={project.id}
                            type="button"
                            onClick={() => handleOpenProjectFromChat(project)}
                            className="group flex w-full items-center gap-3 rounded-xl border border-[#A292B8]/22 bg-[#171321]/76 p-2 text-left backdrop-blur-md transition-all duration-150 hover:border-[#D47E50]/65 hover:bg-[#29213D]/82 cursor-pointer"
                          >
                            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-[#A292B8]/18 bg-[#120E1C]">
                              {thumbUrl ? (
                                <img
                                  src={thumbUrl}
                                  alt={project.title}
                                  className="h-full w-full object-cover"
                                  loading="lazy"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center font-mono text-[10px] text-[#C6BCD4]">
                                  CCC
                                </div>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[12.5px] font-semibold text-[#F5F2F8] group-hover:text-[#D47E50]">
                                {project.title}
                              </p>
                              <p className="truncate text-[11px] text-[#C6BCD4]/85">
                                {project.categoryLabel || project.category}
                              </p>
                            </div>
                            <ArrowUpRight
                              className="h-4 w-4 shrink-0 text-[#C6BCD4] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#D47E50]"
                              aria-hidden="true"
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Contextual Inquiry / Direct Contact Actions */}
                  {!msg.isStreaming && (msg.offerInquiry || msg.showContactLinks) && (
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
                          className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md bg-[#F0ECE6] px-2.5 py-1 text-[11.5px] font-semibold text-[#161514] transition-colors hover:bg-[#D47E50] cursor-pointer"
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
                            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-[#A292B8]/26 bg-[#171321]/72 px-2.5 py-1 text-[11.5px] font-medium text-[#F5F2F8] backdrop-blur-md transition-colors hover:border-[#D47E50] hover:text-[#D47E50]"
                          >
                            <MessageCircle className="h-3 w-3" aria-hidden="true" />
                            WhatsApp
                          </a>
                          <a
                            href={instagramHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-[#A292B8]/26 bg-[#171321]/72 px-2.5 py-1 text-[11.5px] font-medium text-[#F5F2F8] backdrop-blur-md transition-colors hover:border-[#D47E50] hover:text-[#D47E50]"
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
                    className="rounded-lg border border-[#A292B8]/28 bg-[#171321]/68 px-2.5 py-1.5 text-[12px] font-medium text-[#ECE8F2] backdrop-blur-md transition-all hover:border-[#D47E50]/70 hover:bg-[#29213D]/85 hover:text-[#F5F2F8] cursor-pointer"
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

            {/* Initial typing dots shown only until the very first streamed token arrives */}
            {loading && !hasStreamingMessage && (
              <div className="flex items-start">
                <div
                  role="status"
                  aria-label="CCA is typing"
                  className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-[#A292B8]/22 bg-[#171321]/72 px-3.5 py-3 backdrop-blur-md"
                >
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#C6BCD4] [animation-delay:-0.2s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#D47E50] [animation-delay:-0.1s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#C6BCD4]" />
                </div>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Direct Contact Strip & Input Composer */}
          <footer className="relative z-10 shrink-0 border-t border-[#A292B8]/18 bg-[#14101E]/68 px-3.5 pb-3 pt-2.5 backdrop-blur-md">
            <div className="mb-2 flex items-center justify-between gap-2 text-[11px] text-[#C6BCD4]/80">
              <span className="truncate font-mono uppercase tracking-[0.04em]">
                Direct contact
              </span>
              <div className="flex items-center gap-3">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#F5F2F8] transition-colors hover:text-[#D47E50]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#D47E50]" aria-hidden="true" />
                  WhatsApp
                </a>
                <a
                  href={instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#F5F2F8] transition-colors hover:text-[#D47E50]"
                >
                  <Instagram className="h-3.5 w-3.5 text-[#D47E50]" aria-hidden="true" />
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
                className="max-h-24 min-h-[42px] flex-1 resize-none rounded-xl border border-[#A292B8]/26 bg-[#171321]/82 px-3.5 py-2.5 text-[13.5px] leading-[1.4] text-[#F5F2F8] placeholder:text-[#A89DBB] focus:border-[#D47E50] focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-[#C66F42] text-[#141210] transition-colors hover:bg-[#D98458] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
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

      {/* Floating Bottom-Right Chat Button — Matching Flowing Midnight Purple Liquid */}
      <button
        type="button"
        onClick={handleToggleOpen}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close CCA chat assistant' : 'Open CCA AI chat assistant'}
        className={`group fixed bottom-5 right-5 z-40 items-center gap-2.5 overflow-hidden rounded-full border border-[#A292B8]/32 bg-[#171321] text-[#F5F2F8] shadow-[0_14px_34px_rgba(10,8,16,0.5),0_0_24px_rgba(102,80,128,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#A292B8]/58 hover:shadow-[0_18px_42px_rgba(10,8,16,0.6),0_0_32px_rgba(102,80,128,0.44)] sm:bottom-6 sm:right-6 cursor-pointer ${
          isOpen
            ? 'hidden sm:inline-flex h-12 w-12 justify-center p-0'
            : 'inline-flex h-13 px-4.5'
        }`}
      >
        <MidnightLiquidBackdrop roundedClass="rounded-full" />

        {!isOpen && !hasOpenedOnce && (
          <span
            className="pointer-events-none absolute -inset-1 rounded-full border border-[#A292B8]/45 animate-ping motion-reduce:hidden"
            aria-hidden="true"
            style={{ animationDuration: '2.8s' }}
          />
        )}

        <span className="relative z-10 inline-flex items-center gap-2.5">
          {isOpen ? (
            <X className="h-5 w-5 text-[#F5F2F8]" aria-hidden="true" />
          ) : (
            <>
              <MessageSquareText
                className="h-5 w-5"
                style={{ color: MIDNIGHT_PURPLE.accentText }}
                aria-hidden="true"
              />
              <span className="text-[13.5px] font-semibold tracking-[-0.01em] whitespace-nowrap text-[#F5F2F8]">
                Ask CCA
              </span>
            </>
          )}
        </span>
      </button>
    </>
  );
}
