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
import { Song, formatDuration } from '@/data';
import { getAlbum, ApiAlbum } from '@/services/itunes';
import { usePlayer } from '@/contexts/PlayerContext';
import { usePlayerStore } from '@/stores/usePlayerStore';

export default function AlbumScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { playSong, isLiked, toggleLike, currentSong } = usePlayer();
  const [album, setAlbum] = useState<ApiAlbum | null>(null);
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    let alive = true;
    setLoading(true);
    getAlbum(id)
      .then(({ album, songs }) => {
        if (!alive) return;
        setAlbum(album);
        setSongs(songs);
        if (album) {
          usePlayerStore.getState().addRecentlyPlayed({
            id: `album:${id}`,
            kind: 'album',
            title: album.title,
            subtitle: `Album · ${album.artist}`,
            image: album.image,
            route: `/album/${id}`,
          });
        }
      })
      .catch(e => console.warn('Album load error', e))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [id]);

  const handlePlayAll = () => {
    if (songs.length > 0) playSong(songs[0], songs);
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator color={Colors.dark.primary} size="large" />
      </View>
    );
  }

  if (!album) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={{ color: Colors.dark.textSecondary }}>Album not found</Text>
        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 16 }}>
          <Text style={{ color: Colors.dark.primary }}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <LinearGradient colors={['#4a3f35', Colors.dark.background]} style={styles.headerGradient}>
          <SafeAreaView>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons name="chevron-back" size={28} color="#fff" />
            </TouchableOpacity>
            <View style={styles.headerContent}>
              <Image source={{ uri: album.image }} style={styles.coverImage} />
              <Text style={styles.albumTitle}>{album.title}</Text>
              <TouchableOpacity
                onPress={() =>
                  router.push(
                    `/artist/${album.artistId}?name=${encodeURIComponent(album.artist)}`
                  )
                }
              >
                <Text style={styles.albumArtist}>{album.artist}</Text>
              </TouchableOpacity>
              <Text style={styles.albumMeta}>
                Album{album.year ? ` - ${album.year}` : ''} - {songs.length} songs
              </Text>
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

        {songs.map((song, index) => (
          <TouchableOpacity
            key={song.id}
            style={styles.songRow}
            onPress={() => playSong(song, songs)}
          >
            <Text style={styles.songIndex}>{index + 1}</Text>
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
  albumTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  albumArtist: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 6,
  },
  albumMeta: { color: Colors.dark.textSecondary, fontSize: 12, marginTop: 6 },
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
  songIndex: {
    color: Colors.dark.textSecondary,
    fontSize: 14,
    width: 24,
    textAlign: 'center',
  },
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
