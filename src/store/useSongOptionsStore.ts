import { create } from 'zustand';
import { Song } from '../types';

interface SongOptionsState {
  isVisible: boolean;
  song: Song | null;
  openOptions: (song: Song) => void;
  closeOptions: () => void;
}

export const useSongOptionsStore = create<SongOptionsState>((set) => ({
  isVisible: false,
  song: null,
  openOptions: (song) => set({ isVisible: true, song }),
  closeOptions: () => set({ isVisible: false, song: null }),
}));
