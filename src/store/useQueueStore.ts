import TrackPlayer, { Track } from 'react-native-track-player';
import { create } from 'zustand';
import AudioService from '../services/AudioService';
import { Song } from '../types';
import { KEYS, storage } from './storage';
import { useLibraryStore } from './useLibraryStore';

interface QueueState {
  queue: Song[];
  activeQueueId: string | null;
  addToQueue: (song: Song) => void;
  removeFromQueue: (songId: string) => void;
  setQueue: (songs: Song[]) => void;
  clearQueue: () => void;
  playSong: (song: Song) => void; 
  playPlaylist: (songs: Song[], startIndex?: number) => void;
  restoreQueue: () => Promise<void>;
}

export const useQueueStore = create<QueueState>((set, get) => ({
  queue: [],
  activeQueueId: null,

  addToQueue: async (song) => {
    const { queue } = get();
    // Avoid duplicates if needed, or allow them. 
    // For simplicity, we append.
    const newQueue = [...queue, song];
    set({ queue: newQueue });
    
    // Add to TrackPlayer
    const track = mapSongToTrack(song);
    await AudioService.addTrack(track);

    saveQueue(newQueue);
  },

  removeFromQueue: async (songId) => {
    // This is complex with TrackPlayer as TP uses index. 
    // We will simplify by just updating state for now, 
    // but a real impl needs to find index in TP queue.
    const { queue } = get();
    const newQueue = queue.filter(s => s.id !== songId);
    set({ queue: newQueue });
    saveQueue(newQueue);
    // TODO: Sync with TrackPlayer remove
  },

  setQueue: async (songs) => {
    set({ queue: songs });
    const tracks = songs.map(mapSongToTrack);
    await AudioService.setQueue(tracks);
    saveQueue(songs);
  },

  clearQueue: async () => {
    set({ queue: [], activeQueueId: null });
    await TrackPlayer.reset();
    saveQueue([]);
  },

  playSong: async (song) => {
    // Play a single song implies clearing queue and playing this one, 
    // OR adding to top. Let's assume it replaces queue for now or plays from a context.
    // Common pattern: If playing from a list, set that list.
    // If just "Play", we might just add to queue and play.
    
    // Implementation: Set as single item queue
    const { setQueue } = get();
    await setQueue([song]);
    await AudioService.play();
    set({ activeQueueId: song.id });
  },

  playPlaylist: async (songs, startIndex = 0) => {
     const { setQueue } = get();
     await setQueue(songs);
     if (startIndex > 0) {
         await TrackPlayer.skip(startIndex);
     }
     await AudioService.play();
     set({ activeQueueId: songs[startIndex].id });
  },

  restoreQueue: async () => {
     const savedQueue = storage.getString(KEYS.LAST_PLAYED_QUEUE);
     if (savedQueue) {
         try {
             const songs = JSON.parse(savedQueue) as Song[];
             // Don't auto play, just load
             set({ queue: songs });
             const tracks = songs.map(mapSongToTrack);
             await AudioService.setQueue(tracks);
             
             // Restore last index
             const lastIndex = storage.getNumber(KEYS.LAST_PLAYED_INDEX);
             if (lastIndex !== undefined && lastIndex >= 0 && lastIndex < tracks.length) {
                 await TrackPlayer.skip(lastIndex);
             }
         } catch (e) {
             console.error("Failed to restore queue", e);
         }
     }
  }
}));

// Helper to save queue
const saveQueue = (queue: Song[]) => {
    storage.set(KEYS.LAST_PLAYED_QUEUE, JSON.stringify(queue));
}

// Helper: map Song to TrackPlayer Track
export const mapSongToTrack = (song: Song): Track => {
    // Check for offline download first
    const downloadedSongs = useLibraryStore.getState().downloadedSongs;
    const localUri = downloadedSongs[song.id];

    // Find highest quality image
    const artwork = song.image?.[song.image.length - 1]?.url || '';
    
    // Determine URL: Local > 320kbps > Best Available > Fallback
    let url = localUri;
    
    if (!url) {
        url = song.downloadUrl?.find(d => d.quality === '320kbps' || d.quality === '320 kbps')?.url 
             || song.downloadUrl?.[song.downloadUrl.length - 1]?.url 
             || song.url;
    }

    return {
        id: song.id,
        url: url!,
        title: song.name,
        artist: typeof song.primaryArtists === 'string' ? song.primaryArtists : song.primaryArtists?.[0]?.name || 'Unknown',
        artwork: artwork,
        duration: parseInt(song.duration || '0', 10),
    };
};
