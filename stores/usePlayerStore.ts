import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@noila/player/recent';
const MAX_RECENT = 20;

export type RecentKind = 'playlist' | 'artist' | 'album' | 'song';

export interface RecentItem {
  /** Unique key — typically "kind:id" to avoid cross-kind collisions */
  id: string;
  kind: RecentKind;
  title: string;
  subtitle?: string;
  image: string | null;
  /** Route to navigate to when tapped */
  route: string;
  /** Unix ms of the last interaction — used for ordering if we ever re-hydrate */
  playedAt: number;
}

interface PlayerStoreState {
  recentlyPlayed: RecentItem[];
  hydrated: boolean;

  hydrate: () => Promise<void>;
  addRecentlyPlayed: (item: Omit<RecentItem, 'playedAt'>) => void;
  removeRecentlyPlayed: (id: string) => void;
  clearRecent: () => void;
}

// ------ Persistence ---------------------------------------------------------

let saveTimer: ReturnType<typeof setTimeout> | null = null;
function schedulePersist(items: RecentItem[]) {
  if (saveTimer) clearTimeout(saveTimer);
  // Debounce a little so bursts of plays don't thrash AsyncStorage.
  saveTimer = setTimeout(() => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items)).catch(() => {});
  }, 150);
}

// ------ Store ---------------------------------------------------------------

export const usePlayerStore = create<PlayerStoreState>((set, get) => ({
  recentlyPlayed: [],
  hydrated: false,

  hydrate: async () => {
    if (get().hydrated) return;
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as RecentItem[];
        if (Array.isArray(parsed)) {
          set({ recentlyPlayed: parsed.slice(0, MAX_RECENT) });
        }
      }
    } catch {
      // Corrupt storage — start clean.
    } finally {
      set({ hydrated: true });
    }
  },

  addRecentlyPlayed: item => {
    const { recentlyPlayed } = get();
    const incoming: RecentItem = { ...item, playedAt: Date.now() };
    // Dedup: remove any existing entry with same id, then prepend.
    const deduped = recentlyPlayed.filter(r => r.id !== incoming.id);
    const next = [incoming, ...deduped].slice(0, MAX_RECENT);
    set({ recentlyPlayed: next });
    schedulePersist(next);
  },

  removeRecentlyPlayed: id => {
    const next = get().recentlyPlayed.filter(r => r.id !== id);
    set({ recentlyPlayed: next });
    schedulePersist(next);
  },

  clearRecent: () => {
    set({ recentlyPlayed: [] });
    schedulePersist([]);
  },
}));

// Convenience selectors for common use-cases.
export const selectTopRecent = (limit: number) => (state: PlayerStoreState) =>
  state.recentlyPlayed.slice(0, limit);
