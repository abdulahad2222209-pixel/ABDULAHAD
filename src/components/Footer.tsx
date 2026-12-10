import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { ThemeMode } from '../types';
import { AppPage } from './Navbar';

interface FooterProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (page: AppPage) => void;
}

export const Footer: React.FC<FooterProps> = ({
  theme,
  onToggleTheme,
  onNavigate,
}) => {
  return (
    <footer className="mt-20 border-t border-[#E7E4DE] bg-[#F5F3EE] dark:border-[#2A2A30] dark:bg-[#161619]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="space-y-1.5 max-w-md">
          <p className="font-editorial text-base font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]">
            StyleSync
          </p>
          <p className="text-xs text-[#625E58] dark:text-[#A39F98]">
            Your wardrobe items and saved outfits stay in your browser storage. Uploaded photos are used only to detect item details and compose outfit ideas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#625E58] dark:text-[#A39F98]">
          <button
            type="button"
            onClick={() => onNavigate('wardrobe')}
            className="hover:text-[#1C1B1A] dark:hover:text-[#F4F3F0] transition-colors"
          >
            My Wardrobe
          </button>
          <button
            type="button"
            onClick={() => onNavigate('assistant')}
            className="hover:text-[#1C1B1A] dark:hover:text-[#F4F3F0] transition-colors"
          >
            Style Assistant
          </button>
          <button
            type="button"
            onClick={() => onNavigate('saved')}
            className="hover:text-[#1C1B1A] dark:hover:text-[#F4F3F0] transition-colors"
          >
            Saved Outfits
          </button>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="hover:text-[#1C1B1A] dark:hover:text-[#F4F3F0] transition-colors"
          >
            Privacy &amp; Settings
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark appearance' : 'Switch to light appearance'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCD7CE] bg-[#FAF9F7] px-3 py-1.5 text-xs font-medium text-[#1C1B1A] transition-colors hover:bg-[#ECE8E0] dark:border-[#2E2E35] dark:bg-[#202025] dark:text-[#F4F3F0] dark:hover:bg-[#2A2A31]"
          >
            {theme === 'light' ? (
              <>
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Dark</span>
              </>
            ) : (
              <>
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Light</span>
              </>
            )}
          </button>
        </div>
      </div>
    </footer>
  );
};
