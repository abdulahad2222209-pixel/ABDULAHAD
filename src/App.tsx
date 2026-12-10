import { useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { ItemFormModal } from './components/ItemFormModal';
import { AppPage, Navbar } from './components/Navbar';
import { SavedOutfitsPage } from './components/SavedOutfitsPage';
import { SettingsPage } from './components/SettingsPage';
import { StyleAssistantPage } from './components/StyleAssistantPage';
import { WardrobePage } from './components/WardrobePage';
import {
  clearAllUserData,
  loadPreferences,
  loadSavedOutfits,
  loadWardrobe,
  resetToSampleData,
  savePreferences,
  saveSavedOutfits,
  saveWardrobe,
} from './services/wardrobeStorage';
import {
  OutfitSuggestion,
  SavedOutfit,
  UserPreferences,
  WardrobeItem,
} from './types';

export default function App() {
  const [currentPage, setCurrentPage] = useState<AppPage>('home');
  const [wardrobe, setWardrobe] = useState<WardrobeItem[]>(() => loadWardrobe());
  const [savedOutfits, setSavedOutfits] = useState<SavedOutfit[]>(() => loadSavedOutfits());
  const [preferences, setPreferences] = useState<UserPreferences>(() => loadPreferences());

  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<WardrobeItem | null>(null);
  const [assistantPreset, setAssistantPreset] = useState<{
    occasion?: string;
    stylePreference?: string;
    season?: string;
    anchorItemId?: string;
  } | null>(null);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    savePreferences(preferences);
  }, [preferences]);

  const handleNavigate = (page: AppPage) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAdd = () => {
    setEditingItem(null);
    setItemModalOpen(true);
  };

  const handleOpenEdit = (item: WardrobeItem) => {
    setEditingItem(item);
    setItemModalOpen(true);
  };

  const handleSaveWardrobeItem = (
    itemData: Omit<WardrobeItem, 'id' | 'createdAt'>,
    existingId?: string
  ) => {
    if (existingId) {
      const updated = wardrobe.map((item) =>
        item.id === existingId ? { ...item, ...itemData } : item
      );
      setWardrobe(updated);
      saveWardrobe(updated);
    } else {
      const newItem: WardrobeItem = {
        ...itemData,
        id: `item_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
      };
      const updated = [newItem, ...wardrobe];
      setWardrobe(updated);
      saveWardrobe(updated);
      if (currentPage === 'home') {
        setCurrentPage('wardrobe');
      }
    }
  };

  const handleDeleteWardrobeItem = (id: string) => {
    const updated = wardrobe.filter((item) => item.id !== id);
    setWardrobe(updated);
    saveWardrobe(updated);
  };

  const handleSaveOutfit = (
    suggestion: OutfitSuggestion,
    context: { occasion: string; stylePreference: string; season: string }
  ) => {
    const alreadyExists = savedOutfits.some(
      (s) =>
        s.title === suggestion.title &&
        s.itemIds.join(',') === suggestion.itemIds.join(',')
    );
    if (alreadyExists) return;

    const newSaved: SavedOutfit = {
      id: `saved_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: suggestion.title,
      itemIds: suggestion.itemIds,
      occasion: context.occasion,
      stylePreference: context.stylePreference,
      season: context.season,
      reason: suggestion.reason,
      assumptions: suggestion.assumptions,
      stylingTips: suggestion.stylingTips,
      createdAt: new Date().toISOString(),
    };
    const updated = [newSaved, ...savedOutfits];
    setSavedOutfits(updated);
    saveSavedOutfits(updated);
  };

  const handleRemoveSavedOutfit = (id: string) => {
    const updated = savedOutfits.filter((o) => o.id !== id);
    setSavedOutfits(updated);
    saveSavedOutfits(updated);
  };

  const handleStyleWithItem = (itemId: string) => {
    setAssistantPreset({
      anchorItemId: itemId,
      stylePreference: preferences.preferredStyles[0] || 'Minimal',
      season: preferences.defaultSeason || 'Mild Weather',
    });
    handleNavigate('assistant');
  };

  const handleOpenAssistantWithPreset = (
    occasion: string,
    stylePreference: string,
    season: string
  ) => {
    setAssistantPreset({ occasion, stylePreference, season, anchorItemId: '' });
    handleNavigate('assistant');
  };

  const handleTryVariation = (outfit: SavedOutfit) => {
    setAssistantPreset({
      occasion: outfit.occasion,
      stylePreference: outfit.stylePreference,
      season: outfit.season,
      anchorItemId: outfit.itemIds[0] || '',
    });
    handleNavigate('assistant');
  };

  const handleResetSampleData = () => {
    const { wardrobe: sampleW, savedOutfits: sampleS } = resetToSampleData();
    setWardrobe(sampleW);
    setSavedOutfits(sampleS);
  };

  const handleClearAllData = () => {
    clearAllUserData();
    setWardrobe([]);
    setSavedOutfits([]);
  };

  const handleToggleTheme = () => {
    setPreferences((prev) => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light',
    }));
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F7] text-[#1C1B1A] dark:bg-[#111113] dark:text-[#F4F3F0]">
      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onOpenAddItem={handleOpenAdd}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            wardrobe={wardrobe}
            savedOutfits={savedOutfits}
            onNavigate={handleNavigate}
            onSaveSampleLook={(look) =>
              handleSaveOutfit(look.outfit, {
                occasion: look.occasion,
                stylePreference: look.stylePreference,
                season: look.season,
              })
            }
            onOpenAssistantWithPreset={handleOpenAssistantWithPreset}
            onLoadSampleData={handleResetSampleData}
          />
        )}

        {currentPage === 'wardrobe' && (
          <WardrobePage
            items={wardrobe}
            onOpenAdd={handleOpenAdd}
            onOpenEdit={handleOpenEdit}
            onDeleteItem={handleDeleteWardrobeItem}
            onStyleWithItem={handleStyleWithItem}
            onLoadSampleData={handleResetSampleData}
          />
        )}

        {currentPage === 'assistant' && (
          <StyleAssistantPage
            wardrobe={wardrobe}
            savedOutfits={savedOutfits}
            preferences={preferences}
            initialPreset={assistantPreset}
            onSaveOutfit={handleSaveOutfit}
            onOpenAddItem={handleOpenAdd}
            onLoadSampleData={handleResetSampleData}
          />
        )}

        {currentPage === 'saved' && (
          <SavedOutfitsPage
            savedOutfits={savedOutfits}
            wardrobe={wardrobe}
            onRemoveOutfit={handleRemoveSavedOutfit}
            onGoToAssistant={() => handleNavigate('assistant')}
            onTryVariation={handleTryVariation}
          />
        )}

        {currentPage === 'settings' && (
          <SettingsPage
            preferences={preferences}
            wardrobe={wardrobe}
            savedCount={savedOutfits.length}
            onUpdatePreferences={setPreferences}
            onResetSampleData={handleResetSampleData}
            onClearAllData={handleClearAllData}
          />
        )}
      </main>

      <Footer
        theme={preferences.theme}
        onToggleTheme={handleToggleTheme}
        onNavigate={handleNavigate}
      />

      <ItemFormModal
        isOpen={itemModalOpen}
        editingItem={editingItem}
        onClose={() => setItemModalOpen(false)}
        onSave={handleSaveWardrobeItem}
        onDelete={handleDeleteWardrobeItem}
      />
    </div>
  );
}
