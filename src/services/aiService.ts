import {
  GenerateOutfitsRequest,
  ImageAnalysisResult,
  OutfitSuggestion,
} from '../types';

export interface GenerateOutfitsResponse {
  outfits: OutfitSuggestion[];
  wardrobeGapNote?: string;
}

export async function generateOutfitSuggestions(
  payload: GenerateOutfitsRequest
): Promise<GenerateOutfitsResponse> {
  const response = await fetch('/api/outfits/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || 'Failed to generate outfit suggestions.');
  }

  if (!Array.isArray(data?.outfits)) {
    throw new Error('Unexpected response format from styling service.');
  }

  // Client-side defense-in-depth: validate that all returned item IDs exist in the passed wardrobe
  const validIds = new Set(payload.wardrobeItems.map((i) => i.id));
  const validatedOutfits: OutfitSuggestion[] = data.outfits
    .map((outfit: OutfitSuggestion) => ({
      ...outfit,
      itemIds: Array.isArray(outfit.itemIds)
        ? outfit.itemIds.filter((id) => validIds.has(id))
        : [],
    }))
    .filter((outfit: OutfitSuggestion) => outfit.itemIds.length > 0);

  if (validatedOutfits.length === 0) {
    throw new Error('No valid wardrobe combinations were returned. Please try again.');
  }

  return {
    outfits: validatedOutfits,
    wardrobeGapNote: data.wardrobeGapNote,
  };
}

export async function analyzeGarmentImage(
  imageBase64: string,
  mimeType: string
): Promise<ImageAnalysisResult> {
  const response = await fetch('/api/wardrobe/analyze-image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imageBase64, mimeType }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data?.suggestion) {
    throw new Error(data?.error || 'Could not analyze garment image.');
  }

  return data.suggestion as ImageAnalysisResult;
}
