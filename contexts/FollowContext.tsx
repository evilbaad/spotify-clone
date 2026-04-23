import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '@/contexts/AuthContext';

const STORAGE_PREFIX = '@noila/followed-artists:';
const GUEST_KEY = `${STORAGE_PREFIX}__guest`;

interface FollowContextType {
  followedIds: string[];
  isFollowing: (artistId: string) => boolean;
  toggleFollow: (artistId: string) => void;
  follow: (artistId: string) => void;
  unfollow: (artistId: string) => void;
}

const FollowContext = createContext<FollowContextType | null>(null);

export function FollowProvider({ children }: { children: React.ReactNode }) {
  const { currentUser, hydrated: authHydrated } = useAuth();
  const [followed, setFollowed] = useState<Set<string>>(new Set());
  const hydratedForUser = useRef<string | null>(null);

  const storageKey = currentUser
    ? `${STORAGE_PREFIX}${currentUser.id}`
    : GUEST_KEY;

  // Load the follow-set for the current user whenever identity changes.
  useEffect(() => {
    if (!authHydrated) return;
    const userKey = currentUser?.id ?? '__guest';
    if (hydratedForUser.current === userKey) return;
    hydratedForUser.current = userKey;
    setFollowed(new Set());
    AsyncStorage.getItem(storageKey)
      .then(raw => {
        if (!raw) return;
        try {
          const arr = JSON.parse(raw) as string[];
          if (Array.isArray(arr)) setFollowed(new Set(arr));
        } catch {}
      })
      .catch(() => {});
  }, [authHydrated, currentUser?.id, storageKey]);

  // Persist current follow set under the current user's key.
  useEffect(() => {
    if (!authHydrated) return;
    if (hydratedForUser.current !== (currentUser?.id ?? '__guest')) return;
    AsyncStorage.setItem(storageKey, JSON.stringify([...followed])).catch(() => {});
  }, [followed, storageKey, authHydrated, currentUser?.id]);

  const isFollowing = useCallback(
    (id: string) => followed.has(id),
    [followed]
  );

  const toggleFollow = useCallback((id: string) => {
    setFollowed(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const follow = useCallback((id: string) => {
    setFollowed(prev => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  const unfollow = useCallback((id: string) => {
    setFollowed(prev => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  return (
    <FollowContext.Provider
      value={{
        followedIds: [...followed],
        isFollowing,
        toggleFollow,
        follow,
        unfollow,
      }}
    >
      {children}
    </FollowContext.Provider>
  );
}

export function useFollow() {
  const ctx = useContext(FollowContext);
  if (!ctx) throw new Error('useFollow must be used within FollowProvider');
  return ctx;
}
