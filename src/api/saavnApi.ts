import axios from 'axios';
import { Song } from '../types';

const BASE_URL = 'https://saavn.sumit.co';

const api = axios.create({
  baseURL: BASE_URL,
});

const decodeHtmlEntities = (str: string) => {
  if (!str) return '';
  return str.replace(/&quot;/g, '"')
            .replace(/&apos;/g, "'")
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>');
};

export const searchSongs = async (query: string, limit: number = 20): Promise<Song[]> => {
  try {
    const response = await api.get(`/api/search/songs`, {
      params: { query, limit },
    });
    
    // Normalize the data to match our Song interface
    const results = response.data.data?.results || [];
    
    return results.map((item: any) => ({
      ...item,
      id: item.id,
      name: decodeHtmlEntities(item.name || item.title), // Fallback if name is missing
      primaryArtists: item.artists?.primary || item.primaryArtists,
      featuredArtists: item.artists?.featured || item.featuredArtists,
      image: item.image || [],
      url: item.url,
      downloadUrl: item.downloadUrl || [],
    }));
  } catch (error) {
    console.error('Error searching songs:', error);
    return [];
  }
};

export const getSongDetails = async (id: string): Promise<Song | null> => {
    try {
        const response = await api.get(`/api/songs/${id}`);
        // The API wrap might differ for single details, generic getter
        return response.data.data;
    } catch (error) {
        console.error('Error getting song details:', error);
        return null;
    }
}

export const getAlbumDetails = async (id: string): Promise<Song[]> => {
  try {
    const response = await api.get(`/api/albums`, {
        params: { id }
    });
    
    // Normalize data
    const songs = response.data.data?.songs || [];
    
    return songs.map((item: any) => ({
      ...item,
      id: item.id,
      name: decodeHtmlEntities(item.name || item.title),
      primaryArtists: item.artists?.primary || item.primaryArtists,
      featuredArtists: item.artists?.featured || item.featuredArtists,
      image: item.image || [],
      url: item.url,
      downloadUrl: item.downloadUrl || [],
    }));
  } catch (error) {
    console.error('Error getting album details:', error);
    return [];
  }
};

// Since there is no home endpoint, we simulate suggested lists
export const getHomeData = async () => {
    // Parallel requests for different sections
    const [trending, newReleases, artists, moreSongs] = await Promise.all([
        searchSongs('trending', 50),
        searchSongs('new releases', 50),
        searchSongs('arijit singh', 50), // Example for artist section,
        searchSongs('bollywood', 100) // Extra songs for Song tab
    ]);

    return {
        trending,
        newReleases,
        artists,
        moreSongs
    };
}
