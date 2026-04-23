// Mock catalogue of notable artists used for the curated "Popular Artists"
// shelves and Library lookups.
//
// `officialImageUrl` is nullable on purpose:
//   - Entries with a URL already in this repo (carried over from the
//     original data set) keep their value.
//   - Entries with `null` fall through to the image pipeline in
//     services/itunes.ts → iTunes album artwork → initials placeholder.
//
// Before shipping to production, populate null entries with URLs you are
// licensed to use (artist PR shots, agency hand-outs, Creative-Commons, etc.)
// instead of hot-linking third-party CDNs.

export interface MockArtist {
  /** Stable internal id — used as a fallback when no iTunes id is known */
  id: string;
  name: string;
  /** Official / canonical portrait URL, or null to use the fallback chain */
  officialImageUrl: string | null;
  /** Optional tags used for chips & mini-descriptions */
  genre?: string;
  /** Monthly listeners (formatted client-side for display only) */
  monthlyListeners?: number;
}

export const mockArtists: MockArtist[] = [
  // Artists carried over from the original featured list — pre-existing URLs.
  { id: 'the-weeknd',    name: 'The Weeknd',    officialImageUrl: 'https://i.scdn.co/image/ab6761610000e5eb9e528993a2820267b97f6aae', genre: 'R&B / Pop',       monthlyListeners: 112_000_000 },
  { id: 'drake',         name: 'Drake',         officialImageUrl: 'https://i.scdn.co/image/ab6761610000e5eb4293385d324db8558179afd9', genre: 'Hip-Hop',         monthlyListeners: 84_000_000  },
  { id: 'taylor-swift',  name: 'Taylor Swift',  officialImageUrl: 'https://i.scdn.co/image/ab6761610000e5eb5a00969a4698c3132a15fbb0', genre: 'Pop',             monthlyListeners: 103_000_000 },
  { id: 'ed-sheeran',    name: 'Ed Sheeran',    officialImageUrl: 'https://i.scdn.co/image/ab6761610000e5eb3bcef85e105dfc42399ef0ba', genre: 'Pop',             monthlyListeners: 78_000_000  },
  { id: 'billie-eilish', name: 'Billie Eilish', officialImageUrl: 'https://i.scdn.co/image/ab6761610000e5ebd8b9980db67272cb4d2c3daf', genre: 'Alt / Pop',       monthlyListeners: 71_000_000  },
  { id: 'post-malone',   name: 'Post Malone',   officialImageUrl: 'https://i.scdn.co/image/ab6761610000e5eb6be070445b03e0b63e6856b6', genre: 'Hip-Hop / Pop',   monthlyListeners: 66_000_000  },
  { id: 'dua-lipa',      name: 'Dua Lipa',      officialImageUrl: 'https://i.scdn.co/image/ab6761610000e5eb0c68f6c95232e716f0abee8d', genre: 'Pop / Dance',     monthlyListeners: 62_000_000  },
  { id: 'bad-bunny',     name: 'Bad Bunny',     officialImageUrl: 'https://i.scdn.co/image/ab6761610000e5eb81c354ec2a16a1f46035cd76', genre: 'Latin / Reggaeton', monthlyListeners: 81_000_000 },
  { id: 'ariana-grande', name: 'Ariana Grande', officialImageUrl: 'https://i.scdn.co/image/ab6761610000e5ebcdce7620dc940db079bf4952', genre: 'Pop',             monthlyListeners: 64_000_000  },
  { id: 'travis-scott',  name: 'Travis Scott',  officialImageUrl: 'https://i.scdn.co/image/ab6761610000e5eb19c2790744c792d05570bb71', genre: 'Hip-Hop',         monthlyListeners: 59_000_000  },

  // Newly-added artists — TODO: replace null with licensed portrait URLs.
  // Until then they render via iTunes album artwork or initials fallback.
  { id: 'kendrick-lamar',     name: 'Kendrick Lamar',     officialImageUrl: null, genre: 'Hip-Hop',   monthlyListeners: 58_000_000 },
  { id: 'black-sherif',       name: 'Black Sherif',       officialImageUrl: null, genre: 'Afro-Fusion', monthlyListeners: 6_200_000 },
  { id: 'maggie-lindemann',   name: 'Maggie Lindemann',   officialImageUrl: null, genre: 'Alt / Pop', monthlyListeners: 7_800_000 },
  { id: 'sza',                name: 'SZA',                officialImageUrl: null, genre: 'R&B',       monthlyListeners: 55_000_000 },
  { id: 'olivia-rodrigo',     name: 'Olivia Rodrigo',     officialImageUrl: null, genre: 'Pop',       monthlyListeners: 49_000_000 },
];

// --- Lookup helpers --------------------------------------------------------

const byLowerName: Record<string, MockArtist> = mockArtists.reduce(
  (acc, a) => {
    acc[a.name.toLowerCase()] = a;
    return acc;
  },
  {} as Record<string, MockArtist>
);

export function getMockArtistByName(name: string): MockArtist | undefined {
  return byLowerName[name.toLowerCase()];
}

export function getOfficialImage(name: string): string | null {
  return getMockArtistByName(name)?.officialImageUrl ?? null;
}

export function formatMonthlyListeners(n?: number): string {
  if (!n || n <= 0) return '';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(n);
}
