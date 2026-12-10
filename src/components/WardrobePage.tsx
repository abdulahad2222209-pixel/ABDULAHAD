import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Shirt, Sparkles, Trash2 } from 'lucide-react';
import { SeasonOption, WardrobeCategory, WardrobeItem } from '../types';
import { GarmentImage } from './GarmentImage';

interface WardrobePageProps {
  items: WardrobeItem[];
  onOpenAdd: () => void;
  onOpenEdit: (item: WardrobeItem) => void;
  onDeleteItem: (id: string) => void;
  onStyleWithItem: (itemId: string) => void;
  onLoadSampleData: () => void;
}

const CATEGORY_TABS: Array<'All' | WardrobeCategory> = [
  'All',
  'Tops',
  'Bottoms',
  'Outerwear',
  'Footwear',
  'Dresses & Sets',
  'Accessories',
];

const SEASON_FILTERS: Array<'All' | SeasonOption> = [
  'All',
  'All-Season',
  'Spring / Fall',
  'Summer',
  'Winter',
];

export const WardrobePage: React.FC<WardrobePageProps> = ({
  items,
  onOpenAdd,
  onOpenEdit,
  onDeleteItem,
  onStyleWithItem,
  onLoadSampleData,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | WardrobeCategory>('All');
  const [selectedColor, setSelectedColor] = useState<string>('All');
  const [selectedSeason, setSelectedSeason] = useState<'All' | SeasonOption>('All');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const availableColors = useMemo(() => {
    const colorSet = new Set<string>();
    items.forEach((item) => {
      if (item.color?.trim()) {
        colorSet.add(item.color.trim());
      }
    });
    return ['All', ...Array.from(colorSet).sort((a, b) => a.localeCompare(b))];
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (selectedColor !== 'All' && item.color.toLowerCase() !== selectedColor.toLowerCase()) return false;
      if (selectedSeason !== 'All' && item.season !== selectedSeason) return false;
      if (q) {
        const hay = `${item.name} ${item.color} ${item.category} ${item.notes ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, searchQuery, selectedCategory, selectedColor, selectedSeason]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All' ||
    selectedColor !== 'All' ||
    selectedSeason !== 'All';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedColor('All');
    setSelectedSeason('All');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-5 border-b border-[#E7E4DE] pb-7 sm:flex-row sm:items-end sm:justify-between dark:border-[#2A2A30]">
        <div>
          <p className="text-xs font-medium text-[#6D28D9] dark:text-[#A78BFA]">
            Digital Closet
          </p>
          <h1 className="font-editorial mt-1 text-3xl font-semibold text-[#1C1B1A] sm:text-4xl dark:text-[#F4F3F0]">
            My Wardrobe
          </h1>
          <p className="mt-2 text-sm text-[#57534E] dark:text-[#A39F98] tabular-nums">
            {items.length} {items.length === 1 ? 'piece' : 'pieces'} cataloged
            {hasActiveFilters ? ` · showing ${filteredItems.length}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {items.length === 0 && (
            <button
              type="button"
              onClick={onLoadSampleData}
              className="rounded-lg border border-[#DCD7CE] px-4 py-2.5 text-sm font-medium text-[#1C1B1A] transition-colors hover:bg-[#F3F1ED] dark:border-[#2E2E35] dark:text-[#F4F3F0] dark:hover:bg-[#1D1D21]"
            >
              Load Sample Wardrobe
            </button>
          )}
          <button
            type="button"
            onClick={onOpenAdd}
            className="inline-flex items-center gap-2 rounded-lg bg-[#6D28D9] px-4 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#5B21B6] dark:bg-[#7C3AED] dark:hover:bg-[#6D28D9]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Clothing Item</span>
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      {items.length > 0 && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8881]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by item name, color, or note..."
                aria-label="Search wardrobe items"
                className="w-full rounded-lg border border-[#DCD7CE] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1C1B1A] placeholder:text-[#9A958E] focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20 dark:border-[#2E2E35] dark:bg-[#18181B] dark:text-[#F4F3F0]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="filter-color"
                  className="text-xs font-medium text-[#625E58] dark:text-[#A39F98]"
                >
                  Color
                </label>
                <select
                  id="filter-color"
                  value={selectedColor}
                  onChange={(e) => setSelectedColor(e.target.value)}
                  className="rounded-lg border border-[#DCD7CE] bg-white px-3 py-2 text-xs font-medium text-[#1C1B1A] focus:border-[#6D28D9] focus:outline-none dark:border-[#2E2E35] dark:bg-[#18181B] dark:text-[#F4F3F0]"
                >
                  {availableColors.map((col) => (
                    <option key={col} value={col}>
                      {col === 'All' ? 'All Colors' : col}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="filter-season"
                  className="text-xs font-medium text-[#625E58] dark:text-[#A39F98]"
                >
                  Season
                </label>
                <select
                  id="filter-season"
                  value={selectedSeason}
                  onChange={(e) => setSelectedSeason(e.target.value as 'All' | SeasonOption)}
                  className="rounded-lg border border-[#DCD7CE] bg-white px-3 py-2 text-xs font-medium text-[#1C1B1A] focus:border-[#6D28D9] focus:outline-none dark:border-[#2E2E35] dark:bg-[#18181B] dark:text-[#F4F3F0]"
                >
                  {SEASON_FILTERS.map((s) => (
                    <option key={s} value={s}>
                      {s === 'All' ? 'All Seasons' : s}
                    </option>
                  ))}
                </select>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-medium text-[#6D28D9] hover:underline dark:text-[#A78BFA]"
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>

          {/* Interactive Category Segmented Control */}
          <div
            className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#F1EFEA] p-1.5 dark:bg-[#18181B]"
            role="tablist"
            aria-label="Filter wardrobe by category"
          >
            {CATEGORY_TABS.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-white text-[#1C1B1A] shadow-sm dark:bg-[#27272D] dark:text-[#F4F3F0]'
                      : 'text-[#625E58] hover:text-[#1C1B1A] dark:text-[#A39F98] dark:hover:text-[#F4F3F0]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Wardrobe Empty State */}
      {items.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-[#DCD7CE] bg-white px-6 py-16 text-center dark:border-[#2E2E35] dark:bg-[#18181B]">
          <Shirt
            className="mx-auto h-10 w-10 text-[#8C8881] dark:text-[#918E88]"
            strokeWidth={1.35}
            aria-hidden="true"
          />
          <h2 className="font-editorial mt-4 text-2xl font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]">
            Your wardrobe is currently empty
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#57534E] dark:text-[#A39F98]">
            Add a few tops, bottoms, and shoes you already own—or load our 9-piece capsule wardrobe to test the Style Assistant immediately.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onOpenAdd}
              className="inline-flex items-center gap-2 rounded-lg bg-[#6D28D9] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#5B21B6] dark:bg-[#7C3AED]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add First Item</span>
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
      ) : filteredItems.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-[#E7E4DE] bg-white px-6 py-14 text-center dark:border-[#2A2A30] dark:bg-[#18181B]">
          <h2 className="font-editorial text-xl font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]">
            No items match your active filters
          </h2>
          <p className="mt-2 text-sm text-[#57534E] dark:text-[#A39F98]">
            Try clearing your search or switching category and color filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-lg border border-[#DCD7CE] px-4 py-2 text-sm font-medium text-[#1C1B1A] hover:bg-[#F3F1ED] dark:border-[#2E2E35] dark:text-[#F4F3F0] dark:hover:bg-[#222226]"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map((item) => {
            const isConfirmingDelete = pendingDeleteId === item.id;
            return (
              <article
                key={item.id}
                className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[#E7E4DE] bg-white transition-all duration-150 hover:-translate-y-0.5 hover:shadow-sm dark:border-[#2A2A30] dark:bg-[#18181B]"
              >
                <div>
                  <GarmentImage
                    imageUrl={item.imageUrl}
                    name={item.name}
                    category={item.category}
                    color={item.color}
                    className="aspect-[4/3] w-full border-b border-[#EEECE6] dark:border-[#25252B]"
                  />

                  <div className="p-4 space-y-1.5">
                    <p className="text-[11px] font-medium text-[#625E58] dark:text-[#A39F98]">
                      {item.category} <span aria-hidden="true">·</span> {item.color}{' '}
                      <span aria-hidden="true">·</span> {item.season}
                    </p>
                    <h2 className="text-base font-semibold leading-snug text-[#1C1B1A] dark:text-[#F4F3F0]">
                      {item.name}
                    </h2>
                    {item.notes && (
                      <p className="line-clamp-2 text-xs leading-relaxed text-[#57534E] dark:text-[#9A968F]">
                        {item.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-[#F0EDE7] px-4 py-3 dark:border-[#25252B]">
                  {isConfirmingDelete ? (
                    <div className="flex w-full items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteItem(item.id);
                          setPendingDeleteId(null);
                        }}
                        className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-700"
                      >
                        Remove
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteId(null)}
                        className="text-xs font-medium text-[#625E58] hover:text-[#1C1B1A] dark:text-[#A39F98]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onStyleWithItem(item.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#6D28D9] hover:text-[#5B21B6] dark:text-[#A78BFA] dark:hover:text-[#C4B5FD] whitespace-nowrap"
                      >
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Style with this</span>
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onOpenEdit(item)}
                          aria-label={`Edit ${item.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#625E58] hover:bg-[#F3F1ED] hover:text-[#1C1B1A] dark:text-[#A39F98] dark:hover:bg-[#27272D] dark:hover:text-[#F4F3F0]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteId(item.id)}
                          aria-label={`Delete ${item.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#625E58] hover:bg-red-50 hover:text-red-600 dark:text-[#A39F98] dark:hover:bg-red-950/30 dark:hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
