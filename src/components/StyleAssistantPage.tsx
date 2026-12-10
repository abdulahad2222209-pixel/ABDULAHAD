import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  Check,
  Loader2,
  Plus,
  RefreshCw,
  Shirt,
  Sparkles,
} from 'lucide-react';
import { generateOutfitSuggestions } from '../services/aiService';
import {
  OutfitSuggestion,
  SavedOutfit,
  UserPreferences,
  WardrobeItem,
} from '../types';
import { GarmentImage } from './GarmentImage';

interface StyleAssistantPageProps {
  wardrobe: WardrobeItem[];
  savedOutfits: SavedOutfit[];
  preferences: UserPreferences;
  initialPreset?: {
    occasion?: string;
    stylePreference?: string;
    season?: string;
    anchorItemId?: string;
  } | null;
  onSaveOutfit: (
    suggestion: OutfitSuggestion,
    context: { occasion: string; stylePreference: string; season: string }
  ) => void;
  onOpenAddItem: () => void;
  onLoadSampleData: () => void;
}

const OCCASION_PRESETS = [
  'University',
  'Casual Day Out',
  'Smart Casual Work',
  'Family Event',
  'Evening Dinner',
  'Travel Day',
];

const STYLE_PREFERENCES = [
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
  'Rainy Day',
];

export const StyleAssistantPage: React.FC<StyleAssistantPageProps> = ({
  wardrobe,
  savedOutfits,
  preferences,
  initialPreset,
  onSaveOutfit,
  onOpenAddItem,
  onLoadSampleData,
}) => {
  const [occasion, setOccasion] = useState(
    initialPreset?.occasion || 'Casual Day Out'
  );
  const [stylePreference, setStylePreference] = useState(
    initialPreset?.stylePreference || preferences.preferredStyles[0] || 'Minimal'
  );
  const [season, setSeason] = useState(
    initialPreset?.season || preferences.defaultSeason || 'Mild Weather'
  );
  const [anchorItemId, setAnchorItemId] = useState<string>(
    initialPreset?.anchorItemId || ''
  );
  const [constraints, setConstraints] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [results, setResults] = useState<OutfitSuggestion[]>([]);
  const [wardrobeGapNote, setWardrobeGapNote] = useState<string | undefined>(undefined);
  const [savedResultIds, setSavedResultIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (initialPreset) {
      if (initialPreset.occasion) setOccasion(initialPreset.occasion);
      if (initialPreset.stylePreference) setStylePreference(initialPreset.stylePreference);
      if (initialPreset.season) setSeason(initialPreset.season);
      if (initialPreset.anchorItemId !== undefined) {
        setAnchorItemId(initialPreset.anchorItemId);
      }
    }
  }, [initialPreset]);

  // Clear stale anchor item if deleted from wardrobe
  useEffect(() => {
    if (anchorItemId && !wardrobe.some((i) => i.id === anchorItemId)) {
      setAnchorItemId('');
    }
  }, [wardrobe, anchorItemId]);

  const wardrobeMap = useMemo(
    () => new Map(wardrobe.map((item) => [item.id, item])),
    [wardrobe]
  );

  const selectedAnchorItem = anchorItemId ? wardrobeMap.get(anchorItemId) : undefined;

  const runGeneration = async (excludePreviousTitles: boolean) => {
    if (wardrobe.length < 2) {
      setErrorMsg('Please add at least 2 wardrobe items before generating outfit ideas.');
      return;
    }
    if (!occasion.trim()) {
      setErrorMsg('Please choose or type an occasion.');
      return;
    }

    setErrorMsg(null);
    setIsLoading(true);
    try {
      const response = await generateOutfitSuggestions({
        wardrobeItems: wardrobe,
        occasion: occasion.trim(),
        stylePreference,
        season,
        anchorItemId: anchorItemId || undefined,
        constraints: constraints.trim() || undefined,
        excludedColors: preferences.excludedColors,
        previousTitles: excludePreviousTitles ? results.map((r) => r.title) : [],
      });

      setResults(response.outfits);
      setWardrobeGapNote(response.wardrobeGapNote);
      setSavedResultIds(new Set());
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not generate outfit ideas. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runGeneration(false);
  };

  const handleSave = (suggestion: OutfitSuggestion) => {
    onSaveOutfit(suggestion, {
      occasion: occasion.trim(),
      stylePreference,
      season,
    });
    setSavedResultIds((prev) => {
      const next = new Set(prev);
      next.add(suggestion.id);
      return next;
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-[#E7E4DE] pb-7 dark:border-[#2A2A30]">
        <p className="text-xs font-medium text-[#6D28D9] dark:text-[#A78BFA]">
          AI Styling Studio
        </p>
        <h1 className="font-editorial mt-1 text-3xl font-semibold text-[#1C1B1A] sm:text-4xl dark:text-[#F4F3F0]">
          Style Assistant
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#57534E] dark:text-[#A39F98]">
          Describe where you are going and what feels comfortable today. Suggestions use only the{' '}
          <span className="font-medium text-[#1C1B1A] tabular-nums dark:text-[#F4F3F0]">
            {wardrobe.length}
          </span>{' '}
          {wardrobe.length === 1 ? 'item' : 'items'} in your wardrobe.
        </p>
      </div>

      {wardrobe.length < 2 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-[#DCD7CE] bg-white px-6 py-14 text-center dark:border-[#2E2E35] dark:bg-[#18181B]">
          <Shirt
            className="mx-auto h-10 w-10 text-[#8C8881]"
            strokeWidth={1.35}
            aria-hidden="true"
          />
          <h2 className="font-editorial mt-4 text-2xl font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]">
            Add at least 2 wardrobe items to begin
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#57534E] dark:text-[#A39F98]">
            StyleSync combines pieces you already own rather than inventing garments. Add a couple of items—or load our sample capsule wardrobe.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onOpenAddItem}
              className="inline-flex items-center gap-2 rounded-lg bg-[#6D28D9] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#5B21B6] dark:bg-[#7C3AED]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Wardrobe Item</span>
            </button>
            <button
              type="button"
              onClick={onLoadSampleData}
              className="rounded-lg border border-[#DCD7CE] px-5 py-2.5 text-sm font-medium text-[#1C1B1A] hover:bg-[#F3F1ED] dark:border-[#2E2E35] dark:text-[#F4F3F0] dark:hover:bg-[#222226]"
            >
              Load Sample Wardrobe
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Styling Brief Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 space-y-6 rounded-2xl border border-[#E7E4DE] bg-white p-6 self-start dark:border-[#2A2A30] dark:bg-[#18181B]"
          >
            <div>
              <label
                htmlFor="occasion-input"
                className="block text-xs font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]"
              >
                Occasion
              </label>
              <input
                id="occasion-input"
                type="text"
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                placeholder="e.g., University, gallery opening, coffee..."
                className="mt-2 w-full rounded-lg border border-[#DCD7CE] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#1C1B1A] focus:border-[#6D28D9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20 dark:border-[#2E2E35] dark:bg-[#111113] dark:text-[#F4F3F0]"
              />
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {OCCASION_PRESETS.map((preset) => {
                  const active = occasion.toLowerCase() === preset.toLowerCase();
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setOccasion(preset)}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'border-[#6D28D9] bg-[#6D28D9]/10 text-[#6D28D9] dark:border-[#A78BFA] dark:bg-[#A78BFA]/15 dark:text-[#C4B5FD]'
                          : 'border-[#E7E4DE] bg-[#FAF9F7] text-[#57534E] hover:bg-[#EFECE6] dark:border-[#2E2E35] dark:bg-[#202025] dark:text-[#B4AFA7]'
                      }`}
                    >
                      {preset}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]">
                Style Preference
              </span>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {STYLE_PREFERENCES.map((style) => {
                  const active = stylePreference === style;
                  return (
                    <button
                      key={style}
                      type="button"
                      onClick={() => setStylePreference(style)}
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
              <label
                htmlFor="season-select"
                className="block text-xs font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]"
              >
                Season &amp; Weather
              </label>
              <select
                id="season-select"
                value={season}
                onChange={(e) => setSeason(e.target.value)}
                className="mt-2 w-full rounded-lg border border-[#DCD7CE] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#1C1B1A] focus:border-[#6D28D9] focus:outline-none dark:border-[#2E2E35] dark:bg-[#111113] dark:text-[#F4F3F0]"
              >
                {SEASON_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="anchor-item-select"
                className="block text-xs font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]"
              >
                Optional: Build Around One Item
              </label>
              <select
                id="anchor-item-select"
                value={anchorItemId}
                onChange={(e) => setAnchorItemId(e.target.value)}
                className="mt-2 w-full rounded-lg border border-[#DCD7CE] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#1C1B1A] focus:border-[#6D28D9] focus:outline-none dark:border-[#2E2E35] dark:bg-[#111113] dark:text-[#F4F3F0]"
              >
                <option value="">Any items from my wardrobe</option>
                {wardrobe.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.category} · {item.color})
                  </option>
                ))}
              </select>

              {selectedAnchorItem && (
                <div className="mt-2.5 flex items-center gap-3 rounded-lg border border-[#E7E4DE] bg-[#FAF9F7] p-2.5 dark:border-[#2E2E35] dark:bg-[#111113]">
                  <GarmentImage
                    imageUrl={selectedAnchorItem.imageUrl}
                    name={selectedAnchorItem.name}
                    category={selectedAnchorItem.category}
                    color={selectedAnchorItem.color}
                    className="h-12 w-16 shrink-0 rounded-md"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]">
                      {selectedAnchorItem.name}
                    </p>
                    <p className="text-[11px] text-[#625E58] dark:text-[#A39F98]">
                      Included in every suggested look
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAnchorItemId('')}
                    className="text-xs text-[#625E58] hover:text-[#1C1B1A] dark:text-[#A39F98]"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="constraints-input"
                className="block text-xs font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]"
              >
                Additional Notes or Constraints
              </label>
              <textarea
                id="constraints-input"
                rows={2}
                maxLength={260}
                value={constraints}
                onChange={(e) => setConstraints(e.target.value)}
                placeholder="e.g., Walking a lot today, prefer breathable layers, no blazers"
                className="mt-2 w-full rounded-lg border border-[#DCD7CE] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#1C1B1A] placeholder:text-[#9A958E] focus:border-[#6D28D9] focus:bg-white focus:outline-none dark:border-[#2E2E35] dark:bg-[#111113] dark:text-[#F4F3F0]"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#6D28D9] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#5B21B6] disabled:opacity-60 dark:bg-[#7C3AED] dark:hover:bg-[#6D28D9]"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Generating Outfit Ideas...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Generate Outfits</span>
                </>
              )}
            </button>
          </form>

          {/* Right: Outfit Results */}
          <div className="lg:col-span-7 space-y-6">
            {errorMsg && (
              <div
                role="alert"
                className="flex flex-col gap-3 rounded-xl border border-red-300 bg-red-50 p-5 text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
                  <div className="space-y-1">
                    <p className="text-sm font-semibold">Styling request could not complete</p>
                    <p className="text-xs leading-relaxed opacity-90">{errorMsg}</p>
                  </div>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => runGeneration(false)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3.5 py-1.5 text-xs font-medium text-red-800 hover:bg-red-100 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Retry Request</span>
                  </button>
                </div>
              </div>
            )}

            {isLoading && (
              <div className="space-y-5" aria-live="polite" aria-busy="true">
                {[0, 1].map((idx) => (
                  <div
                    key={idx}
                    className="animate-pulse rounded-2xl border border-[#E7E4DE] bg-white p-6 dark:border-[#2A2A30] dark:bg-[#18181B]"
                  >
                    <div className="h-4 w-32 rounded bg-[#ECE8E0] dark:bg-[#27272D]" />
                    <div className="mt-3 h-6 w-56 rounded bg-[#E4DFD5] dark:bg-[#2E2E35]" />
                    <div className="mt-5 grid grid-cols-3 gap-3">
                      <div className="aspect-[4/3] rounded-lg bg-[#F1EFEA] dark:bg-[#222226]" />
                      <div className="aspect-[4/3] rounded-lg bg-[#F1EFEA] dark:bg-[#222226]" />
                      <div className="aspect-[4/3] rounded-lg bg-[#F1EFEA] dark:bg-[#222226]" />
                    </div>
                    <div className="mt-5 h-4 w-full rounded bg-[#ECE8E0] dark:bg-[#27272D]" />
                    <div className="mt-2 h-4 w-3/4 rounded bg-[#ECE8E0] dark:bg-[#27272D]" />
                  </div>
                ))}
              </div>
            )}

            {!isLoading && results.length === 0 && !errorMsg && (
              <div className="rounded-2xl border border-[#E7E4DE] bg-white p-8 sm:p-10 dark:border-[#2A2A30] dark:bg-[#18181B]">
                <p className="text-xs font-medium text-[#6D28D9] dark:text-[#A78BFA]">
                  Ready to Style
                </p>
                <h2 className="font-editorial mt-2 text-2xl font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]">
                  Set your brief to see outfit combinations
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#57534E] dark:text-[#A39F98]">
                  StyleSync reviews your saved pieces—including colors, seasons, and fit notes—to propose practical outfits you can actually wear today, along with clear reasoning and styling notes.
                </p>
                <div className="mt-6 border-t border-[#EEECE6] pt-5 text-xs text-[#625E58] dark:border-[#27272D] dark:text-[#A39F98]">
                  Current brief: <strong className="text-[#1C1B1A] dark:text-[#F4F3F0]">{occasion}</strong>{' '}
                  <span aria-hidden="true">·</span> {stylePreference}{' '}
                  <span aria-hidden="true">·</span> {season}
                </div>
              </div>
            )}

            {!isLoading && results.length > 0 && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-editorial text-2xl font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]">
                      Suggested Looks
                    </h2>
                    <p className="text-xs text-[#625E58] dark:text-[#A39F98]">
                      {occasion} <span aria-hidden="true">·</span> {stylePreference}{' '}
                      <span aria-hidden="true">·</span> {season}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => runGeneration(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCD7CE] bg-white px-3.5 py-2 text-xs font-medium text-[#1C1B1A] transition-colors hover:bg-[#F3F1ED] dark:border-[#2E2E35] dark:bg-[#18181B] dark:text-[#F4F3F0] dark:hover:bg-[#222226]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Try Another Set</span>
                  </button>
                </div>

                {wardrobeGapNote && (
                  <div className="rounded-xl border border-[#DCD7CE] bg-[#F3F1ED] p-4 text-xs leading-relaxed text-[#4A4844] dark:border-[#2E2E35] dark:bg-[#1D1D22] dark:text-[#D1CEC8]">
                    <span className="font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]">
                      Wardrobe note:{' '}
                    </span>
                    {wardrobeGapNote}
                  </div>
                )}

                {results.map((outfit) => {
                  const items = outfit.itemIds
                    .map((id) => wardrobeMap.get(id))
                    .filter((item): item is WardrobeItem => Boolean(item));
                  const isSaved =
                    savedResultIds.has(outfit.id) ||
                    savedOutfits.some(
                      (s) =>
                        s.title === outfit.title &&
                        s.itemIds.join(',') === outfit.itemIds.join(',')
                    );

                  return (
                    <article
                      key={outfit.id}
                      className="rounded-2xl border border-[#E7E4DE] bg-white p-6 space-y-5 dark:border-[#2A2A30] dark:bg-[#18181B]"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <p className="text-xs text-[#625E58] dark:text-[#A39F98] tabular-nums">
                            {items.length} wardrobe {items.length === 1 ? 'piece' : 'pieces'}
                          </p>
                          <h3 className="font-editorial mt-0.5 text-2xl font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]">
                            {outfit.title}
                          </h3>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSave(outfit)}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                            isSaved
                              ? 'border border-[#6D28D9]/40 bg-[#6D28D9]/10 text-[#6D28D9] dark:border-[#A78BFA]/40 dark:bg-[#A78BFA]/15 dark:text-[#C4B5FD]'
                              : 'bg-[#6D28D9] text-white hover:bg-[#5B21B6] dark:bg-[#7C3AED] dark:hover:bg-[#6D28D9]'
                          }`}
                        >
                          {isSaved ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Saved</span>
                            </>
                          ) : (
                            <>
                              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Save Outfit</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Garment items grid */}
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                        {items.map((item) => (
                          <div key={item.id} className="group space-y-1.5">
                            <GarmentImage
                              imageUrl={item.imageUrl}
                              name={item.name}
                              category={item.category}
                              color={item.color}
                              className="aspect-[4/3] w-full rounded-lg border border-[#EAE7E1] dark:border-[#2C2C33]"
                            />
                            <p className="truncate text-xs font-medium text-[#1C1B1A] dark:text-[#F4F3F0]">
                              {item.name}
                            </p>
                            <p className="truncate text-[11px] text-[#625E58] dark:text-[#A39F98]">
                              {item.category} · {item.color}
                            </p>
                          </div>
                        ))}
                      </div>

                      {/* Rationale & Tips */}
                      <div className="space-y-3 border-t border-[#EEECE6] pt-4 dark:border-[#27272D]">
                        <p className="text-sm leading-relaxed text-[#4A4844] dark:text-[#D1CEC8]">
                          {outfit.reason}
                        </p>

                        {outfit.stylingTips && outfit.stylingTips.length > 0 && (
                          <div className="space-y-1.5">
                            <p className="text-xs font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]">
                              Styling Notes
                            </p>
                            <ul className="space-y-1 text-xs text-[#57534E] dark:text-[#A39F98]">
                              {outfit.stylingTips.map((tip, idx) => (
                                <li key={idx} className="flex items-start gap-2">
                                  <span
                                    aria-hidden="true"
                                    className="mt-1.5 h-1 w-1 rounded-full bg-[#6D28D9] dark:bg-[#A78BFA] shrink-0"
                                  />
                                  <span>{tip}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {outfit.assumptions && outfit.assumptions.length > 0 && (
                          <div className="rounded-lg bg-[#FAF9F7] p-3 text-xs text-[#57534E] dark:bg-[#111113] dark:text-[#A39F98]">
                            <span className="font-semibold text-[#1C1B1A] dark:text-[#E5E2DC]">
                              Assumptions:{' '}
                            </span>
                            {outfit.assumptions.join(' ')}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
