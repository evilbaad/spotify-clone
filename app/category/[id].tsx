import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/theme';
import { categories, Song } from '@/data';
import {
  searchSongs,
  searchAlbums,
  searchArtists,
  ApiAlbum,
  ApiArtist,
} from '@/services/itunes';
import { usePlayer } from '@/contexts/PlayerContext';

type Tab = 'songs' | 'albums' | 'artists';

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { playSong, currentSong } = usePlayer();

  const category = useMemo(() => categories.find(c => c.id === id), [id]);

  const [tab, setTab] = useState<Tab>('songs');
  const [songs, setSongs] = useState<Song[]>([]);
  const [albums, setAlbums] = useState<ApiAlbum[]>([]);
  const [artists, setArtists] = useState<ApiArtist[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!category) {
      setLoading(false);
      return;
    }
    let alive = true;
    setLoading(true);
    Promise.all([
      searchSongs(category.query, 25),
      searchAlbums(category.query, 16),
      searchArtists(category.query, 12),
    ])
      .then(([s, al, ar]) => {
        if (!alive) return;
        setSongs(s);
        setAlbums(al);
        setArtists(ar);
      })
      .catch(e => console.warn('Category load error', e))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [category?.id]);

  if (!category) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={{ color: Colors.dark.textSecondary }}>Category not found</Text>
        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 16 }}>
          <Text style={{ color: Colors.dark.primary }}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handlePlayAll = () => {
    if (songs.length > 0) playSong(songs[0], songs);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        <LinearGradient
          colors={[category.color, Colors.dark.background]}
          style={styles.headerGradient}
        >
          <SafeAreaView>
            <View style={styles.headerTop}>
              <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                <Ionicons name="chevron-back" size={28} color="#fff" />
              </TouchableOpacity>
              <Text style={styles.headerTopTitle}>{category.title}</Text>
              <View style={{ width: 36 }} />
            </View>
            <View style={styles.headerContent}>
              <Text style={styles.heroTitle}>{category.title}</Text>
              <Text style={styles.heroSubtitle}>
                Top {category.title} music for you
              </Text>
            </View>
          </SafeAreaView>
        </LinearGradient>

        <View style={styles.actions}>
          <View style={styles.tabs}>
            {(['songs', 'albums', 'artists'] as Tab[]).map(t => (
              <TouchableOpacity
                key={t}
                onPress={() => setTab(t)}
                style={[styles.chip, tab === t && styles.chipActive]}
              >
                <Text style={[styles.chipText, tab === t && styles.chipTextActive]}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={styles.playAllBtn} onPress={handlePlayAll}>
            <Ionicons name="play" size={26} color="#000" />
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator color={Colors.dark.primary} style={{ marginTop: 40 }} />
        ) : tab === 'songs' ? (
          <View style={styles.list}>
            {songs.map((song, index) => (
              <TouchableOpacity
                key={song.id}
                style={styles.songRow}
                onPress={() => playSong(song, songs)}
              >
                <Text style={styles.songIndex}>{index + 1}</Text>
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
                  <Text style={styles.songArtist} numberOfLines={1}>
                    {song.artist}
                  </Text>
                </View>
                <TouchableOpacity style={styles.moreBtn}>
                  <Ionicons
                    name="ellipsis-horizontal"
                    size={20}
                    color={Colors.dark.textMuted}
                  />
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
          </View>
        ) : tab === 'albums' ? (
          <FlatList
            data={albums}
            scrollEnabled={false}
            numColumns={2}
            keyExtractor={item => item.id}
            columnWrapperStyle={styles.gridRow}
            contentContainerStyle={styles.gridContent}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.gridCard}
                onPress={() => router.push(`/album/${item.id}`)}
              >
                <Image source={{ uri: item.image }} style={styles.gridImage} />
                <Text style={styles.gridTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.gridSubtitle} numberOfLines={1}>
                  {item.artist}
                </Text>
              </TouchableOpacity>
            )}
          />
        ) : (
          <FlatList
            data={artists}
            scrollEnabled={false}
            numColumns={2}
            keyExtractor={item => item.id}
            columnWrapperStyle={styles.gridRow}
            contentContainerStyle={styles.gridContent}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.gridCard}
                onPress={() =>
                  router.push(
                    `/artist/${item.id}?name=${encodeURIComponent(item.name)}`
                  )
                }
              >
                <Image source={{ uri: item.image }} style={styles.gridImageRound} />
                <Text style={styles.gridTitle} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.gridSubtitle}>Artist</Text>
              </TouchableOpacity>
            )}
          />
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  center: { alignItems: 'center', justifyContent: 'center' },
  headerGradient: { paddingBottom: 24 },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  backBtn: { padding: 8 },
  headerTopTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  headerContent: { paddingHorizontal: 16, marginTop: 24 },
  heroTitle: { color: '#fff', fontSize: 36, fontWeight: 'bold' },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
    marginTop: 6,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  tabs: { flexDirection: 'row', flex: 1, gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.dark.surfaceLight,
  },
  chipActive: { backgroundColor: Colors.dark.primary },
  chipText: { color: '#fff', fontSize: 13, fontWeight: '500' },
  chipTextActive: { color: '#fff', fontWeight: '700' },
  playAllBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.dark.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 3,
  },
  list: { paddingHorizontal: 16 },
  songRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  songIndex: {
    color: Colors.dark.textSecondary,
    fontSize: 14,
    width: 24,
    textAlign: 'center',
  },
  songImage: { width: 44, height: 44, borderRadius: 4, marginLeft: 12 },
  songInfo: { flex: 1, marginLeft: 12 },
  songTitle: { color: '#fff', fontSize: 15, fontWeight: '500' },
  songTitleActive: { color: Colors.dark.primary },
  songArtist: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  moreBtn: { padding: 8 },
  gridContent: { paddingHorizontal: 12, paddingBottom: 24 },
  gridRow: { justifyContent: 'space-between', marginBottom: 16 },
  gridCard: { width: '48%' },
  gridImage: { width: '100%', aspectRatio: 1, borderRadius: 4, marginBottom: 8 },
  gridImageRound: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 999,
    marginBottom: 8,
  },
  gridTitle: { color: '#fff', fontSize: 14, fontWeight: '600' },
  gridSubtitle: {
    color: Colors.dark.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
});
