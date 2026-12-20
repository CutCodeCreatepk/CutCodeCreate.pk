import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BRAND } from '../data/portfolioData';

interface NavbarProps {
  onOpenHire: () => void;
}

const NAV_LINKS = [
  { label: 'Team', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Projects', href: '#work' },
  { label: 'Process', href: '#process' },
  { label: 'Contact', href: '#contact' },
  { label: 'Reviews', href: '#reviews' },
];

export default function Navbar({ onOpenHire }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-300 ${
        scrolled
          ? 'bg-[#E8E4E0]/92 backdrop-blur-md border-b border-[#1C1917]/10 dark:bg-[#161514]/92 dark:border-[#F0ECE6]/10'
          : 'bg-[#E8E4E0] border-b border-transparent dark:bg-[#161514]'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 pl-6 pr-16 sm:pr-20 md:pl-10 md:pr-24">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          className="text-[18px] font-semibold tracking-[-0.02em] text-[#1C1917] whitespace-nowrap shrink-0 transition-colors hover:text-[#A4552C] dark:text-[#F0ECE6] dark:hover:text-[#D47E50]"
        >
          {BRAND.name}
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-5 lg:gap-8 text-[14px] font-medium text-[#5C544D] dark:text-[#B0A79E]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => {
                if (link.href.startsWith('#')) {
                  const target = document.getElementById(link.href.slice(1));
                  if (target) {
                    e.preventDefault();
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                }
              }}
              className="relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#1C1917] dark:hover:text-[#F0ECE6] after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#A4552C] dark:after:bg-[#D47E50] after:transition-all after:duration-200 hover:after:w-full"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenHire}
            className="hidden md:inline-flex min-h-[40px] items-center justify-center rounded-md bg-[#A4552C] px-5 py-2 text-[14px] font-medium text-[#F7F4F0] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#894421] dark:bg-[#C66F42] dark:text-[#141210] dark:hover:bg-[#D98458] cursor-pointer"
          >
            Hire Us
          </button>

          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#1C1917]/15 text-[#1C1917] md:hidden dark:border-[#F0ECE6]/15 dark:text-[#F0ECE6] cursor-pointer"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="border-t border-[#1C1917]/10 bg-[#F2EFEA] px-6 py-5 md:hidden dark:border-[#F0ECE6]/10 dark:bg-[#1D1B1A]">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  setMenuOpen(false);
                  if (link.href.startsWith('#')) {
                    const target = document.getElementById(link.href.slice(1));
                    if (target) {
                      e.preventDefault();
                      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                  }
                }}
                className="flex min-h-[44px] items-center border-b border-[#1C1917]/10 text-[16px] font-medium text-[#1C1917] dark:border-[#F0ECE6]/10 dark:text-[#F0ECE6]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenHire();
              }}
              className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#A4552C] px-5 py-2.5 text-[15px] font-medium text-[#F7F4F0] dark:bg-[#C66F42] dark:text-[#141210] cursor-pointer"
            >
              Hire Us
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
