import {
  DEFAULT_USER_PREFERENCES,
  INITIAL_SAVED_OUTFITS,
  SAMPLE_WARDROBE_ITEMS,
} from '../data/sampleData';
import { SavedOutfit, UserPreferences, WardrobeItem } from '../types';

const STORAGE_KEYS = {
  wardrobe: 'stylesync_wardrobe_v1',
  savedOutfits: 'stylesync_saved_outfits_v1',
  preferences: 'stylesync_preferences_v1',
  initialized: 'stylesync_initialized_v1',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn('Could not persist to localStorage:', err);
  }
}

export function initializeStoreIfNeeded(): void {
  try {
    const alreadyInit = localStorage.getItem(STORAGE_KEYS.initialized);
    if (!alreadyInit) {
      safeWrite(STORAGE_KEYS.wardrobe, SAMPLE_WARDROBE_ITEMS);
      safeWrite(STORAGE_KEYS.savedOutfits, INITIAL_SAVED_OUTFITS);
      safeWrite(STORAGE_KEYS.preferences, DEFAULT_USER_PREFERENCES);
      localStorage.setItem(STORAGE_KEYS.initialized, 'true');
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function loadWardrobe(): WardrobeItem[] {
  initializeStoreIfNeeded();
  return safeRead<WardrobeItem[]>(STORAGE_KEYS.wardrobe, SAMPLE_WARDROBE_ITEMS);
}

export function saveWardrobe(items: WardrobeItem[]): void {
  safeWrite(STORAGE_KEYS.wardrobe, items);
}

export function loadSavedOutfits(): SavedOutfit[] {
  initializeStoreIfNeeded();
  return safeRead<SavedOutfit[]>(STORAGE_KEYS.savedOutfits, INITIAL_SAVED_OUTFITS);
}

export function saveSavedOutfits(outfits: SavedOutfit[]): void {
  safeWrite(STORAGE_KEYS.savedOutfits, outfits);
}

export function loadPreferences(): UserPreferences {
  initializeStoreIfNeeded();
  return safeRead<UserPreferences>(STORAGE_KEYS.preferences, DEFAULT_USER_PREFERENCES);
}

export function savePreferences(prefs: UserPreferences): void {
  safeWrite(STORAGE_KEYS.preferences, prefs);
}

export function resetToSampleData(): {
  wardrobe: WardrobeItem[];
  savedOutfits: SavedOutfit[];
} {
  safeWrite(STORAGE_KEYS.wardrobe, SAMPLE_WARDROBE_ITEMS);
  safeWrite(STORAGE_KEYS.savedOutfits, INITIAL_SAVED_OUTFITS);
  localStorage.setItem(STORAGE_KEYS.initialized, 'true');
  return {
    wardrobe: SAMPLE_WARDROBE_ITEMS,
    savedOutfits: INITIAL_SAVED_OUTFITS,
  };
}

export function clearAllUserData(): void {
  safeWrite(STORAGE_KEYS.wardrobe, []);
  safeWrite(STORAGE_KEYS.savedOutfits, []);
  localStorage.setItem(STORAGE_KEYS.initialized, 'true');
}
