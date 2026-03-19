import * as FileSystem from 'expo-file-system/legacy';
import { create } from 'zustand';
import { Playlist, Song } from '../types';
import { KEYS, storage } from './storage';

const DOWNLOAD_DIR = FileSystem.documentDirectory + 'music/';

const ensureDir = async () => {
  const dirInfo = await FileSystem.getInfoAsync(DOWNLOAD_DIR);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(DOWNLOAD_DIR, { intermediates: true });
  }
  return DOWNLOAD_DIR;
};

interface LibraryState {
  favorites: Song[];
  playlists: Playlist[];
  downloadedSongs: Record<string, string>; // songId -> localUri
  
  toggleFavorite: (song: Song) => void;
  isFavorite: (songId: string) => boolean;
  
  createPlaylist: (name: string) => void;
  deletePlaylist: (playlistId: string) => void;
  addToPlaylist: (playlistId: string, song: Song) => void;
  removeFromPlaylist: (playlistId: string, songId: string) => void;
  
  downloadSong: (song: Song) => Promise<void>;
  removeDownload: (songId: string) => Promise<void>;
  isDownloaded: (songId: string) => boolean;
}

export const useLibraryStore = create<LibraryState>((set, get) => {
  // Load initial state
  const savedFavorites = storage.getString(KEYS.FAVORITES);
  const initialFavorites = savedFavorites ? JSON.parse(savedFavorites) : [];
  
  const savedPlaylists = storage.getString('playlists'); 
  const initialPlaylists = savedPlaylists ? JSON.parse(savedPlaylists) : [];

  const savedDownloads = storage.getString('downloaded_songs');
  const initialDownloads = savedDownloads ? JSON.parse(savedDownloads) : {};

  // Ensure directory exists
  const ensureDir = async () => {
      const dir = FileSystem.documentDirectory + 'music/';
      const dirInfo = await FileSystem.getInfoAsync(dir);
      if (!dirInfo.exists) {
          await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
      }
      return dir;
  };

  return {
    favorites: initialFavorites,
    playlists: initialPlaylists,
    downloadedSongs: initialDownloads,

    toggleFavorite: (song) => {
      const { favorites } = get();
      const exists = favorites.find(s => s.id === song.id);
      let newFavorites;
      if (exists) {
        newFavorites = favorites.filter(s => s.id !== song.id);
      } else {
        newFavorites = [song, ...favorites];
      }
      
      set({ favorites: newFavorites });
      storage.set(KEYS.FAVORITES, JSON.stringify(newFavorites));
    },

    isFavorite: (songId) => {
      const { favorites } = get();
      return !!favorites.find(s => s.id === songId);
    },

    createPlaylist: (name) => {
      const { playlists } = get();
      const newPlaylist: Playlist = {
        id: Date.now().toString(),
        name,
        songs: [],
        createdAt: Date.now(),
      };
      const newPlaylists = [...playlists, newPlaylist];
      set({ playlists: newPlaylists });
      storage.set('playlists', JSON.stringify(newPlaylists));
    },

    deletePlaylist: (playlistId) => {
      const { playlists } = get();
      const newPlaylists = playlists.filter(p => p.id !== playlistId);
      set({ playlists: newPlaylists });
      storage.set('playlists', JSON.stringify(newPlaylists));
    },

    addToPlaylist: (playlistId, song) => {
      const { playlists } = get();
      const newPlaylists = playlists.map(p => {
        if (p.id === playlistId) {
          // Avoid duplicates in playlist? Optional. Allowing validation
          if (p.songs.find(s => s.id === song.id)) return p;
          return { ...p, songs: [...p.songs, song] };
        }
        return p;
      });
      set({ playlists: newPlaylists });
      storage.set('playlists', JSON.stringify(newPlaylists));
    },

    removeFromPlaylist: (playlistId, songId) => {
      const { playlists } = get();
      const newPlaylists = playlists.map(p => {
        if (p.id === playlistId) {
          return { ...p, songs: p.songs.filter(s => s.id !== songId) };
        }
        return p;
      });
      set({ playlists: newPlaylists });
      storage.set('playlists', JSON.stringify(newPlaylists));
    },

    downloadSong: async (song) => {
        const { downloadedSongs } = get();
        if (downloadedSongs[song.id]) return; // Already downloaded

        try {
            const dir = await ensureDir();
            // Get URL similar to mapSongToTrack logic
            const url = song.downloadUrl?.find(d => d.quality === '320kbps' || d.quality === '320 kbps')?.url 
                     || song.downloadUrl?.[song.downloadUrl.length - 1]?.url 
                     || song.url;
            
            if (!url) throw new Error("No URL found");

            const filename = `${song.id}.m4a`; // or mp3, m4a is common for streaming
            const fileUri = dir + filename;

            const downloadRes = await FileSystem.downloadAsync(url, fileUri);
            
            if (downloadRes.status === 200) {
                const newDownloads = { ...downloadedSongs, [song.id]: fileUri };
                set({ downloadedSongs: newDownloads });
                storage.set('downloaded_songs', JSON.stringify(newDownloads));
            }
        } catch (e) {
            console.error("Download failed", e);
            throw e;
        }
    },

    removeDownload: async (songId) => {
        const { downloadedSongs } = get();
        const uri = downloadedSongs[songId];
        if (!uri) return;

        try {
            await FileSystem.deleteAsync(uri, { idempotent: true });
            const newDownloads = { ...downloadedSongs };
            delete newDownloads[songId];
            set({ downloadedSongs: newDownloads });
            storage.set('downloaded_songs', JSON.stringify(newDownloads));
        } catch (e) {
            console.error("Delete failed", e);
        }
    },

    isDownloaded: (songId) => {
        return !!get().downloadedSongs[songId];
    }
  };
});
