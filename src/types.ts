export type WardrobeCategory =
  | 'Tops'
  | 'Bottoms'
  | 'Outerwear'
  | 'Footwear'
  | 'Dresses & Sets'
  | 'Accessories';

export type SeasonOption =
  | 'All-Season'
  | 'Spring / Fall'
  | 'Summer'
  | 'Winter';

export type ThemeMode = 'light' | 'dark';

export interface WardrobeItem {
  id: string;
  name: string;
  category: WardrobeCategory;
  color: string;
  season: SeasonOption;
  imageUrl?: string;
  notes?: string;
  createdAt: string;
}

export interface OutfitSuggestion {
  id: string;
  title: string;
  itemIds: string[];
  reason: string;
  assumptions?: string[];
  stylingTips: string[];
}

export interface SavedOutfit {
  id: string;
  title: string;
  itemIds: string[];
  occasion: string;
  stylePreference: string;
  season: string;
  reason: string;
  assumptions?: string[];
  stylingTips: string[];
  createdAt: string;
}

export interface UserPreferences {
  displayName: string;
  preferredStyles: string[];
  excludedColors: string[];
  defaultSeason: string;
  theme: ThemeMode;
}

export interface ImageAnalysisResult {
  name: string;
  category: WardrobeCategory;
  color: string;
  season: SeasonOption;
  notes?: string;
}

export interface GenerateOutfitsRequest {
  wardrobeItems: WardrobeItem[];
  occasion: string;
  stylePreference: string;
  season: string;
  anchorItemId?: string;
  constraints?: string;
  excludedColors?: string[];
  previousTitles?: string[];
}
