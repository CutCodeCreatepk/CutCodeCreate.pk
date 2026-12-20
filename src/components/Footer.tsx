import { ArrowUp, Instagram, Mail, MessageCircle } from 'lucide-react';
import { BRAND } from '../data/portfolioData';
import { DEFAULT_SITE_CONFIG, sanitizeHttpUrl, type SiteConfigData } from '../types/cms';

interface FooterProps {
  siteConfig?: SiteConfigData;
}

export default function Footer({ siteConfig = DEFAULT_SITE_CONFIG }: FooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const whatsappHref = sanitizeHttpUrl(siteConfig.whatsappUrl) || BRAND.whatsappUrl;
  const instagramHref = sanitizeHttpUrl(siteConfig.instagramUrl) || BRAND.instagramUrl;
  const mailHref = siteConfig.email ? `mailto:${siteConfig.email}` : BRAND.emailUrl;

  return (
    <footer className="border-t border-transparent bg-[#1C1917] text-[#E8E4E0] transition-colors duration-300 dark:border-[#F0ECE6]/10 dark:bg-[#11100F]">
      <div className="mx-auto max-w-[1280px] px-6 py-14 md:px-10">
        <div className="flex flex-col justify-between gap-10 border-b border-[#F2EFEA]/12 pb-12 lg:flex-row lg:items-end">
          <div>
            <p className="text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[#F2EFEA]">
              {BRAND.name}
            </p>
            <p className="mt-2 text-[15px] text-[#D47E50]">{siteConfig.tagline}</p>
            <p className="mt-3 max-w-sm text-[14px] leading-[1.6] text-[#E8E4E0]/70">
              Zaviyaar Bin Yaser &amp; Hassan Ali &middot; {siteConfig.location}
            </p>

            {/* Direct Clickable Contact Actions */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={mailHref}
                className="group inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#F2EFEA]/16 bg-[#F2EFEA]/6 px-3.5 py-2 text-[13px] font-medium text-[#F2EFEA] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D47E50] hover:bg-[#D47E50] hover:text-[#141210]"
              >
                <Mail className="h-4 w-4 text-[#D47E50] transition-colors group-hover:text-[#141210]" aria-hidden="true" />
                {siteConfig.email}
              </a>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#F2EFEA]/16 bg-[#F2EFEA]/6 px-3.5 py-2 text-[13px] font-medium text-[#F2EFEA] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D47E50] hover:bg-[#D47E50] hover:text-[#141210]"
              >
                <MessageCircle className="h-4 w-4 text-[#D47E50] transition-colors group-hover:text-[#141210]" aria-hidden="true" />
                {siteConfig.whatsappDisplay}
              </a>

              <a
                href={instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#F2EFEA]/16 bg-[#F2EFEA]/6 px-3.5 py-2 text-[13px] font-medium text-[#F2EFEA] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D47E50] hover:bg-[#D47E50] hover:text-[#141210]"
              >
                <Instagram className="h-4 w-4 text-[#D47E50] transition-colors group-hover:text-[#141210]" aria-hidden="true" />
                @{siteConfig.instagramHandle}
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-[14px] text-[#E8E4E0]/80">
            <a href="#about" className="transition-colors hover:text-[#F2EFEA]">
              Team
            </a>
            <a href="#services" className="transition-colors hover:text-[#F2EFEA]">
              Services
            </a>
            <a href="#work" className="transition-colors hover:text-[#F2EFEA]">
              Projects
            </a>
            <a href="#process" className="transition-colors hover:text-[#F2EFEA]">
              Process
            </a>
            <a href="#contact" className="transition-colors hover:text-[#D47E50]">
              Contact
            </a>
            <a href="#reviews" className="transition-colors hover:text-[#C6BCD4]">
              Reviews
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 text-[13px] text-[#E8E4E0]/60 sm:flex-row sm:items-center">
          <p>&copy; 2026 {BRAND.name}. All rights reserved.</p>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex min-h-[40px] items-center gap-2 text-[#E8E4E0]/80 transition-colors hover:text-[#F2EFEA] cursor-pointer"
          >
            Back to top
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
