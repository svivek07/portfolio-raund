import React, {useEffect, useState} from 'react';
import {ArrowRight, Menu, X} from 'lucide-react';

interface HeaderProps {
  brandName: string;
  logoWordmarkUrl: string;
  logoWordmarkWhiteUrl: string;
  theme: 'light' | 'dark';
  editMode: boolean;
  showEditControl?: boolean;
  onToggleEditMode: () => void;
}

const NAV_LINKS = [
  {label: 'Raund', href: '#top'},
  {label: 'Projects', href: '#projects'},
  {label: 'Services', href: '#services'},
  {label: 'About', href: '#about'},
  {label: 'Contact', href: '#contact'},
];

export function Header({
  brandName,
  logoWordmarkUrl,
  logoWordmarkWhiteUrl,
  theme,
  editMode,
  showEditControl = false,
  onToggleEditMode,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const activeLogoSrc =
    theme === 'dark' ? logoWordmarkWhiteUrl || logoWordmarkUrl : logoWordmarkUrl;

  const glassActive = scrolled || mobileMenuOpen;

  return (
    <header className="sticky top-0 z-40 bg-transparent">
      {/* Seamless multi-layer progressive blurred glass dissolve while scrolling */}
      <div
        aria-hidden="true"
        className={`raund-glass-backdrop transition-opacity duration-300 ${
          glassActive ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="raund-glass-layer-1" />
        <div className="raund-glass-layer-2" />
        <div className="raund-glass-layer-3" />
        <div className="raund-glass-scrim" />
      </div>

      <div className="relative z-10 mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-6 lg:px-12">
        {/* Zone 1: Single brand wordmark element */}
        <a
          href="#top"
          aria-label={brandName}
          className="inline-flex items-center whitespace-nowrap shrink-0"
        >
          {activeLogoSrc && !logoFailed ? (
            <img
              src={activeLogoSrc}
              alt={brandName}
              referrerPolicy="no-referrer"
              onError={() => setLogoFailed(true)}
              className="h-5 w-auto object-contain transition-opacity duration-150 hover:opacity-75"
            />
          ) : (
            <span className="font-display text-2xl font-bold tracking-tight text-[#0A0A0A] dark:text-[#F4F4F5]">
              {brandName}
            </span>
          )}
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#52525B] dark:text-[#A1A1AA]"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 transition-colors duration-150 hover:text-[#0A0A0A] dark:hover:text-white after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#D9232E] after:transition-all after:duration-200 hover:after:w-full whitespace-nowrap shrink-0"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {showEditControl ? (
            <button
              type="button"
              onClick={onToggleEditMode}
              className={`px-4 py-2 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 ${
                editMode
                  ? 'bg-[#D9232E] text-white hover:bg-[#B91C25]'
                  : 'bg-[#0A0A0A] text-white hover:bg-[#D9232E] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#D9232E] dark:hover:text-white'
              }`}
            >
              {editMode ? 'Done Editing' : 'Edit Studio'}
            </button>
          ) : (
            <a
              href="#contact"
              className="rounded-md bg-[#0A0A0A] px-4 py-2 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#D9232E] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#D9232E] dark:hover:text-white whitespace-nowrap shrink-0"
            >
              Start a Project
            </a>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={
              mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white/60 text-[#0A0A0A] backdrop-blur-md transition-colors hover:bg-white/90 dark:border-white/15 dark:bg-white/10 dark:text-[#F4F4F5] dark:hover:bg-white/20 md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="relative z-10 border-b border-black/8 bg-white/80 px-6 py-4 backdrop-blur-2xl dark:border-white/10 dark:bg-[#09090B]/80 md:hidden"
        >
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-1.5 text-base font-medium text-[#0A0A0A] hover:text-[#D9232E] dark:text-[#F4F4F5]"
              >
                <span>{item.label}</span>
                <ArrowRight className="h-4 w-4 text-[#A1A1AA]" />
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
