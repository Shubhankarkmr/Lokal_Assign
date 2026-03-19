export interface Image {
  quality: string;
  url: string;
}

export interface DownloadUrl {
  quality: string;
  url: string;
}

export interface Artist {
  id: string;
  name: string;
  image: Image[];
}

export interface Song {
  id: string;
  name: string;
  type: string;
  album: {
    id: string;
    name: string;
    url: string;
  };
  year: string;
  releaseDate: string;
  duration: string;
  label: string;
  primaryArtists: string | Artist[]; // Type might vary based on API, keeping loose for now or refining
  featuredArtists: string | Artist[];
  explicitContent: string;
  playCount: string;
  language: string;
  hasLyrics: string;
  url: string;
  copyright: string;
  image: Image[];
  downloadUrl: DownloadUrl[];
}

export interface SearchResponse {
  status: string;
  message: string;
  data: {
    total: number;
    start: number;
    results: Song[];
  } | null;
}

export interface Playlist {
  id: string;
  name: string;
  songs: Song[];
  createdAt: number;
}
