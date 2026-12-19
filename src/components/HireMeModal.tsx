import { useEffect, useState, type FormEvent } from 'react';
import { Check, Loader2, Mail, MessageCircle, Send, X } from 'lucide-react';
import { BRAND, BUDGET_OPTIONS, SERVICE_OPTIONS } from '../data/portfolioData';

interface HireMeFormProps {
  initialService?: string;
  compact?: boolean;
  onSuccessDone?: () => void;
}

export function HireMeForm({ initialService, compact = false, onSuccessDone }: HireMeFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [selectedServices, setSelectedServices] = useState<string[]>(
    initialService ? [initialService] : ['Website Design & Development'],
  );
  const [budget, setBudget] = useState(BUDGET_OPTIONS[1]);
  const [customBudget, setCustomBudget] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [needsActivation, setNeedsActivation] = useState(false);

  useEffect(() => {
    if (initialService) {
      setSelectedServices((prev) =>
        prev.includes(initialService) ? prev : [initialService, ...prev],
      );
    }
  }, [initialService]);

  const toggleService = (service: string) => {
    setSelectedServices((prev) =>
      prev.includes(service) ? prev.filter((item) => item !== service) : [...prev, service],
    );
  };

  const displayBudget =
    budget === 'Custom Budget' ? `Custom (${customBudget.trim()})` : budget;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    if (!name.trim()) {
      setError('Please enter your name so we know who to reply to.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (budget === 'Custom Budget' && !customBudget.trim()) {
      setError('Please enter your custom budget estimate or switch back to a preset tier.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please share a short note about your project (at least 10 characters).');
      return;
    }

    setError('');
    setSubmitting(true);
    setNeedsActivation(false);

    const servicesText = selectedServices.join(', ') || 'a new project';

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${BRAND.email}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || 'Not provided',
          company: company.trim() || 'Not provided',
          services: servicesText,
          budget: displayBudget,
          message: message.trim(),
          _subject: `New Project Inquiry — ${name.trim()} (${BRAND.name})`,
          _template: 'table',
          _captcha: 'false',
          _replyto: email.trim(),
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        success?: string | boolean;
        message?: string;
      };

      const ok = response.ok && (data.success === true || data.success === 'true');
      const activationRequired =
        typeof data.message === 'string' && data.message.toLowerCase().includes('activation');

      if (activationRequired) {
        setNeedsActivation(true);
        setSubmitted(true);
        return;
      }

      if (!ok) {
        setError(
          'Could not send automatically right now. Please try again or reach us directly via WhatsApp or Email.',
        );
        return;
      }

      setSubmitted(true);
    } catch {
      setError(
        'Connection error while sending. Please check your internet or contact us directly via WhatsApp or Email.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setPhone('');
    setCompany('');
    setCustomBudget('');
    setMessage('');
    setSubmitted(false);
    setNeedsActivation(false);
    setError('');
    onSuccessDone?.();
  };

  if (submitted) {
    const servicesText = selectedServices.join(', ') || 'a new project';
    const summaryText = `Hi CutCodeCreate.pk,\n\nName: ${name.trim()}\nEmail: ${email.trim()}${
      phone.trim() ? `\nPhone/WhatsApp: ${phone.trim()}` : ''
    }${company.trim() ? `\nCompany/Site: ${company.trim()}` : ''}\nServices: ${servicesText}\nBudget: ${displayBudget}\n\nProject Details:\n${message.trim()}`;
    const mailtoHref = `mailto:${BRAND.email}?subject=${encodeURIComponent(
      `New Project Inquiry — ${name.trim()}`,
    )}&body=${encodeURIComponent(summaryText)}`;
    const whatsappHref = `${BRAND.whatsappUrl}?text=${encodeURIComponent(summaryText)}`;

    return (
      <div className="rounded-2xl border border-[#1C1917]/12 bg-[#F7F4F0] p-8 text-left dark:border-[#F0ECE6]/12 dark:bg-[#161514]">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#A4552C] text-[#F7F4F0] dark:bg-[#C66F42] dark:text-[#141210]">
          <Check className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="mt-5 text-[24px] font-semibold tracking-tight text-[#1C1917] dark:text-[#F0ECE6]">
          {needsActivation
            ? `Almost there, ${name.trim().split(' ')[0]}!`
            : `Inquiry sent, ${name.trim().split(' ')[0]}.`}
        </h3>
        <p className="mt-2.5 max-w-[46ch] text-[15px] leading-[1.6] text-[#5C544D] dark:text-[#B0A79E]">
          {needsActivation ? (
            <>
              We just sent a one-time activation email to{' '}
              <span className="font-medium text-[#1C1917] dark:text-[#F0ECE6]">{BRAND.email}</span>
              . Once activated, all inquiries will arrive automatically. You can also send your
              brief directly below.
            </>
          ) : (
            <>
              Thank you for reaching out to{' '}
              <span className="font-medium text-[#1C1917] dark:text-[#F0ECE6]">{BRAND.name}</span>.
              Your brief for{' '}
              <span className="font-medium text-[#1C1917] dark:text-[#F0ECE6]">
                {servicesText}
              </span>{' '}
              ({displayBudget}) has been emailed directly to our inbox. Want a faster reply? Ping
              us on WhatsApp below.
            </>
          )}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#1C1917] px-5 py-2.5 text-[14px] font-semibold text-[#F7F4F0] transition-all duration-150 hover:bg-[#A4552C] dark:bg-[#F0ECE6] dark:text-[#161514] dark:hover:bg-[#D47E50] dark:hover:text-[#141210]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Chat on WhatsApp
          </a>
          <a
            href={mailtoHref}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#1C1917]/20 bg-transparent px-5 py-2.5 text-[14px] font-semibold text-[#1C1917] transition-all duration-150 hover:border-[#A4552C] hover:text-[#A4552C] dark:border-[#F0ECE6]/20 dark:text-[#F0ECE6] dark:hover:border-[#D47E50] dark:hover:text-[#D47E50]"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            Open Email Copy
          </a>
        </div>

        <div className="mt-6 space-y-1 border-t border-[#1C1917]/10 pt-5 text-[13px] text-[#5C544D] dark:border-[#F0ECE6]/10 dark:text-[#B0A79E]">
          <p>
            <span className="font-semibold text-[#1C1917] dark:text-[#F0ECE6]">Reply to:</span>{' '}
            {email}
          </p>
          {company && (
            <p>
              <span className="font-semibold text-[#1C1917] dark:text-[#F0ECE6]">
                Company / Site:
              </span>{' '}
              {company}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="mt-6 inline-flex min-h-[40px] items-center justify-center text-[13px] font-medium text-[#5C544D] underline underline-offset-4 transition-colors hover:text-[#1C1917] dark:text-[#B0A79E] dark:hover:text-[#F0ECE6] cursor-pointer"
        >
          {onSuccessDone ? 'Done' : 'Send another inquiry'}
        </button>
      </div>
    );
  }

  const inputClass =
    'mt-1.5 h-11 w-full rounded-md border border-[#1C1917]/18 bg-[#F7F4F0] px-3.5 text-[14px] text-[#1C1917] placeholder:text-[#776E66] focus:border-[#A4552C] focus:outline-none dark:border-[#F0ECE6]/15 dark:bg-[#141312] dark:text-[#F0ECE6] dark:placeholder:text-[#7D756D] dark:focus:border-[#D47E50]';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${compact ? 'modal' : 'inline'}-name`}
            className="block text-[13px] font-medium text-[#1C1917] dark:text-[#F0ECE6]"
          >
            Full Name *
          </label>
          <input
            id={`${compact ? 'modal' : 'inline'}-name`}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className={inputClass}
          />
        </div>
        <div>
          <label
            htmlFor={`${compact ? 'modal' : 'inline'}-email`}
            className="block text-[13px] font-medium text-[#1C1917] dark:text-[#F0ECE6]"
          >
            Email Address *
          </label>
          <input
            id={`${compact ? 'modal' : 'inline'}-email`}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${compact ? 'modal' : 'inline'}-phone`}
            className="block text-[13px] font-medium text-[#1C1917] dark:text-[#F0ECE6]"
          >
            Phone / WhatsApp (optional)
          </label>
          <input
            id={`${compact ? 'modal' : 'inline'}-phone`}
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+92 300 0000000"
            className={inputClass}
          />
        </div>
        <div>
          <label
            htmlFor={`${compact ? 'modal' : 'inline'}-company`}
            className="block text-[13px] font-medium text-[#1C1917] dark:text-[#F0ECE6]"
          >
            Brand / Website
          </label>
          <input
            id={`${compact ? 'modal' : 'inline'}-company`}
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="https://yourbrand.pk"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <span className="block text-[13px] font-medium text-[#1C1917] dark:text-[#F0ECE6]">
          Services Needed
        </span>
        <div className="mt-2 flex flex-wrap gap-2">
          {SERVICE_OPTIONS.map((service) => {
            const active = selectedServices.includes(service);
            return (
              <button
                key={service}
                type="button"
                aria-pressed={active}
                onClick={() => toggleService(service)}
                className={`min-h-[38px] rounded-md border px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'border-[#1C1917] bg-[#1C1917] text-[#F7F4F0] dark:border-[#F0ECE6] dark:bg-[#F0ECE6] dark:text-[#161514]'
                    : 'border-[#1C1917]/18 bg-[#F7F4F0] text-[#5C544D] hover:border-[#1C1917]/40 hover:text-[#1C1917] dark:border-[#F0ECE6]/15 dark:bg-[#141312] dark:text-[#B0A79E] dark:hover:border-[#F0ECE6]/40 dark:hover:text-[#F0ECE6]'
                }`}
              >
                {service}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <span className="block text-[13px] font-medium text-[#1C1917] dark:text-[#F0ECE6]">
          Project Budget (Exact pricing finalized on scope)
        </span>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {BUDGET_OPTIONS.map((option) => {
            const active = budget === option;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={active}
                onClick={() => setBudget(option)}
                className={`min-h-[40px] rounded-md border px-3 py-1.5 text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'border-[#A4552C] bg-[#A4552C] text-[#F7F4F0] dark:border-[#C66F42] dark:bg-[#C66F42] dark:text-[#141210]'
                    : 'border-[#1C1917]/18 bg-[#F7F4F0] text-[#5C544D] hover:border-[#1C1917]/40 hover:text-[#1C1917] dark:border-[#F0ECE6]/15 dark:bg-[#141312] dark:text-[#B0A79E] dark:hover:border-[#F0ECE6]/40 dark:hover:text-[#F0ECE6]'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>

        {budget === 'Custom Budget' && (
          <input
            type="text"
            value={customBudget}
            onChange={(e) => setCustomBudget(e.target.value)}
            placeholder="Enter your custom budget (e.g., PKR or USD)"
            aria-label="Custom budget amount"
            className="mt-3 h-11 w-full rounded-md border border-[#A4552C]/50 bg-[#F7F4F0] px-3.5 text-[14px] text-[#1C1917] placeholder:text-[#776E66] focus:border-[#A4552C] focus:outline-none dark:border-[#D47E50]/60 dark:bg-[#141312] dark:text-[#F0ECE6] dark:placeholder:text-[#7D756D]"
          />
        )}
      </div>

      <div>
        <label
          htmlFor={`${compact ? 'modal' : 'inline'}-message`}
          className="block text-[13px] font-medium text-[#1C1917] dark:text-[#F0ECE6]"
        >
          Project Details *
        </label>
        <textarea
          id={`${compact ? 'modal' : 'inline'}-message`}
          rows={compact ? 3 : 4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your project idea, timeline, and goals..."
          className="mt-1.5 w-full rounded-md border border-[#1C1917]/18 bg-[#F7F4F0] px-3.5 py-2.5 text-[14px] leading-[1.6] text-[#1C1917] placeholder:text-[#776E66] focus:border-[#A4552C] focus:outline-none dark:border-[#F0ECE6]/15 dark:bg-[#141312] dark:text-[#F0ECE6] dark:placeholder:text-[#7D756D] dark:focus:border-[#D47E50]"
        />
      </div>

      {error && (
        <p role="alert" className="text-[13px] font-medium text-[#892B1B] dark:text-[#F09A89]">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md bg-[#A4552C] px-6 py-2.5 text-[15px] font-medium text-[#F7F4F0] transition-colors duration-150 hover:bg-[#894421] disabled:cursor-not-allowed disabled:opacity-70 dark:bg-[#C66F42] dark:text-[#141210] dark:hover:bg-[#D98458] sm:w-auto cursor-pointer"
      >
        {submitting ? (
          <>
            Sending Inquiry...
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          </>
        ) : (
          <>
            Send Project Inquiry
            <Send className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}

interface HireMeModalProps {
  open: boolean;
  initialService?: string;
  onClose: () => void;
}

export default function HireMeModal({ open, initialService, onClose }: HireMeModalProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/75 p-4 backdrop-blur-sm dark:bg-black/80"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hire-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-rise relative max-h-[92vh] w-full max-w-[700px] overflow-y-auto rounded-2xl border border-[#1C1917]/10 bg-[#E8E4E0] p-6 text-[#1C1917] shadow-2xl dark:border-[#F0ECE6]/12 dark:bg-[#1D1B1A] dark:text-[#F0ECE6] md:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#1C1917]/12 pb-5 dark:border-[#F0ECE6]/12">
          <div>
            <p className="text-[13px] font-medium text-[#A4552C] dark:text-[#D47E50]">
              CutCodeCreate.pk &middot; Hire Us
            </p>
            <h2
              id="hire-modal-title"
              className="mt-1 text-[26px] font-semibold tracking-[-0.02em] text-[#1C1917] dark:text-[#F0ECE6]"
            >
              Let&apos;s build something amazing.
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close inquiry modal"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#1C1917]/15 text-[#1C1917] transition-colors hover:bg-[#1C1917] hover:text-[#F7F4F0] dark:border-[#F0ECE6]/15 dark:text-[#F0ECE6] dark:hover:bg-[#F0ECE6] dark:hover:text-[#161514] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6">
          <HireMeForm compact initialService={initialService} onSuccessDone={onClose} />
        </div>
      </div>
    </div>
  );
}
