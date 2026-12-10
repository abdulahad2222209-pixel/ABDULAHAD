import React, { useState } from 'react';
import { ArrowRight, Bookmark, Check } from 'lucide-react';
import { HERO_CAPSULE_IMAGE, HOME_SAMPLE_LOOKS } from '../data/sampleData';
import { OutfitSuggestion, SavedOutfit, WardrobeItem } from '../types';
import { GarmentImage } from './GarmentImage';
import { AppPage } from './Navbar';

interface HomePageProps {
  wardrobe: WardrobeItem[];
  savedOutfits: SavedOutfit[];
  onNavigate: (page: AppPage) => void;
  onSaveSampleLook: (look: {
    outfit: OutfitSuggestion;
    occasion: string;
    stylePreference: string;
    season: string;
  }) => void;
  onOpenAssistantWithPreset: (occasion: string, stylePreference: string, season: string) => void;
  onLoadSampleData: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  wardrobe,
  savedOutfits,
  onNavigate,
  onSaveSampleLook,
  onOpenAssistantWithPreset,
  onLoadSampleData,
}) => {
  const [recentlySavedId, setRecentlySavedId] = useState<string | null>(null);
  const wardrobeMap = new Map(wardrobe.map((item) => [item.id, item]));

  const handleSaveLook = (look: (typeof HOME_SAMPLE_LOOKS)[number]) => {
    onSaveSampleLook(look);
    setRecentlySavedId(look.outfit.id);
    setTimeout(() => {
      setRecentlySavedId((prev) => (prev === look.outfit.id ? null : prev));
    }, 2200);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      {/* Editorial Split Hero */}
      <section className="grid grid-cols-1 items-stretch gap-10 py-10 sm:py-14 lg:grid-cols-12 lg:gap-12 lg:py-16">
        <div className="flex flex-col justify-between gap-8 lg:col-span-6">
          <div className="space-y-6">
            <p className="text-xs font-medium tracking-wide text-[#6D28D9] dark:text-[#A78BFA]">
              Personal Wardrobe · AI Styling Assistant
            </p>
            <h1 className="font-editorial text-4xl font-semibold leading-[1.08] tracking-tight text-[#1C1B1A] sm:text-5xl lg:text-[3.5rem] dark:text-[#F4F3F0]">
              Dress with intention from what you already own.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#57534E] dark:text-[#B4AFA7]">
              StyleSync turns your closet into a curated visual catalog and composes practical, wearable outfit combinations for any occasion, weather, or mood—grounded strictly in the pieces you have.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('assistant')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#6D28D9] px-6 py-3 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#5B21B6] dark:bg-[#7C3AED] dark:hover:bg-[#6D28D9] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] focus-visible:ring-offset-2"
              >
                <span>Start Styling</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('wardrobe')}
                className="inline-flex items-center gap-2 rounded-lg border border-[#DCD7CE] bg-transparent px-5 py-3 text-sm font-medium text-[#1C1B1A] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#F3F1ED] dark:border-[#2E2E35] dark:text-[#F4F3F0] dark:hover:bg-[#1D1D21]"
              >
                <span>Build My Wardrobe</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#E7E4DE] pt-6 text-xs text-[#625E58] dark:border-[#2A2A30] dark:text-[#A39F98]">
            <span className="tabular-nums">
              <strong className="font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]">
                {wardrobe.length}
              </strong>{' '}
              wardrobe {wardrobe.length === 1 ? 'item' : 'items'} loaded
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              <strong className="font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]">
                {savedOutfits.length}
              </strong>{' '}
              saved {savedOutfits.length === 1 ? 'outfit' : 'outfits'}
            </span>
            {wardrobe.length === 0 && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onLoadSampleData}
                  className="font-medium text-[#6D28D9] underline underline-offset-4 hover:text-[#5B21B6] dark:text-[#A78BFA]"
                >
                  Try sample wardrobe
                </button>
              </>
            )}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="h-full overflow-hidden rounded-2xl border border-[#E7E4DE] bg-[#F1EFEA] dark:border-[#2A2A30] dark:bg-[#1C1C20]">
            <img
              src={HERO_CAPSULE_IMAGE}
              alt="Curated minimalist capsule wardrobe hanging on a brushed steel garment rack in sunlit studio"
              referrerPolicy="no-referrer"
              className="aspect-[4/3] w-full object-cover lg:h-full"
            />
          </div>
        </div>
      </section>

      {/* Editorial 3-Step Workflow Highlights */}
      <section className="border-t border-[#E7E4DE] py-14 dark:border-[#2A2A30]">
        <div className="mb-10 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-[#6D28D9] dark:text-[#A78BFA]">
              The Workflow
            </p>
            <h2 className="font-editorial mt-1 text-2xl font-semibold text-[#1C1B1A] sm:text-3xl dark:text-[#F4F3F0]">
              From individual garments to complete outfits
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <article className="space-y-3 border-t border-[#DCD7CE] pt-5 dark:border-[#2E2E35]">
            <p className="text-xs font-semibold tracking-wide text-[#6D28D9] tabular-nums dark:text-[#A78BFA]">
              01. Catalog
            </p>
            <h3 className="font-editorial text-xl font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]">
              Save what is in your closet
            </h3>
            <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#A39F98]">
              Add clothes manually or upload a garment photo for automatic category and color suggestions you can review and edit.
            </p>
          </article>

          <article className="space-y-3 border-t border-[#DCD7CE] pt-5 dark:border-[#2E2E35]">
            <p className="text-xs font-semibold tracking-wide text-[#6D28D9] tabular-nums dark:text-[#A78BFA]">
              02. Compose
            </p>
            <h3 className="font-editorial text-xl font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]">
              Brief the Style Assistant
            </h3>
            <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#A39F98]">
              Pick an occasion, style aesthetic, weather, or an anchor piece you want to wear. Suggestions stay grounded in your inventory.
            </p>
          </article>

          <article className="space-y-3 border-t border-[#DCD7CE] pt-5 dark:border-[#2E2E35]">
            <p className="text-xs font-semibold tracking-wide text-[#6D28D9] tabular-nums dark:text-[#A78BFA]">
              03. Revisit
            </p>
            <h3 className="font-editorial text-xl font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]">
              Keep your favorite combinations
            </h3>
            <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#A39F98]">
              Save looks you want to repeat, compare styling notes, or ask for fresh alternatives whenever an option misses the mark.
            </p>
          </article>
        </div>
      </section>

      {/* Curated Sample Outfit Cards */}
      <section className="border-t border-[#E7E4DE] py-14 dark:border-[#2A2A30]">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-[#6D28D9] dark:text-[#A78BFA]">
              Editorial Lookbook
            </p>
            <h2 className="font-editorial mt-1 text-2xl font-semibold text-[#1C1B1A] sm:text-3xl dark:text-[#F4F3F0]">
              Sample outfit combinations
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('assistant')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6D28D9] hover:text-[#5B21B6] dark:text-[#A78BFA] dark:hover:text-[#C4B5FD] whitespace-nowrap shrink-0"
          >
            <span>Open Style Assistant</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {HOME_SAMPLE_LOOKS.map((sample) => {
            const items = sample.outfit.itemIds
              .map((id) => wardrobeMap.get(id))
              .filter((item): item is WardrobeItem => Boolean(item));
            const isAlreadySaved = savedOutfits.some(
              (s) => s.title === sample.outfit.title
            );
            const justSaved = recentlySavedId === sample.outfit.id;

            return (
              <article
                key={sample.outfit.id}
                className="flex flex-col justify-between rounded-xl border border-[#E7E4DE] bg-white p-5 transition-shadow duration-150 hover:shadow-sm dark:border-[#2A2A30] dark:bg-[#18181B]"
              >
                <div className="space-y-4">
                  {/* Unboxed quiet metadata line */}
                  <p className="text-xs text-[#625E58] dark:text-[#A39F98]">
                    {sample.occasion} <span aria-hidden="true">·</span> {sample.stylePreference}{' '}
                    <span aria-hidden="true">·</span> {sample.season}
                  </p>

                  <h3 className="font-editorial text-xl font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]">
                    {sample.outfit.title}
                  </h3>

                  {/* Visual 2x2 garment grid */}
                  {items.length > 0 ? (
                    <div className="grid grid-cols-2 gap-2.5">
                      {items.slice(0, 4).map((item) => (
                        <div key={item.id} className="group space-y-1">
                          <GarmentImage
                            imageUrl={item.imageUrl}
                            name={item.name}
                            category={item.category}
                            color={item.color}
                            className="aspect-[4/3] w-full rounded-lg border border-[#EAE7E1] dark:border-[#2D2D34]"
                          />
                          <p className="truncate text-[11px] font-medium text-[#4A4844] dark:text-[#C7C3BC]">
                            {item.name}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-lg border border-dashed border-[#DCD7CE] p-6 text-center text-xs text-[#625E58] dark:border-[#2E2E35] dark:text-[#A39F98]">
                      Sample items were cleared. Load sample wardrobe to preview these pieces.
                    </div>
                  )}

                  <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#B4AFA7]">
                    {sample.outfit.reason}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#EEECE6] pt-4 dark:border-[#27272D]">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenAssistantWithPreset(
                        sample.occasion,
                        sample.stylePreference,
                        sample.season
                      )
                    }
                    className="text-xs font-medium text-[#1C1B1A] hover:text-[#6D28D9] dark:text-[#E5E2DC] dark:hover:text-[#A78BFA] whitespace-nowrap"
                  >
                    Try similar prompt
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSaveLook(sample)}
                    disabled={items.length === 0}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCD7CE] px-3 py-1.5 text-xs font-medium text-[#1C1B1A] transition-colors hover:border-[#6D28D9] hover:text-[#6D28D9] disabled:opacity-40 dark:border-[#2E2E35] dark:text-[#F4F3F0] dark:hover:border-[#A78BFA] dark:hover:text-[#A78BFA] whitespace-nowrap shrink-0"
                  >
                    {justSaved || isAlreadySaved ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#6D28D9] dark:text-[#A78BFA]" />
                        <span>{justSaved ? 'Saved' : 'In Saved'}</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="h-3.5 w-3.5" />
                        <span>Save Look</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
