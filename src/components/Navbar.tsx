import React, { useState } from 'react';
import { Menu, Plus, X } from 'lucide-react';

export type AppPage = 'home' | 'wardrobe' | 'assistant' | 'saved' | 'settings';

interface NavbarProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
  onOpenAddItem: () => void;
}

const NAV_ITEMS: Array<{ id: AppPage; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'wardrobe', label: 'My Wardrobe' },
  { id: 'assistant', label: 'Style Assistant' },
  { id: 'saved', label: 'Saved Outfits' },
  { id: 'settings', label: 'Settings' },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onNavigate,
  onOpenAddItem,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelectPage = (page: AppPage) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E7E4DE] bg-[#FAF9F7]/95 backdrop-blur-sm dark:border-[#2A2A30] dark:bg-[#111113]/95">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleSelectPage('home')}
          className="font-editorial text-xl font-semibold tracking-tight text-[#1C1B1A] dark:text-[#F4F3F0] whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] dark:focus-visible:ring-[#A78BFA] rounded-sm"
        >
          StyleSync
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectPage(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] dark:focus-visible:ring-[#A78BFA] rounded-sm ${
                  active
                    ? 'text-[#1C1B1A] dark:text-[#F4F3F0]'
                    : 'text-[#625E58] hover:text-[#1C1B1A] dark:text-[#A39F98] dark:hover:text-[#F4F3F0]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#6D28D9] dark:bg-[#A78BFA]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action + mobile menu button */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenAddItem();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#6D28D9] px-4 py-2 text-xs sm:text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#5B21B6] dark:bg-[#7C3AED] dark:hover:bg-[#6D28D9] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#111113]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Item</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-lg border border-[#E7E4DE] text-[#1C1B1A] hover:bg-[#F3F1ED] dark:border-[#2A2A30] dark:text-[#F4F3F0] dark:hover:bg-[#1D1D21] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation dropdown */}
      {mobileOpen && (
        <nav
          className="md:hidden border-t border-[#E7E4DE] bg-[#FAF9F7] px-4 py-3 dark:border-[#2A2A30] dark:bg-[#111113]"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectPage(item.id)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#6D28D9]/10 text-[#6D28D9] dark:bg-[#A78BFA]/15 dark:text-[#C4B5FD]'
                      : 'text-[#4A4844] hover:bg-[#F3F1ED] dark:text-[#C7C3BC] dark:hover:bg-[#1D1D21]'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
};
