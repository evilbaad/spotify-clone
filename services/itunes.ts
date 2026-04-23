import { Platform } from 'react-native';
import type { Song } from '@/data';
import { getKnownArtistImage } from '@/data';
import { getMockArtistByName } from '@/data/mockData';

const BASE = 'https://itunes.apple.com';
const WEB_PROXY = 'https://api.codetabs.com/v1/proxy/?quest=';

function proxied(url: string): string {
  return Platform.OS === 'web' ? `${WEB_PROXY}${encodeURIComponent(url)}` : url;
}

interface ITunesTrack {
  wrapperType: string;
  kind?: string;
  trackId: number;
  trackName: string;
  artistId: number;
  artistName: string;
  collectionId: number;
  collectionName: string;
  trackTimeMillis: number;
  artworkUrl100: string;
  previewUrl?: string;
  releaseDate: string;
  primaryGenreName: string;
}

interface ITunesCollection {
  wrapperType: string;
  collectionType?: string;
  collectionId: number;
  collectionName: string;
  artistId: number;
  artistName: string;
  artworkUrl100: string;
  releaseDate: string;
  trackCount: number;
  primaryGenreName: string;
}

interface ITunesArtist {
  wrapperType: string;
  artistType?: string;
  artistId: number;
  artistName: string;
  artistLinkUrl?: string;
  primaryGenreName?: string;
}

export interface ApiAlbum {
  id: string;
  title: string;
  artist: string;
  artistId: string;
  image: string;
  year: number;
  trackCount: number;
  genre?: string;
}

export interface ApiArtist {
  id: string;
  name: string;
  /** Resolved image URL. May be empty if the fallback chain yielded nothing. */
  image: string;
  genre?: string;
}

const HI_RES = (url: string) =>
  url ? url.replace('100x100bb', '500x500bb').replace('100x100', '500x500') : url;

function trackToSong(t: ITunesTrack): Song {
  return {
    id: String(t.trackId),
    title: t.trackName,
    artist: t.artistName,
    artistId: String(t.artistId),
    album: t.collectionName,
    albumId: String(t.collectionId),
    duration: Math.floor((t.trackTimeMillis || 30000) / 1000),
    image: HI_RES(t.artworkUrl100),
    previewUrl: t.previewUrl || '',
  };
}

function collectionToAlbum(c: ITunesCollection): ApiAlbum {
  return {
    id: String(c.collectionId),
    title: c.collectionName,
    artist: c.artistName,
    artistId: String(c.artistId),
    image: HI_RES(c.artworkUrl100),
    year: c.releaseDate ? new Date(c.releaseDate).getFullYear() : 0,
    trackCount: c.trackCount,
    genre: c.primaryGenreName,
  };
}

const cache = new Map<string, any>();

async function fetchJson(url: string): Promise<any> {
  if (cache.has(url)) return cache.get(url);
  const res = await fetch(proxied(url));
  if (!res.ok) throw new Error(`iTunes ${res.status}`);
  const text = await res.text();
  const data = text ? JSON.parse(text) : { results: [] };
  cache.set(url, data);
  return data;
}

export async function searchSongs(term: string, limit = 25): Promise<Song[]> {
  const url = `${BASE}/search?term=${encodeURIComponent(term)}&media=music&entity=song&limit=${limit}`;
  const data = await fetchJson(url);
  return (data.results as ITunesTrack[])
    .filter(t => t.previewUrl)
    .map(trackToSong);
}

export async function searchAlbums(term: string, limit = 20): Promise<ApiAlbum[]> {
  const url = `${BASE}/search?term=${encodeURIComponent(term)}&media=music&entity=album&limit=${limit}`;
  const data = await fetchJson(url);
  return (data.results as ITunesCollection[]).map(collectionToAlbum);
}

// Fetch the first album artwork for an artist — used as a real-image fallback
// when no curated photo is available for the artist.
async function fetchArtistAlbumArt(artistId: string): Promise<string | null> {
  try {
    const data = await fetchJson(
      `${BASE}/lookup?id=${artistId}&entity=album&limit=1`
    );
    const album = (data.results as any[]).find(
      r => r.wrapperType === 'collection'
    );
    return album?.artworkUrl100 ? HI_RES(album.artworkUrl100) : null;
  } catch {
    return null;
  }
}

export async function searchArtists(term: string, limit = 20): Promise<ApiArtist[]> {
  const url = `${BASE}/search?term=${encodeURIComponent(term)}&media=music&entity=musicArtist&limit=${limit}`;
  const data = await fetchJson(url);
  const raw = data.results as ITunesArtist[];
  // Resolve images: curated photo first, then real album art, then a neutral
  // identity-seeded placeholder so it is at least stable per artist.
  const enriched = await Promise.all(
    raw.map(async a => {
      const mock = getMockArtistByName(a.artistName);
      const official = mock?.officialImageUrl ?? null;
      const known = official || getKnownArtistImage(a.artistName);
      const albumArt = known ? null : await fetchArtistAlbumArt(String(a.artistId));
      return {
        id: String(a.artistId),
        name: a.artistName,
        image: known || albumArt || '',
        genre: a.primaryGenreName ?? mock?.genre,
      };
    })
  );
  return enriched;
}

export async function getAlbum(
  albumId: string
): Promise<{ album: ApiAlbum | null; songs: Song[] }> {
  const url = `${BASE}/lookup?id=${albumId}&entity=song&limit=200`;
  const data = await fetchJson(url);
  const results = data.results as any[];
  const collection = results.find(
    r => r.wrapperType === 'collection'
  ) as ITunesCollection | undefined;
  const tracks = results
    .filter(r => r.wrapperType === 'track' && r.previewUrl)
    .map(trackToSong);
  return {
    album: collection ? collectionToAlbum(collection) : null,
    songs: tracks,
  };
}

export async function getArtist(
  artistId: string,
  artistName?: string
): Promise<{ artist: ApiArtist | null; songs: Song[]; albums: ApiAlbum[] }> {
  const songsUrl = `${BASE}/lookup?id=${artistId}&entity=song&limit=30`;
  const albumsUrl = `${BASE}/lookup?id=${artistId}&entity=album&limit=20`;
  const [songsData, albumsData] = await Promise.all([
    fetchJson(songsUrl),
    fetchJson(albumsUrl),
  ]);
  const artistRaw = (songsData.results as any[]).find(
    r => r.wrapperType === 'artist'
  ) as ITunesArtist | undefined;
  const songs = (songsData.results as any[])
    .filter(r => r.wrapperType === 'track' && r.previewUrl)
    .map(trackToSong);
  const albums = (albumsData.results as any[])
    .filter(r => r.wrapperType === 'collection')
    .map(collectionToAlbum);
  const name = artistRaw?.artistName || artistName || 'Artist';
  const mock = getMockArtistByName(name);
  const official = mock?.officialImageUrl ?? null;
  const known = official || getKnownArtistImage(name);
  const image = known || (albums[0]?.image ?? '') || '';
  return {
    artist: {
      id: artistId,
      name,
      image,
      genre: artistRaw?.primaryGenreName ?? mock?.genre,
    },
    songs,
    albums,
  };
}
