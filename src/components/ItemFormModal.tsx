import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Sparkles, Trash2, Upload, X } from 'lucide-react';
import { analyzeGarmentImage } from '../services/aiService';
import { SeasonOption, WardrobeCategory, WardrobeItem } from '../types';
import { GarmentImage } from './GarmentImage';

interface ItemFormModalProps {
  isOpen: boolean;
  editingItem: WardrobeItem | null;
  onClose: () => void;
  onSave: (itemData: Omit<WardrobeItem, 'id' | 'createdAt'>, existingId?: string) => void;
  onDelete?: (id: string) => void;
}

const CATEGORIES: WardrobeCategory[] = [
  'Tops',
  'Bottoms',
  'Outerwear',
  'Footwear',
  'Dresses & Sets',
  'Accessories',
];

const SEASONS: SeasonOption[] = [
  'All-Season',
  'Spring / Fall',
  'Summer',
  'Winter',
];

const COLOR_SUGGESTIONS = [
  'Black',
  'White',
  'Cream',
  'Beige',
  'Gray',
  'Navy',
  'Blue',
  'Olive',
  'Brown',
  'Burgundy',
];

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_BYTES = 4 * 1024 * 1024;

async function compressImageToDataUrl(file: File): Promise<{ dataUrl: string; base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const maxDim = 760;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas compression unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const outputMime = 'image/jpeg';
        const dataUrl = canvas.toDataURL(outputMime, 0.84);
        const base64 = dataUrl.split(',')[1] || '';
        resolve({ dataUrl, base64, mimeType: outputMime });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const ItemFormModal: React.FC<ItemFormModalProps> = ({
  isOpen,
  editingItem,
  onClose,
  onSave,
  onDelete,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<WardrobeCategory>('Tops');
  const [color, setColor] = useState('');
  const [season, setSeason] = useState<SeasonOption>('All-Season');
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [notes, setNotes] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiSuggestedNotice, setAiSuggestedNotice] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (editingItem) {
        setName(editingItem.name);
        setCategory(editingItem.category);
        setColor(editingItem.color);
        setSeason(editingItem.season);
        setImageUrl(editingItem.imageUrl);
        setNotes(editingItem.notes ?? '');
      } else {
        setName('');
        setCategory('Tops');
        setColor('');
        setSeason('All-Season');
        setImageUrl(undefined);
        setNotes('');
      }
      setErrorMsg(null);
      setAiSuggestedNotice(null);
      setConfirmDelete(false);
    }
  }, [isOpen, editingItem]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    setAiSuggestedNotice(null);

    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrorMsg('Please upload a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setErrorMsg('Image exceeds 4 MB. Please choose a smaller photo.');
      return;
    }

    try {
      const compressed = await compressImageToDataUrl(file);
      setImageUrl(compressed.dataUrl);

      // Automatically offer AI-assisted item description from uploaded photo
      setIsAnalyzing(true);
      try {
        const suggestion = await analyzeGarmentImage(compressed.base64, compressed.mimeType);
        if (!name.trim()) setName(suggestion.name);
        setCategory(suggestion.category);
        if (!color.trim()) setColor(suggestion.color);
        setSeason(suggestion.season);
        if (!notes.trim() && suggestion.notes) setNotes(suggestion.notes);
        setAiSuggestedNotice(
          'Suggested details were filled from your photo. Please review and adjust them if needed.'
        );
      } catch (aiErr) {
        // Non-blocking: user can still save manually even if AI analysis fails
        setAiSuggestedNotice(
          aiErr instanceof Error
            ? `Photo attached. Auto-detection unavailable (${aiErr.message}), so please enter details manually.`
            : 'Photo attached. Please fill in item details manually.'
        );
      } finally {
        setIsAnalyzing(false);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to process image.');
    }
  };

  const handleAnalyzeExistingImage = async () => {
    if (!imageUrl || !imageUrl.startsWith('data:image/')) return;
    setErrorMsg(null);
    setAiSuggestedNotice(null);
    setIsAnalyzing(true);
    try {
      const [header, base64] = imageUrl.split(',');
      const mimeMatch = header.match(/data:(.*?);/);
      const mimeType = mimeMatch?.[1] || 'image/jpeg';
      const suggestion = await analyzeGarmentImage(base64, mimeType);
      setName(suggestion.name);
      setCategory(suggestion.category);
      setColor(suggestion.color);
      setSeason(suggestion.season);
      if (suggestion.notes) setNotes(suggestion.notes);
      setAiSuggestedNotice(
        'Updated fields using photo analysis. Confirm or edit any details before saving.'
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not analyze image.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setErrorMsg('Please enter a garment name.');
      return;
    }
    const trimmedColor = color.trim() || 'Neutral';
    onSave(
      {
        name: trimmedName,
        category,
        color: trimmedColor,
        season,
        imageUrl,
        notes: notes.trim() || undefined,
      },
      editingItem?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E7E4DE] bg-[#FAF9F7] p-6 shadow-xl sm:p-8 dark:border-[#2E2E35] dark:bg-[#18181B]">
        <div className="flex items-start justify-between gap-4 border-b border-[#E7E4DE] pb-4 dark:border-[#2A2A30]">
          <div>
            <h2
              id="item-modal-title"
              className="font-editorial text-2xl font-semibold text-[#1C1B1A] dark:text-[#F4F3F0]"
            >
              {editingItem ? 'Edit Wardrobe Item' : 'Add Wardrobe Item'}
            </h2>
            <p className="mt-1 text-xs text-[#625E58] dark:text-[#A39F98]">
              Upload a photo for quick suggestions or enter your piece manually.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#625E58] hover:bg-[#ECE8E0] hover:text-[#1C1B1A] dark:text-[#A39F98] dark:hover:bg-[#27272D] dark:hover:text-[#F4F3F0]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Image Upload & Preview */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
            <div className="sm:col-span-5 space-y-2">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#DCD7CE] bg-[#F1EFEA] dark:border-[#2E2E35] dark:bg-[#222226]">
                {imageUrl ? (
                  <GarmentImage
                    imageUrl={imageUrl}
                    name={name || 'Uploaded Garment'}
                    category={category}
                    color={color || 'Neutral'}
                    className="h-full w-full"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-[#625E58] transition-colors hover:bg-[#EAE7E0] dark:text-[#A39F98] dark:hover:bg-[#29292F]"
                  >
                    <Upload className="h-6 w-6" aria-hidden="true" />
                    <span className="text-xs font-medium text-[#1C1B1A] dark:text-[#E5E2DC]">
                      Upload garment photo
                    </span>
                    <span className="text-[11px]">JPEG, PNG, or WebP · Max 4 MB</span>
                  </button>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => handleFileChange(e.target.files?.[0])}
              />

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCD7CE] px-3 py-1.5 text-xs font-medium text-[#1C1B1A] hover:bg-[#F1EFEA] dark:border-[#2E2E35] dark:text-[#F4F3F0] dark:hover:bg-[#27272D]"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{imageUrl ? 'Replace Photo' : 'Choose File'}</span>
                </button>

                {imageUrl && imageUrl.startsWith('data:image/') && (
                  <button
                    type="button"
                    disabled={isAnalyzing}
                    onClick={handleAnalyzeExistingImage}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCD7CE] px-3 py-1.5 text-xs font-medium text-[#6D28D9] hover:bg-[#6D28D9]/5 disabled:opacity-50 dark:border-[#2E2E35] dark:text-[#A78BFA]"
                  >
                    {isAnalyzing ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>Detect Details</span>
                  </button>
                )}

                {imageUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setImageUrl(undefined);
                      setAiSuggestedNotice(null);
                    }}
                    className="text-xs text-[#625E58] underline-offset-2 hover:underline dark:text-[#A39F98]"
                  >
                    Remove
                  </button>
                )}
              </div>

              <p className="text-[11px] leading-snug text-[#736E67] dark:text-[#8E8A84]">
                Photos stay in your browser storage. Photo detection sends the image once to suggest category and color.
              </p>
            </div>

            <div className="sm:col-span-7 space-y-4">
              {isAnalyzing && (
                <div className="flex items-center gap-2 rounded-lg border border-[#6D28D9]/25 bg-[#6D28D9]/5 px-3 py-2 text-xs text-[#5B21B6] dark:border-[#A78BFA]/30 dark:bg-[#A78BFA]/10 dark:text-[#C4B5FD]">
                  <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                  <span>Reading visible garment details from your photo...</span>
                </div>
              )}

              {aiSuggestedNotice && !isAnalyzing && (
                <div className="rounded-lg border border-[#DCD7CE] bg-[#F3F1ED] px-3 py-2 text-xs text-[#4A4844] dark:border-[#2E2E35] dark:bg-[#222226] dark:text-[#D1CEC8]">
                  {aiSuggestedNotice}
                </div>
              )}

              <div>
                <label
                  htmlFor="item-name"
                  className="block text-xs font-medium text-[#4A4844] dark:text-[#D1CEC8]"
                >
                  Item Name <span className="text-[#6D28D9] dark:text-[#A78BFA]">*</span>
                </label>
                <input
                  id="item-name"
                  type="text"
                  required
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Linen Button-Down Shirt"
                  className="mt-1.5 w-full rounded-lg border border-[#DCD7CE] bg-white px-3.5 py-2.5 text-sm text-[#1C1B1A] placeholder:text-[#9A958E] focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20 dark:border-[#2E2E35] dark:bg-[#111113] dark:text-[#F4F3F0] dark:placeholder:text-[#66635E] dark:focus:border-[#A78BFA]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="item-category"
                    className="block text-xs font-medium text-[#4A4844] dark:text-[#D1CEC8]"
                  >
                    Category <span className="text-[#6D28D9] dark:text-[#A78BFA]">*</span>
                  </label>
                  <select
                    id="item-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as WardrobeCategory)}
                    className="mt-1.5 w-full rounded-lg border border-[#DCD7CE] bg-white px-3 py-2.5 text-sm text-[#1C1B1A] focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20 dark:border-[#2E2E35] dark:bg-[#111113] dark:text-[#F4F3F0] dark:focus:border-[#A78BFA]"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="item-season"
                    className="block text-xs font-medium text-[#4A4844] dark:text-[#D1CEC8]"
                  >
                    Season
                  </label>
                  <select
                    id="item-season"
                    value={season}
                    onChange={(e) => setSeason(e.target.value as SeasonOption)}
                    className="mt-1.5 w-full rounded-lg border border-[#DCD7CE] bg-white px-3 py-2.5 text-sm text-[#1C1B1A] focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20 dark:border-[#2E2E35] dark:bg-[#111113] dark:text-[#F4F3F0] dark:focus:border-[#A78BFA]"
                  >
                    {SEASONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="item-color"
                  className="block text-xs font-medium text-[#4A4844] dark:text-[#D1CEC8]"
                >
                  Color
                </label>
                <input
                  id="item-color"
                  type="text"
                  maxLength={32}
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  placeholder="e.g., Black, Cream, Olive"
                  className="mt-1.5 w-full rounded-lg border border-[#DCD7CE] bg-white px-3.5 py-2 text-sm text-[#1C1B1A] placeholder:text-[#9A958E] focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20 dark:border-[#2E2E35] dark:bg-[#111113] dark:text-[#F4F3F0] dark:placeholder:text-[#66635E]"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {COLOR_SUGGESTIONS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                        color.toLowerCase() === c.toLowerCase()
                          ? 'border-[#6D28D9] bg-[#6D28D9]/10 text-[#6D28D9] dark:border-[#A78BFA] dark:bg-[#A78BFA]/15 dark:text-[#C4B5FD]'
                          : 'border-[#E7E4DE] bg-white text-[#57534E] hover:bg-[#F3F1ED] dark:border-[#2E2E35] dark:bg-[#1E1E22] dark:text-[#B4AFA7]'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="item-notes"
              className="block text-xs font-medium text-[#4A4844] dark:text-[#D1CEC8]"
            >
              Optional Fit or Fabric Notes
            </label>
            <textarea
              id="item-notes"
              rows={2}
              maxLength={180}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Boxy cut, heavyweight cotton, pairs well with relaxed trousers"
              className="mt-1.5 w-full rounded-lg border border-[#DCD7CE] bg-white px-3.5 py-2 text-sm text-[#1C1B1A] placeholder:text-[#9A958E] focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20 dark:border-[#2E2E35] dark:bg-[#111113] dark:text-[#F4F3F0]"
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
            >
              {errorMsg}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E7E4DE] pt-4 dark:border-[#2A2A30]">
            <div>
              {editingItem && onDelete && (
                confirmDelete ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onDelete(editingItem.id);
                        onClose();
                      }}
                      className="rounded-lg bg-red-600 px-3 py-2 text-xs font-medium text-white hover:bg-red-700"
                    >
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="text-xs text-[#625E58] hover:text-[#1C1B1A] dark:text-[#A39F98]"
                    >
                      Keep
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete Item</span>
                  </button>
                )
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#DCD7CE] px-4 py-2 text-sm font-medium text-[#4A4844] hover:bg-[#F1EFEA] dark:border-[#2E2E35] dark:text-[#D1CEC8] dark:hover:bg-[#27272D]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#6D28D9] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#5B21B6] dark:bg-[#7C3AED] dark:hover:bg-[#6D28D9]"
              >
                {editingItem ? 'Save Changes' : 'Save to Wardrobe'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
