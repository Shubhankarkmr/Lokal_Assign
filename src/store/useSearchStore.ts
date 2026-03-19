import { create } from 'zustand';
import { KEYS, storage } from './storage';

interface SearchState {
  history: string[];
  addToHistory: (query: string) => void;
  removeFromHistory: (query: string) => void;
  clearHistory: () => void;
}

export const useSearchStore = create<SearchState>((set, get) => {
  const savedHistory = storage.getString(KEYS.SEARCH_HISTORY);
  const initialHistory = savedHistory ? JSON.parse(savedHistory) : [];

  return {
    history: initialHistory,

    addToHistory: (query: string) => {
      if (!query || query.trim().length < 2) return;
      
      const { history } = get();
      const cleanQuery = query.trim();
      
      // Remove if exists (to move to top), and keep max 10
      const newHistory = [
        cleanQuery,
        ...history.filter(q => q.toLowerCase() !== cleanQuery.toLowerCase())
      ].slice(0, 10);

      set({ history: newHistory });
      storage.set(KEYS.SEARCH_HISTORY, JSON.stringify(newHistory));
    },

    removeFromHistory: (query: string) => {
      const { history } = get();
      const newHistory = history.filter(q => q !== query);
      set({ history: newHistory });
      storage.set(KEYS.SEARCH_HISTORY, JSON.stringify(newHistory));
    },

    clearHistory: () => {
      set({ history: [] });
      storage.delete(KEYS.SEARCH_HISTORY);
    }
  };
});
