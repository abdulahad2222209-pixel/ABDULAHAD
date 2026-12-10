import React, { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Eye, Trash2, X } from 'lucide-react';
import { SavedOutfit, WardrobeItem } from '../types';
import { GarmentImage } from './GarmentImage';

interface SavedOutfitsPageProps {
  savedOutfits: SavedOutfit[];
  wardrobe: WardrobeItem[];
  onRemoveOutfit: (id: string) => void;
  onGoToAssistant: () => void;
  onTryVariation: (outfit: SavedOutfit) => void;
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return 'Saved';
  }
}

export const SavedOutfitsPage: React.FC<SavedOutfitsPageProps> = ({
  savedOutfits,
  wardrobe,
  onRemoveOutfit,
  onGoToAssistant,
  onTryVariation,
}) => {
  const [selectedOutfit, setSelectedOutfit] = useState<SavedOutfit | null>(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);

  const wardrobeMap = useMemo(
    () => new Map(wardrobe.map((item) => [item.id, item])),
    [wardrobe]
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-5 border-b border-[#E7E4DE] pb-7 sm:flex-row sm:items-end sm:justify-between dark:border-[#2A2A30]">
        <div>
          <p className="text-xs font-medium text-[#6D28D9] dark:text-[#A78BFA]">
            Personal Lookbook
          </p>
          <h1 className="font-editorial mt-1 text-3xl font-semibold text-[#1C1B1A] sm:text-4xl dark:text-[#F4F3F0]">
            Saved Outfits
          </h1>
          <p className="mt-2 text-sm text-[#57534E] dark:text-[#A39F98] tabular-nums">
            {savedOutfits.length} {savedOutfits.length === 1 ? 'combination' : 'combinations'} saved for quick reference
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToAssistant}
          className="inline-flex items-center gap-2 rounded-lg bg-[#6D28D9] px-4 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#5B21B6] dark:bg-[#7C3AED] dark:hover:bg-[#6D28D9]"
        >
          <span>Create New Outfit</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {savedOutfits.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-[#DCD7CE] bg-white px-6 py-16 text-center dark:border-[#2E2E35] dark:bg-[#18181B]">
          <Bookmark
            className="mx-auto h-10 w-10 text-[#8C8881]"
            strokeWidth={1.35}
            aria-hidden="true"
          />
          <h2 className="font-editorial mt-4 text-2xl font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]">
            No saved outfits yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#57534E] dark:text-[#A39F98]">
            Use the Style Assistant to generate outfit ideas from your wardrobe, then save your favorite combinations here.
          </p>
          <button
            type="button"
            onClick={onGoToAssistant}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#6D28D9] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#5B21B6] dark:bg-[#7C3AED]"
          >
            <span>Open Style Assistant</span>
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {savedOutfits.map((outfit) => {
            const matchedItems = outfit.itemIds
              .map((id) => wardrobeMap.get(id))
              .filter((item): item is WardrobeItem => Boolean(item));
            const missingCount = outfit.itemIds.length - matchedItems.length;
            const confirming = confirmRemoveId === outfit.id;

            return (
              <article
                key={outfit.id}
                className="flex flex-col justify-between rounded-xl border border-[#E7E4DE] bg-white p-5 transition-shadow duration-150 hover:shadow-sm dark:border-[#2A2A30] dark:bg-[#18181B]"
              >
                <div className="space-y-4">
                  <p className="text-xs text-[#625E58] dark:text-[#A39F98] tabular-nums">
                    {outfit.occasion} <span aria-hidden="true">·</span> {outfit.stylePreference}{' '}
                    <span aria-hidden="true">·</span> {formatDate(outfit.createdAt)}
                  </p>

                  <h2 className="font-editorial text-xl font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]">
                    {outfit.title}
                  </h2>

                  {matchedItems.length > 0 ? (
                    <div className="grid grid-cols-2 gap-2.5">
                      {matchedItems.slice(0, 4).map((item) => (
                        <div key={item.id} className="group space-y-1">
                          <GarmentImage
                            imageUrl={item.imageUrl}
                            name={item.name}
                            category={item.category}
                            color={item.color}
                            className="aspect-[4/3] w-full rounded-lg border border-[#EAE7E1] dark:border-[#2C2C33]"
                          />
                          <p className="truncate text-[11px] font-medium text-[#4A4844] dark:text-[#C7C3BC]">
                            {item.name}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-lg border border-dashed border-[#DCD7CE] p-5 text-center text-xs text-[#625E58] dark:border-[#2E2E35] dark:text-[#A39F98]">
                      Items originally in this outfit were removed from your wardrobe.
                    </div>
                  )}

                  {missingCount > 0 && matchedItems.length > 0 && (
                    <p className="text-[11px] text-[#7A756D] dark:text-[#8E8A84]">
                      {missingCount} {missingCount === 1 ? 'item was' : 'items were'} removed from your wardrobe.
                    </p>
                  )}

                  <p className="line-clamp-3 text-sm leading-relaxed text-[#57534E] dark:text-[#B4AFA7]">
                    {outfit.reason}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#EEECE6] pt-4 dark:border-[#27272D]">
                  {confirming ? (
                    <div className="flex w-full items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onRemoveOutfit(outfit.id);
                          setConfirmRemoveId(null);
                          if (selectedOutfit?.id === outfit.id) {
                            setSelectedOutfit(null);
                          }
                        }}
                        className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
                      >
                        Confirm Remove
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmRemoveId(null)}
                        className="text-xs font-medium text-[#625E58] dark:text-[#A39F98]"
                      >
                        Keep
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setSelectedOutfit(outfit)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C1B1A] hover:text-[#6D28D9] dark:text-[#E5E2DC] dark:hover:text-[#A78BFA]"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Open Outfit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfirmRemoveId(outfit.id)}
                        aria-label={`Remove ${outfit.title}`}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#625E58] hover:bg-red-50 hover:text-red-600 dark:text-[#A39F98] dark:hover:bg-red-950/30 dark:hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      {selectedOutfit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="saved-outfit-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedOutfit(null);
          }}
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E7E4DE] bg-[#FAF9F7] p-6 shadow-xl sm:p-8 dark:border-[#2E2E35] dark:bg-[#18181B]">
            <div className="flex items-start justify-between gap-4 border-b border-[#E7E4DE] pb-4 dark:border-[#2A2A30]">
              <div>
                <p className="text-xs text-[#625E58] dark:text-[#A39F98] tabular-nums">
                  {selectedOutfit.occasion} <span aria-hidden="true">·</span>{' '}
                  {selectedOutfit.stylePreference} <span aria-hidden="true">·</span>{' '}
                  {selectedOutfit.season} <span aria-hidden="true">·</span>{' '}
                  {formatDate(selectedOutfit.createdAt)}
                </p>
                <h2
                  id="saved-outfit-modal-title"
                  className="font-editorial mt-1 text-2xl font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]"
                >
                  {selectedOutfit.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOutfit(null)}
                aria-label="Close detail dialog"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#625E58] hover:bg-[#ECE8E0] dark:text-[#A39F98] dark:hover:bg-[#27272D]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 space-y-6">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {selectedOutfit.itemIds.map((id) => {
                  const item = wardrobeMap.get(id);
                  if (!item) return null;
                  return (
                    <div key={id} className="space-y-1.5">
                      <GarmentImage
                        imageUrl={item.imageUrl}
                        name={item.name}
                        category={item.category}
                        color={item.color}
                        className="aspect-[4/3] w-full rounded-lg border border-[#E7E4DE] dark:border-[#2E2E35]"
                      />
                      <p className="text-xs font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-[#625E58] dark:text-[#A39F98]">
                        {item.category} · {item.color}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-3 border-t border-[#E7E4DE] pt-4 dark:border-[#2A2A30]">
                <h3 className="text-xs font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]">
                  Why it works
                </h3>
                <p className="text-sm leading-relaxed text-[#4A4844] dark:text-[#D1CEC8]">
                  {selectedOutfit.reason}
                </p>

                {selectedOutfit.stylingTips.length > 0 && (
                  <div className="pt-2 space-y-1.5">
                    <h3 className="text-xs font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]">
                      Styling Notes
                    </h3>
                    <ul className="space-y-1 text-xs text-[#57534E] dark:text-[#A39F98]">
                      {selectedOutfit.stylingTips.map((tip, idx) => (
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
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E7E4DE] pt-4 dark:border-[#2A2A30]">
                <button
                  type="button"
                  onClick={() => {
                    onRemoveOutfit(selectedOutfit.id);
                    setSelectedOutfit(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Remove Saved Outfit</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const outfitCopy = selectedOutfit;
                    setSelectedOutfit(null);
                    onTryVariation(outfitCopy);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#6D28D9] px-4 py-2 text-xs font-medium text-white hover:bg-[#5B21B6] dark:bg-[#7C3AED]"
                >
                  <span>Generate Variation</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
