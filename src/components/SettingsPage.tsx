import React, { useState } from 'react';
import { Check, Download, Moon, RotateCcw, Sun, Trash2 } from 'lucide-react';
import { ThemeMode, UserPreferences, WardrobeItem } from '../types';

interface SettingsPageProps {
  preferences: UserPreferences;
  wardrobe: WardrobeItem[];
  savedCount: number;
  onUpdatePreferences: (next: UserPreferences) => void;
  onResetSampleData: () => void;
  onClearAllData: () => void;
}

const STYLE_OPTIONS = [
  'Minimal',
  'Smart Casual',
  'Streetwear',
  'Classic',
  'Relaxed Editorial',
];

const SEASON_OPTIONS = [
  'Mild Weather',
  'Warm / Summer',
  'Cool / Autumn',
  'Cold / Winter',
];

const EXCLUDE_COLOR_OPTIONS = [
  'Neon',
  'Yellow',
  'Orange',
  'Red',
  'Green',
  'Brown',
  'White',
  'Black',
];

export const SettingsPage: React.FC<SettingsPageProps> = ({
  preferences,
  wardrobe,
  savedCount,
  onUpdatePreferences,
  onResetSampleData,
  onClearAllData,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => {
      setStatusMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const togglePreferredStyle = (style: string) => {
    const exists = preferences.preferredStyles.includes(style);
    const nextStyles = exists
      ? preferences.preferredStyles.filter((s) => s !== style)
      : [...preferences.preferredStyles, style];
    onUpdatePreferences({
      ...preferences,
      preferredStyles: nextStyles.length > 0 ? nextStyles : [style],
    });
  };

  const toggleExcludedColor = (color: string) => {
    const exists = preferences.excludedColors.includes(color);
    const nextExcluded = exists
      ? preferences.excludedColors.filter((c) => c !== color)
      : [...preferences.excludedColors, color];
    onUpdatePreferences({
      ...preferences,
      excludedColors: nextExcluded,
    });
  };

  const setTheme = (theme: ThemeMode) => {
    onUpdatePreferences({ ...preferences, theme });
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      wardrobe,
      preferences,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'stylesync-wardrobe.json';
    link.click();
    URL.revokeObjectURL(url);
    showNotice('Exported your wardrobe data as JSON.');
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[#E7E4DE] pb-7 dark:border-[#2A2A30]">
        <p className="text-xs font-medium text-[#6D28D9] dark:text-[#A78BFA]">
          Profile &amp; Privacy
        </p>
        <h1 className="font-editorial mt-1 text-3xl font-semibold text-[#1C1B1A] sm:text-4xl dark:text-[#F4F3F0]">
          Preferences &amp; Data
        </h1>
        <p className="mt-2 text-sm text-[#57534E] dark:text-[#A39F98]">
          Customize your default styling preferences, switch appearance, or manage your local wardrobe data.
        </p>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="mt-6 flex items-center gap-2 rounded-xl border border-[#6D28D9]/30 bg-[#6D28D9]/10 px-4 py-3 text-xs font-medium text-[#5B21B6] dark:border-[#A78BFA]/30 dark:bg-[#A78BFA]/15 dark:text-[#C4B5FD]"
        >
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{statusMessage}</span>
        </div>
      )}

      <div className="mt-8 space-y-8">
        {/* Appearance */}
        <section className="rounded-2xl border border-[#E7E4DE] bg-white p-6 space-y-4 dark:border-[#2A2A30] dark:bg-[#18181B]">
          <div>
            <h2 className="font-editorial text-xl font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]">
              Appearance
            </h2>
            <p className="mt-1 text-xs text-[#625E58] dark:text-[#A39F98]">
              Choose between warm off-white editorial light mode or deep charcoal dark mode.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 rounded-xl bg-[#F1EFEA] p-1 dark:bg-[#222226]">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition-colors ${
                preferences.theme === 'light'
                  ? 'bg-white text-[#1C1B1A] shadow-sm dark:bg-[#2E2E35] dark:text-[#F4F3F0]'
                  : 'text-[#625E58] hover:text-[#1C1B1A] dark:text-[#A39F98]'
              }`}
            >
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition-colors ${
                preferences.theme === 'dark'
                  ? 'bg-white text-[#1C1B1A] shadow-sm dark:bg-[#2E2E35] dark:text-[#F4F3F0]'
                  : 'text-[#625E58] hover:text-[#1C1B1A] dark:text-[#A39F98]'
              }`}
            >
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Dark</span>
            </button>
          </div>
        </section>

        {/* Styling Defaults */}
        <section className="rounded-2xl border border-[#E7E4DE] bg-white p-6 space-y-5 dark:border-[#2A2A30] dark:bg-[#18181B]">
          <div>
            <h2 className="font-editorial text-xl font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]">
              Styling Defaults
            </h2>
            <p className="mt-1 text-xs text-[#625E58] dark:text-[#A39F98]">
              These defaults pre-populate the Style Assistant and guide AI outfit suggestions.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="pref-name"
                className="block text-xs font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]"
              >
                Display Name
              </label>
              <input
                id="pref-name"
                type="text"
                maxLength={50}
                value={preferences.displayName}
                onChange={(e) =>
                  onUpdatePreferences({ ...preferences, displayName: e.target.value })
                }
                className="mt-1.5 w-full rounded-lg border border-[#DCD7CE] bg-[#FAF9F7] px-3.5 py-2 text-sm text-[#1C1B1A] focus:border-[#6D28D9] focus:outline-none dark:border-[#2E2E35] dark:bg-[#111113] dark:text-[#F4F3F0]"
              />
            </div>

            <div>
              <label
                htmlFor="pref-season"
                className="block text-xs font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]"
              >
                Default Weather / Season
              </label>
              <select
                id="pref-season"
                value={preferences.defaultSeason}
                onChange={(e) =>
                  onUpdatePreferences({ ...preferences, defaultSeason: e.target.value })
                }
                className="mt-1.5 w-full rounded-lg border border-[#DCD7CE] bg-[#FAF9F7] px-3.5 py-2 text-sm text-[#1C1B1A] focus:border-[#6D28D9] focus:outline-none dark:border-[#2E2E35] dark:bg-[#111113] dark:text-[#F4F3F0]"
              >
                {SEASON_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]">
              Preferred Aesthetics
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {STYLE_OPTIONS.map((style) => {
                const active = preferences.preferredStyles.includes(style);
                return (
                  <button
                    key={style}
                    type="button"
                    onClick={() => togglePreferredStyle(style)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#6D28D9] bg-[#6D28D9]/10 text-[#6D28D9] dark:border-[#A78BFA] dark:bg-[#A78BFA]/15 dark:text-[#C4B5FD]'
                        : 'border-[#E7E4DE] bg-[#FAF9F7] text-[#57534E] hover:bg-[#EFECE6] dark:border-[#2E2E35] dark:bg-[#202025] dark:text-[#B4AFA7]'
                    }`}
                  >
                    {style}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]">
              Colors to Avoid in Suggestions
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {EXCLUDE_COLOR_OPTIONS.map((col) => {
                const active = preferences.excludedColors.includes(col);
                return (
                  <button
                    key={col}
                    type="button"
                    onClick={() => toggleExcludedColor(col)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#6D28D9] bg-[#6D28D9]/10 text-[#6D28D9] dark:border-[#A78BFA] dark:bg-[#A78BFA]/15 dark:text-[#C4B5FD]'
                        : 'border-[#E7E4DE] bg-[#FAF9F7] text-[#57534E] hover:bg-[#EFECE6] dark:border-[#2E2E35] dark:bg-[#202025] dark:text-[#B4AFA7]'
                    }`}
                  >
                    {col}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Privacy & Data Management */}
        <section className="rounded-2xl border border-[#E7E4DE] bg-white p-6 space-y-5 dark:border-[#2A2A30] dark:bg-[#18181B]">
          <div>
            <h2 className="font-editorial text-xl font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]">
              Privacy &amp; Local Storage
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#57534E] dark:text-[#A39F98]">
              StyleSync stores your{' '}
              <span className="tabular-nums font-medium text-[#1C1B1A] dark:text-[#F4F3F0]">
                {wardrobe.length}
              </span>{' '}
              wardrobe items and{' '}
              <span className="tabular-nums font-medium text-[#1C1B1A] dark:text-[#F4F3F0]">
                {savedCount}
              </span>{' '}
              saved outfits locally in your browser. When you upload a garment photo for auto-fill or request outfit suggestions, only the needed item metadata or single photo is sent securely through the server to generate your response—nothing is published or shared publicly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-[#EEECE6] pt-4 dark:border-[#27272D]">
            <button
              type="button"
              onClick={() => {
                onResetSampleData();
                showNotice('Restored the 9-piece sample capsule wardrobe and demo outfit.');
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-[#DCD7CE] px-4 py-2 text-xs font-medium text-[#1C1B1A] hover:bg-[#F3F1ED] dark:border-[#2E2E35] dark:text-[#F4F3F0] dark:hover:bg-[#222226]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Restore Sample Data</span>
            </button>

            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-2 rounded-lg border border-[#DCD7CE] px-4 py-2 text-xs font-medium text-[#1C1B1A] hover:bg-[#F3F1ED] dark:border-[#2E2E35] dark:text-[#F4F3F0] dark:hover:bg-[#222226]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export Wardrobe JSON</span>
            </button>

            {confirmClear ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearAllData();
                    setConfirmClear(false);
                    showNotice('All wardrobe items and saved outfits have been deleted.');
                  }}
                  className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-red-700"
                >
                  Confirm Delete All Content
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="text-xs font-medium text-[#625E58] dark:text-[#A39F98]"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/30"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete All My Content</span>
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
