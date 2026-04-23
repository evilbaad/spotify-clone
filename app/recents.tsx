import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/theme';
import PageHeader from '@/components/PageHeader';
import { searchSongs } from '@/services/itunes';
import { Song, formatDuration, playlistSeeds } from '@/data';
import { usePlayer } from '@/contexts/PlayerContext';

export default function RecentsScreen() {
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const { playSong, currentSong, isLiked, toggleLike } = usePlayer();
  const router = useRouter();

  useEffect(() => {
    let alive = true;
    searchSongs('top hits 2024', 20)
      .then(s => alive && setSongs(s))
      .catch(e => console.warn('Recents load error', e))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <PageHeader title="Recents" subtitle="Your recently played tracks" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 140 }}>
        <Text style={styles.section}>Jump back in</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {playlistSeeds.slice(0, 6).map(p => (
            <TouchableOpacity
              key={p.id}
              style={styles.quickCard}
              onPress={() => router.push(`/playlist/${p.id}` as any)}
              activeOpacity={0.85}
            >
              <Image source={{ uri: p.image }} style={styles.quickImg} />
              <Text style={styles.quickTitle} numberOfLines={1}>{p.title}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.section}>Songs</Text>

        {loading ? (
          <ActivityIndicator color={Colors.dark.primary} style={{ marginTop: 24 }} />
        ) : songs.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="time-outline" size={28} color={Colors.dark.textSecondary} />
            <Text style={styles.emptyText}>Nothing played yet. Start listening!</Text>
          </View>
        ) : (
          songs.map(song => (
            <TouchableOpacity
              key={song.id}
              style={styles.row}
              onPress={() => playSong(song, songs)}
              activeOpacity={0.7}
            >
              <Image source={{ uri: song.image }} style={styles.rowImg} />
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.rowTitle,
                    currentSong?.id === song.id && { color: Colors.dark.primary },
                  ]}
                  numberOfLines={1}
                >
                  {song.title}
                </Text>
                <Text style={styles.rowArtist} numberOfLines={1}>{song.artist}</Text>
              </View>
              <TouchableOpacity onPress={() => toggleLike(song.id)} hitSlop={8} style={{ padding: 6 }}>
                <Ionicons
                  name={isLiked(song.id) ? 'heart' : 'heart-outline'}
                  size={20}
                  color={isLiked(song.id) ? Colors.dark.primary : Colors.dark.textMuted}
                />
              </TouchableOpacity>
              <Text style={styles.rowDur}>{formatDuration(song.duration)}</Text>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  section: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
    marginTop: 16,
    marginBottom: 10,
    paddingHorizontal: 16,
  },
  quickCard: { marginLeft: 16, width: 130 },
  quickImg: { width: 130, height: 130, borderRadius: 6, marginBottom: 6 },
  quickTitle: { color: '#fff', fontSize: 13, fontWeight: '600' },
  empty: {
    marginHorizontal: 16,
    backgroundColor: Colors.dark.surface,
    borderRadius: 10,
    padding: 24,
    alignItems: 'center',
    gap: 6,
  },
  emptyText: { color: Colors.dark.textSecondary, fontSize: 13 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 12,
  },
  rowImg: { width: 48, height: 48, borderRadius: 4 },
  rowTitle: { color: '#fff', fontSize: 14, fontWeight: '600' },
  rowArtist: { color: Colors.dark.textSecondary, fontSize: 12, marginTop: 2 },
  rowDur: { color: Colors.dark.textMuted, fontSize: 12 },
});
