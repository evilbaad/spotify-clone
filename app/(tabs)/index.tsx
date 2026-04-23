import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/theme';
import {
  playlistSeeds,
  featuredArtists,
  featuredAlbums,
  Song,
} from '@/data';
import { searchSongs, searchArtists, searchAlbums, ApiArtist, ApiAlbum } from '@/services/itunes';
import { usePlayer } from '@/contexts/PlayerContext';
import ArtistMenu from '@/components/ArtistMenu';
import { useFollow } from '@/contexts/FollowContext';
import ProfileAvatar from '@/components/ProfileAvatar';
import SidebarDrawer from '@/components/SidebarDrawer';
import OfficialArtistImage from '@/components/OfficialArtistImage';
import RecentlyPlayedGrid from '@/components/RecentlyPlayedGrid';
import type { RecentItem } from '@/stores/usePlayerStore';

type HomeFilter = 'all' | 'music' | 'podcasts';

// Seed shown on first launch (before the user plays or opens anything).
// Once real items land in the store, these get pushed out naturally.
const RECENT_SEED: RecentItem[] = playlistSeeds.slice(0, 8).map(p => ({
  id: `playlist:${p.id}`,
  kind: 'playlist',
  title: p.title,
  subtitle: 'Playlist',
  image: p.image,
  route: `/playlist/${p.id}`,
  playedAt: 0,
}));

const madeForYou = playlistSeeds.slice(2, 8);

// Seeded mock podcasts so the Podcasts tab has real-looking content.
const featuredPodcasts = [
  {
    id: 'pod-1',
    title: 'The Joe Rogan Experience',
    host: 'Joe Rogan',
    image: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts126/v4/b3/1b/8e/b31b8ea2-7ede-7f4c-7aeb-2a533e6937c7/mza_7538201031915272807.jpg/400x400bb.jpg',
  },
  {
    id: 'pod-2',
    title: 'Call Her Daddy',
    host: 'Alex Cooper',
    image: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts126/v4/7d/fe/ec/7dfeec77-2c63-6b30-4f67-9f7cbd30f0db/mza_4555277822983489944.jpg/400x400bb.jpg',
  },
  {
    id: 'pod-3',
    title: 'Huberman Lab',
    host: 'Andrew Huberman',
    image: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts116/v4/a5/57/c6/a557c6ef-64a4-2bf2-5e11-b7c39a5e61be/mza_6504631798411847423.jpg/400x400bb.jpg',
  },
  {
    id: 'pod-4',
    title: 'The Daily',
    host: 'The New York Times',
    image: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts126/v4/bb/f2/32/bbf23204-bc72-cbe4-6c29-da2bf1a4e09d/mza_4425253490418008905.jpg/400x400bb.jpg',
  },
  {
    id: 'pod-5',
    title: 'Lex Fridman Podcast',
    host: 'Lex Fridman',
    image: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts125/v4/2b/e6/41/2be641e0-ed0c-7e19-bac7-c8daf8c4ac40/mza_14001394017013250824.jpg/400x400bb.jpg',
  },
  {
    id: 'pod-6',
    title: 'Crime Junkie',
    host: 'audiochuck',
    image: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts114/v4/32/0b/14/320b14fd-8ed9-b3a4-7e1d-9eb2b2bb72ac/mza_9089389087484093947.jpg/400x400bb.jpg',
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const { playSong } = usePlayer();
  const [filter, setFilter] = useState<HomeFilter>('all');
  const [recentSongs, setRecentSongs] = useState<Song[]>([]);
  const [topArtists, setTopArtists] = useState<ApiArtist[]>([]);
  const [popularAlbums, setPopularAlbums] = useState<ApiAlbum[]>([]);
  const [loading, setLoading] = useState(true);
  const [menuArtist, setMenuArtist] = useState<ApiArtist | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { isFollowing } = useFollow();

  const showMusic = filter === 'all' || filter === 'music';
  const showPodcasts = filter === 'all' || filter === 'podcasts';

  useEffect(() => {
    let alive = true;

    const artistFallback: ApiArtist[] = featuredArtists.slice(0, 8).map(fa => ({
      id: fa.name,
      name: fa.name,
      image: fa.image,
    }));
    const albumFallback: ApiAlbum[] = featuredAlbums.slice(0, 8).map(fa => ({
      id: fa.query,
      title: fa.title,
      artist: fa.artist,
      artistId: '',
      image: fa.image,
      year: 0,
      trackCount: 0,
    }));

    const loadSongs = searchSongs('top hits 2024', 12)
      .then(s => (alive && s.length > 0 ? setRecentSongs(s) : null))
      .catch(e => console.warn('Home songs error', e));

    const loadArtists = Promise.all(
      featuredArtists.slice(0, 8).map(async (fa, i) => {
        try {
          const results = await searchArtists(fa.name, 1);
          return results[0]
            ? { ...results[0], image: fa.image }
            : artistFallback[i];
        } catch {
          return artistFallback[i];
        }
      })
    )
      .then(a => alive && setTopArtists(a))
      .catch(e => {
        console.warn('Home artists error', e);
        if (alive) setTopArtists(artistFallback);
      });

    const loadAlbums = Promise.all(
      featuredAlbums.slice(0, 8).map(async (fa, i) => {
        try {
          const results = await searchAlbums(fa.query, 1);
          return results[0] || albumFallback[i];
        } catch {
          return albumFallback[i];
        }
      })
    )
      .then(al => alive && setPopularAlbums(al))
      .catch(e => {
        console.warn('Home albums error', e);
        if (alive) setPopularAlbums(albumFallback);
      });

    Promise.allSettled([loadSongs, loadArtists, loadAlbums]).finally(() => {
      if (alive) setLoading(false);
    });

    return () => {
      alive = false;
    };
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={styles.topBar}>
          <ProfileAvatar onPress={() => setDrawerOpen(true)} size={32} />
          <View style={styles.filterRow}>
            {(['all', 'music', 'podcasts'] as HomeFilter[]).map(f => (
              <TouchableOpacity
                key={f}
                onPress={() => setFilter(f)}
                activeOpacity={0.7}
                style={[
                  styles.filterChip,
                  filter === f && styles.filterChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    filter === f && styles.filterChipTextActive,
                  ]}
                >
                  {f === 'all' ? 'All' : f === 'music' ? 'Music' : 'Podcasts'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.topBarIcons}>
            <TouchableOpacity
              style={styles.headerIcon}
              hitSlop={6}
              onPress={() => router.push('/updates' as any)}
            >
              <Ionicons name="notifications-outline" size={22} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.headerIcon}
              hitSlop={6}
              onPress={() => router.push('/recents' as any)}
            >
              <Ionicons name="time-outline" size={22} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {showMusic && (
        <>
        <RecentlyPlayedGrid limit={8} fallback={RECENT_SEED} />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Made for you</Text>
          <FlatList
            data={madeForYou}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.card}
                onPress={() => router.push(`/playlist/${item.id}`)}
              >
                <Image source={{ uri: item.image }} style={styles.cardImage} />
                <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.cardSubtitle} numberOfLines={1}>{item.description}</Text>
              </TouchableOpacity>
            )}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Popular albums</Text>
          {loading && popularAlbums.length === 0 ? (
            <ActivityIndicator color={Colors.dark.primary} style={styles.loader} />
          ) : (
            <FlatList
              data={popularAlbums}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.card}
                  onPress={() => router.push(`/album/${item.id}`)}
                >
                  <Image source={{ uri: item.image }} style={styles.cardImage} />
                  <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
                  <Text style={styles.cardSubtitle} numberOfLines={1}>{item.artist}</Text>
                </TouchableOpacity>
              )}
            />
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Popular artists</Text>
          {loading && topArtists.length === 0 ? (
            <ActivityIndicator color={Colors.dark.primary} style={styles.loader} />
          ) : (
            <FlatList
              data={topArtists}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={item => item.id}
              initialNumToRender={4}
              maxToRenderPerBatch={4}
              windowSize={5}
              removeClippedSubviews
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.artistCard}
                  activeOpacity={0.85}
                  onPress={() => router.push(`/artist/${item.id}?name=${encodeURIComponent(item.name)}`)}
                  onLongPress={() => setMenuArtist(item)}
                >
                  <OfficialArtistImage
                    uri={item.image || null}
                    name={item.name}
                    size={150}
                    shape="circle"
                  />
                  <TouchableOpacity
                    style={styles.artistMenuBtn}
                    hitSlop={8}
                    onPress={() => setMenuArtist(item)}
                  >
                    <Ionicons name="ellipsis-horizontal" size={18} color="#fff" />
                  </TouchableOpacity>
                  {/* Circular cards: center-aligned name across the full width. */}
                  <Text
                    style={[styles.cardTitle, styles.artistName]}
                    numberOfLines={1}
                  >
                    {item.name}
                  </Text>
                  <Text style={styles.cardSubtitle}>
                    {isFollowing(item.id) ? 'Following' : 'Artist'}
                  </Text>
                </TouchableOpacity>
              )}
            />
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recently played</Text>
          {loading && recentSongs.length === 0 ? (
            <ActivityIndicator color={Colors.dark.primary} style={styles.loader} />
          ) : (
            <FlatList
              data={recentSongs}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.card}
                  onPress={() => playSong(item, recentSongs)}
                >
                  <Image source={{ uri: item.image }} style={styles.cardImage} />
                  <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
                  <Text style={styles.cardSubtitle} numberOfLines={1}>{item.artist}</Text>
                </TouchableOpacity>
              )}
            />
          )}
        </View>
        </>
        )}

        {showPodcasts && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {filter === 'podcasts' ? 'Popular podcasts' : 'Episodes for you'}
            </Text>
            <FlatList
              data={featuredPodcasts}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.card} activeOpacity={0.8}>
                  <Image source={{ uri: item.image }} style={styles.podcastImage} />
                  <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
                  <Text style={styles.cardSubtitle} numberOfLines={1}>{item.host}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        )}

        {filter === 'podcasts' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Browse all podcasts</Text>
            <View style={styles.podcastGrid}>
              {featuredPodcasts.map(p => (
                <TouchableOpacity key={p.id} style={styles.podcastTile} activeOpacity={0.85}>
                  <Image source={{ uri: p.image }} style={styles.podcastTileImg} />
                  <View style={styles.podcastTileInfo}>
                    <Text style={styles.cardTitle} numberOfLines={1}>{p.title}</Text>
                    <Text style={styles.cardSubtitle} numberOfLines={1}>{p.host}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
      <ArtistMenu
        visible={menuArtist !== null}
        onClose={() => setMenuArtist(null)}
        artist={menuArtist}
      />
      <SidebarDrawer
        visible={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 6,
    paddingBottom: 14,
    gap: 10,
  },
  topBarIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginLeft: 'auto',
    paddingLeft: 8,
  },
  headerIcon: { padding: 2 },
  section: { marginTop: 28, paddingLeft: 16 },
  sectionTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  card: { width: 150, marginRight: 16 },
  cardImage: { width: 150, height: 150, borderRadius: 4, marginBottom: 8 },
  cardTitle: { color: '#fff', fontSize: 13, fontWeight: '600' },
  cardSubtitle: {
    color: Colors.dark.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  artistCard: { width: 150, marginRight: 16, alignItems: 'center', position: 'relative' },
  // Center the name across the full card width now that the badge is gone.
  artistName: {
    marginTop: 8,
    width: '100%',
    textAlign: 'center',
    paddingHorizontal: 4,
  },
  artistMenuBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loader: { marginVertical: 24, alignSelf: 'flex-start' },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    flexShrink: 1,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.dark.surfaceLight,
  },
  filterChipActive: {
    backgroundColor: Colors.dark.primary,
  },
  filterChipText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: '#000',
    fontWeight: '700',
  },
  podcastImage: {
    width: 150,
    height: 150,
    borderRadius: 8,
    marginBottom: 8,
  },
  podcastGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingRight: 16,
  },
  podcastTile: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.dark.surfaceLight,
    borderRadius: 8,
    overflow: 'hidden',
    flexGrow: 1,
    flexBasis: '45%',
    height: 64,
  },
  podcastTileImg: { width: 64, height: 64 },
  podcastTileInfo: { flex: 1, paddingHorizontal: 8 },
});
