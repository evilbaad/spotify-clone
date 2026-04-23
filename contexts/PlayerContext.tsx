import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
} from 'react';
import {
  useAudioPlayer,
  useAudioPlayerStatus,
  setAudioModeAsync,
} from 'expo-audio';
import { Song } from '@/data';
import { usePlayerStore } from '@/stores/usePlayerStore';

interface PlayerState {
  currentSong: Song | null;
  queue: Song[];
  shuffle: boolean;
  repeat: 'off' | 'all' | 'one';
}

interface PlayerContextType extends PlayerState {
  isPlaying: boolean;
  isLoading: boolean;
  position: number; // seconds
  duration: number; // seconds
  progress: number; // 0..1
  playSong: (song: Song, queue?: Song[]) => void;
  playQueue: (queue: Song[], startIndex?: number) => void;
  togglePlay: () => void;
  nextSong: () => void;
  prevSong: () => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  seekTo: (fraction: number) => void;
  isLiked: (songId: string) => boolean;
  toggleLike: (songId: string) => void;
}

const PlayerContext = createContext<PlayerContextType | null>(null);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PlayerState>({
    currentSong: null,
    queue: [],
    shuffle: false,
    repeat: 'off',
  });
  const [likedSongs, setLikedSongs] = useState<Set<string>>(new Set());

  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);

  // Refs for stable callback access (avoids re-creating event listeners)
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: false,
    }).catch(() => {});
  }, []);

  // Load new track when currentSong changes
  const loadedIdRef = useRef<string | null>(null);
  useEffect(() => {
    const song = state.currentSong;
    if (!song) return;
    if (loadedIdRef.current === song.id) return;
    loadedIdRef.current = song.id;
    if (!song.previewUrl) {
      console.warn('No previewUrl for', song.title);
      return;
    }
    try {
      player.replace({ uri: song.previewUrl });
      player.play();
    } catch (e) {
      console.warn('Audio load failed', e);
    }
  }, [state.currentSong, player]);

  // Auto-advance on track end
  const finishedRef = useRef(false);
  useEffect(() => {
    if (!status) return;
    if (status.didJustFinish && !finishedRef.current) {
      finishedRef.current = true;
      handleTrackEnd();
      // reset on next tick
      setTimeout(() => {
        finishedRef.current = false;
      }, 500);
    }
  }, [status?.didJustFinish]);

  const handleTrackEnd = useCallback(() => {
    const s = stateRef.current;
    if (s.repeat === 'one' && s.currentSong) {
      player.seekTo(0);
      player.play();
      return;
    }
    if (!s.currentSong || s.queue.length === 0) return;
    const idx = s.queue.findIndex(q => q.id === s.currentSong!.id);
    let next = idx + 1;
    if (s.shuffle) next = Math.floor(Math.random() * s.queue.length);
    if (next >= s.queue.length) {
      if (s.repeat === 'all') next = 0;
      else return;
    }
    setState(prev => ({ ...prev, currentSong: prev.queue[next] }));
  }, [player]);

  const playSong = useCallback((song: Song, queue?: Song[]) => {
    setState(prev => ({
      ...prev,
      currentSong: song,
      queue: queue && queue.length > 0 ? queue : prev.queue.length > 0 ? prev.queue : [song],
    }));
    // Track selection feeds the "Recently Played" grid on Home.
    usePlayerStore.getState().addRecentlyPlayed({
      id: `song:${song.id}`,
      kind: 'song',
      title: song.title,
      subtitle: song.artist,
      image: song.image,
      route: '/player',
    });
  }, []);

  const playQueue = useCallback((queue: Song[], startIndex = 0) => {
    if (queue.length === 0) return;
    setState(prev => ({
      ...prev,
      currentSong: queue[startIndex] || null,
      queue,
    }));
  }, []);

  const togglePlay = useCallback(() => {
    if (!stateRef.current.currentSong) return;
    if (player.playing) player.pause();
    else player.play();
  }, [player]);

  const nextSong = useCallback(() => {
    setState(prev => {
      if (!prev.currentSong || prev.queue.length === 0) return prev;
      const idx = prev.queue.findIndex(s => s.id === prev.currentSong!.id);
      const next = prev.shuffle
        ? Math.floor(Math.random() * prev.queue.length)
        : (idx + 1) % prev.queue.length;
      return { ...prev, currentSong: prev.queue[next] };
    });
  }, []);

  const prevSong = useCallback(() => {
    if (player.currentTime > 3) {
      player.seekTo(0);
      return;
    }
    setState(prev => {
      if (!prev.currentSong || prev.queue.length === 0) return prev;
      const idx = prev.queue.findIndex(s => s.id === prev.currentSong!.id);
      const prevIdx = idx <= 0 ? prev.queue.length - 1 : idx - 1;
      return { ...prev, currentSong: prev.queue[prevIdx] };
    });
  }, [player]);

  const toggleShuffle = useCallback(() => {
    setState(prev => ({ ...prev, shuffle: !prev.shuffle }));
  }, []);

  const toggleRepeat = useCallback(() => {
    setState(prev => ({
      ...prev,
      repeat: prev.repeat === 'off' ? 'all' : prev.repeat === 'all' ? 'one' : 'off',
    }));
  }, []);

  const seekTo = useCallback(
    (fraction: number) => {
      const dur = player.duration || stateRef.current.currentSong?.duration || 0;
      const target = Math.max(0, Math.min(dur, fraction * dur));
      player.seekTo(target);
    },
    [player]
  );

  const isLiked = useCallback((songId: string) => likedSongs.has(songId), [likedSongs]);

  const toggleLike = useCallback((songId: string) => {
    setLikedSongs(prev => {
      const next = new Set(prev);
      if (next.has(songId)) next.delete(songId);
      else next.add(songId);
      return next;
    });
  }, []);

  const duration = status?.duration || state.currentSong?.duration || 0;
  const position = status?.currentTime || 0;
  const progress = duration > 0 ? Math.min(1, position / duration) : 0;
  const isPlaying = !!status?.playing;
  const isLoading = !!status && !status.isLoaded;

  return (
    <PlayerContext.Provider
      value={{
        ...state,
        isPlaying,
        isLoading,
        position,
        duration,
        progress,
        playSong,
        playQueue,
        togglePlay,
        nextSong,
        prevSong,
        toggleShuffle,
        toggleRepeat,
        seekTo,
        isLiked,
        toggleLike,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider');
  return ctx;
}
