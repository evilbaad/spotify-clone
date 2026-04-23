import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/theme';
import { Song, formatDuration, getPlaylistSeed } from '@/data';
import { searchSongs } from '@/services/itunes';
import { usePlayer } from '@/contexts/PlayerContext';
import { usePlayerStore } from '@/stores/usePlayerStore';

export default function PlaylistScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { playSong, isLiked, toggleLike, currentSong } = usePlayer();
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const playlist = id ? getPlaylistSeed(id) : undefined;

  useEffect(() => {
    if (!playlist) {
      setLoading(false);
      return;
    }
    let alive = true;
    setLoading(true);
    searchSongs(playlist.query, 25)
      .then(s => alive && setSongs(s))
      .catch(e => console.warn('Playlist load error', e))
      .finally(() => alive && setLoading(false));
    // Feed the "Recently Played" grid — visiting a playlist counts.
    usePlayerStore.getState().addRecentlyPlayed({
      id: `playlist:${playlist.id}`,
      kind: 'playlist',
      title: playlist.title,
      subtitle: 'Playlist',
      image: playlist.image,
      route: `/playlist/${playlist.id}`,
    });
    return () => {
      alive = false;
    };
  }, [playlist?.id]);

  const handlePlayAll = () => {
    if (songs.length > 0) playSong(songs[0], songs);
  };

  if (!playlist) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={{ color: Colors.dark.textSecondary }}>Playlist not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <LinearGradient colors={[playlist.color, Colors.dark.background]} style={styles.headerGradient}>
          <SafeAreaView>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons name="chevron-back" size={28} color="#fff" />
            </TouchableOpacity>
            <View style={styles.headerContent}>
              <Image source={{ uri: playlist.image }} style={styles.coverImage} />
              <Text style={styles.playlistTitle}>{playlist.title}</Text>
              <Text style={styles.playlistDesc}>{playlist.description}</Text>
              <Text style={styles.songCount}>{songs.length} songs</Text>
            </View>
          </SafeAreaView>
        </LinearGradient>

        <View style={styles.actions}>
          <View style={styles.actionsLeft}>
            <TouchableOpacity>
              <Ionicons name="heart-outline" size={26} color={Colors.dark.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity style={{ marginLeft: 20 }}>
              <Ionicons name="download-outline" size={26} color={Colors.dark.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity style={{ marginLeft: 20 }}>
              <Ionicons name="ellipsis-horizontal" size={26} color={Colors.dark.textSecondary} />
            </TouchableOpacity>
          </View>
          <View style={styles.actionsRight}>
            <TouchableOpacity style={{ marginRight: 16 }}>
              <Ionicons name="shuffle" size={26} color={Colors.dark.primary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.playAllBtn} onPress={handlePlayAll}>
              <Ionicons name="play" size={28} color="#000" />
            </TouchableOpacity>
          </View>
        </View>

        {loading && songs.length === 0 && (
          <ActivityIndicator color={Colors.dark.primary} style={{ marginTop: 24 }} />
        )}

        {songs.map(song => (
          <TouchableOpacity
            key={song.id}
            style={styles.songRow}
            onPress={() => playSong(song, songs)}
          >
            <Image source={{ uri: song.image }} style={styles.songImage} />
            <View style={styles.songInfo}>
              <Text
                style={[
                  styles.songTitle,
                  currentSong?.id === song.id && styles.songTitleActive,
                ]}
                numberOfLines={1}
              >
                {song.title}
              </Text>
              <Text style={styles.songArtist} numberOfLines={1}>{song.artist}</Text>
            </View>
            <TouchableOpacity onPress={() => toggleLike(song.id)} style={styles.likeBtn}>
              <Ionicons
                name={isLiked(song.id) ? 'heart' : 'heart-outline'}
                size={20}
                color={isLiked(song.id) ? Colors.dark.primary : Colors.dark.textMuted}
              />
            </TouchableOpacity>
            <Text style={styles.duration}>{formatDuration(song.duration)}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  center: { alignItems: 'center', justifyContent: 'center' },
  headerGradient: { paddingBottom: 24 },
  backBtn: { padding: 8, marginLeft: 8 },
  headerContent: { alignItems: 'center', paddingHorizontal: 32, marginTop: 8 },
  coverImage: { width: 200, height: 200, borderRadius: 4, marginBottom: 16 },
  playlistTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  playlistDesc: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    marginTop: 6,
    textAlign: 'center',
  },
  songCount: { color: Colors.dark.textSecondary, fontSize: 12, marginTop: 8 },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  actionsLeft: { flexDirection: 'row', alignItems: 'center' },
  actionsRight: { flexDirection: 'row', alignItems: 'center' },
  playAllBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.dark.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 3,
  },
  songRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  songImage: { width: 44, height: 44, borderRadius: 4 },
  songInfo: { flex: 1, marginLeft: 12 },
  songTitle: { color: '#fff', fontSize: 15, fontWeight: '500' },
  songTitleActive: { color: Colors.dark.primary },
  songArtist: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  likeBtn: { padding: 8 },
  duration: { color: Colors.dark.textMuted, fontSize: 12, marginLeft: 4 },
});
