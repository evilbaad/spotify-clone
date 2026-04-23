export interface Song {
  id: string;
  title: string;
  artist: string;
  artistId: string;
  album: string;
  albumId: string;
  duration: number;
  image: string;
  previewUrl: string;
}

export interface Category {
  id: string;
  title: string;
  color: string;
  query: string;
}

export interface PlaylistSeed {
  id: string;
  title: string;
  description: string;
  image: string;
  query: string;
  color: string;
}

export interface FeaturedArtist {
  id?: string; // iTunes artistId (optional — discovered via search)
  name: string;
  image: string;
}

export interface FeaturedAlbum {
  id?: string; // iTunes collectionId (optional — discovered via search)
  title: string;
  artist: string;
  query: string;
  image: string;
}

export const playlistSeeds: PlaylistSeed[] = [
  {
    id: 'p1',
    title: "Today's Top Hits",
    description: 'The biggest songs right now',
    image: 'https://picsum.photos/seed/tophits/400/400',
    query: 'top hits 2024',
    color: '#1DB954',
  },
  {
    id: 'p2',
    title: 'RapCaviar',
    description: 'New music from the best rappers',
    image: 'https://picsum.photos/seed/rapcaviar/400/400',
    query: 'hip hop rap hits',
    color: '#8B0000',
  },
  {
    id: 'p3',
    title: 'Chill Vibes',
    description: 'Kick back with these chill tracks',
    image: 'https://picsum.photos/seed/chillvibes/400/400',
    query: 'chill acoustic',
    color: '#477D95',
  },
  {
    id: 'p4',
    title: 'Pop Rising',
    description: 'The best new pop',
    image: 'https://picsum.photos/seed/poprising/400/400',
    query: 'pop hits',
    color: '#E13300',
  },
  {
    id: 'p5',
    title: 'Mood Booster',
    description: 'Feel-good tunes to brighten your day',
    image: 'https://picsum.photos/seed/moodbooster/400/400',
    query: 'feel good pop',
    color: '#E8A33D',
  },
  {
    id: 'p6',
    title: 'Hot Hits',
    description: 'Hottest tracks of the week',
    image: 'https://picsum.photos/seed/hothits/400/400',
    query: 'hot hits 2024',
    color: '#E61E32',
  },
  {
    id: 'p7',
    title: 'Late Night Drive',
    description: 'Songs for the late night road',
    image: 'https://picsum.photos/seed/latenight/400/400',
    query: 'late night drive synthwave',
    color: '#1E3264',
  },
  {
    id: 'p8',
    title: 'Workout Energy',
    description: 'High energy tracks for the gym',
    image: 'https://picsum.photos/seed/workout/400/400',
    query: 'workout energy',
    color: '#BA5D07',
  },
];

// High-quality real artist photos (Spotify's public CDN — same images used in the
// Spotify web player). Fall back to a themed placeholder via the service layer
// if any fail to load.
export const featuredArtists: FeaturedArtist[] = [
  { name: 'The Weeknd',    image: 'https://i.scdn.co/image/ab6761610000e5eb9e528993a2820267b97f6aae' },
  { name: 'Drake',         image: 'https://i.scdn.co/image/ab6761610000e5eb4293385d324db8558179afd9' },
  { name: 'Taylor Swift',  image: 'https://i.scdn.co/image/ab6761610000e5eb5a00969a4698c3132a15fbb0' },
  { name: 'Ed Sheeran',    image: 'https://i.scdn.co/image/ab6761610000e5eb3bcef85e105dfc42399ef0ba' },
  { name: 'Billie Eilish', image: 'https://i.scdn.co/image/ab6761610000e5ebd8b9980db67272cb4d2c3daf' },
  { name: 'Post Malone',   image: 'https://i.scdn.co/image/ab6761610000e5eb6be070445b03e0b63e6856b6' },
  { name: 'Dua Lipa',      image: 'https://i.scdn.co/image/ab6761610000e5eb0c68f6c95232e716f0abee8d' },
  { name: 'Bad Bunny',     image: 'https://i.scdn.co/image/ab6761610000e5eb81c354ec2a16a1f46035cd76' },
  { name: 'Ariana Grande', image: 'https://i.scdn.co/image/ab6761610000e5ebcdce7620dc940db079bf4952' },
  { name: 'Travis Scott',  image: 'https://i.scdn.co/image/ab6761610000e5eb19c2790744c792d05570bb71' },
];

// Lookup a known high-quality photo by artist name (case-insensitive).
const artistImageMap: Record<string, string> = featuredArtists.reduce(
  (acc, a) => {
    acc[a.name.toLowerCase()] = a.image;
    return acc;
  },
  {} as Record<string, string>
);

export function getKnownArtistImage(name: string): string | undefined {
  return artistImageMap[name.toLowerCase()];
}

export const featuredAlbums: FeaturedAlbum[] = [
  { title: 'After Hours', artist: 'The Weeknd', query: 'After Hours The Weeknd', image: 'https://picsum.photos/seed/afterhours/400/400' },
  { title: 'Starboy', artist: 'The Weeknd', query: 'Starboy The Weeknd', image: 'https://picsum.photos/seed/starboy/400/400' },
  { title: 'Scorpion', artist: 'Drake', query: 'Scorpion Drake', image: 'https://picsum.photos/seed/scorpion/400/400' },
  { title: 'Midnights', artist: 'Taylor Swift', query: 'Midnights Taylor Swift', image: 'https://picsum.photos/seed/midnights/400/400' },
  { title: 'Divide', artist: 'Ed Sheeran', query: 'Divide Ed Sheeran', image: 'https://picsum.photos/seed/divide/400/400' },
  { title: 'Future Nostalgia', artist: 'Dua Lipa', query: 'Future Nostalgia Dua Lipa', image: 'https://picsum.photos/seed/futurenostalgia/400/400' },
  { title: 'Astroworld', artist: 'Travis Scott', query: 'Astroworld Travis Scott', image: 'https://picsum.photos/seed/astroworld/400/400' },
  { title: 'Happier Than Ever', artist: 'Billie Eilish', query: 'Happier Than Ever Billie Eilish', image: 'https://picsum.photos/seed/happierthanever/400/400' },
];

export const categories: Category[] = [
  { id: 'c1', title: 'Pop', color: '#E13300', query: 'pop hits' },
  { id: 'c2', title: 'Hip-Hop', color: '#BA5D07', query: 'hip hop' },
  { id: 'c3', title: 'R&B', color: '#8C67AC', query: 'r&b' },
  { id: 'c4', title: 'Rock', color: '#E61E32', query: 'rock' },
  { id: 'c5', title: 'Dance', color: '#1E3264', query: 'dance edm' },
  { id: 'c6', title: 'Indie', color: '#477D95', query: 'indie' },
  { id: 'c7', title: 'Latin', color: '#E8115B', query: 'latin' },
  { id: 'c8', title: 'Chill', color: '#537AA1', query: 'chill' },
  { id: 'c9', title: 'K-Pop', color: '#148A08', query: 'kpop' },
  { id: 'c10', title: 'Jazz', color: '#7D4B32', query: 'jazz' },
  { id: 'c11', title: 'Classical', color: '#503750', query: 'classical' },
  { id: 'c12', title: 'Country', color: '#B06239', query: 'country' },
  { id: 'c13', title: 'Metal', color: '#2D4653', query: 'metal' },
  { id: 'c14', title: 'Soul', color: '#E1118C', query: 'soul' },
  { id: 'c15', title: 'Electronic', color: '#0D73EC', query: 'electronic' },
  { id: 'c16', title: 'Reggae', color: '#006450', query: 'reggae' },
];

export function formatDuration(seconds: number): string {
  const min = Math.floor(seconds / 60);
  const sec = Math.floor(seconds % 60);
  return `${min}:${sec.toString().padStart(2, '0')}`;
}

export function getPlaylistSeed(id: string): PlaylistSeed | undefined {
  return playlistSeeds.find(p => p.id === id);
}
