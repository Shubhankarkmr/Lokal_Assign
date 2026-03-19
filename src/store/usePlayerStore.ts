import { RepeatMode, State } from 'react-native-track-player';
import { create } from 'zustand';
import AudioService from '../services/AudioService';
import { Song } from '../types';

interface PlayerState {
  isPlaying: boolean;
  isBuffering: boolean;
  currentTrack: Song | null;
  position: number;
  duration: number;
  repeatMode: RepeatMode;
  isShuffleMode: boolean;
  
  setIsPlaying: (playing: boolean) => void;
  setPlayerState: (state: State) => void;
  setCurrentTrack: (track: Song | null) => void;
  updateProgress: (position: number, duration: number) => void;
  setRepeatMode: (mode: RepeatMode) => void;
  toggleShuffleMode: () => void;
  setShuffleMode: (enabled: boolean) => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  isPlaying: false,
  isBuffering: false,
  currentTrack: null,
  position: 0,
  duration: 0,
  repeatMode: RepeatMode.Off,
  isShuffleMode: false,

  setIsPlaying: (isPlaying) => set({ isPlaying }),
  
  setPlayerState: (state) => {
      const isPlaying = state === State.Playing;
      const isBuffering = state === State.Buffering || state === State.Loading;
      set({ isPlaying, isBuffering });
  },

  setCurrentTrack: (track) => set({ currentTrack: track }),
  
  updateProgress: (position, duration) => set({ position, duration }),

  setRepeatMode: (mode) => {
      set({ repeatMode: mode });
      AudioService.setRepeatMode(mode);
  },

  toggleShuffleMode: () => {
      set((state) => ({ isShuffleMode: !state.isShuffleMode }));
      // Shuffle logic implementation would go here (e.g. reshuffling queue)
      // For now, we will just toggle state, and in Future implementation we can shuffle the actual queue
  },

  setShuffleMode: (enabled) => set({ isShuffleMode: enabled }),
}));
