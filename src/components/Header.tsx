import React, {useState} from 'react';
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

  const activeLogoSrc =
    theme === 'dark' ? logoWordmarkWhiteUrl || logoWordmarkUrl : logoWordmarkUrl;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4E4E7] bg-white/95 backdrop-blur-md dark:border-[#27272A] dark:bg-[#09090B]/95">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-6 lg:px-12">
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
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#0A0A0A] hover:bg-[#F6F6F4] dark:text-[#F4F4F5] dark:hover:bg-[#18181B] md:hidden"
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
          className="border-t border-[#E4E4E7] bg-white px-6 py-4 dark:border-[#27272A] dark:bg-[#09090B] md:hidden"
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
