import { create } from 'zustand';
import { storage } from './storage';
import { useSearchStore } from './useSearchStore';

interface SettingsState {
  theme: 'light' | 'dark';
  language: string;
  setTheme: (theme: 'light' | 'dark') => void;
  setLanguage: (lang: string) => void;
  clearCache: () => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  theme: (storage.getString('theme') as 'light' | 'dark') || 'light',
  language: storage.getString('language') || 'English',

  setTheme: (theme) => {
    set({ theme });
    storage.set('theme', theme);
  },

  setLanguage: (language) => {
    set({ language });
    storage.set('language', language);
  },

  clearCache: () => {
    // Clear search history via store action to ensure state update
    useSearchStore.getState().clearHistory();
    console.log('Cache cleared');
  }
}));
