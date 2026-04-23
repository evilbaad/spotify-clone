import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/theme';
import { playlistSeeds, featuredArtists, featuredAlbums } from '@/data';
import { searchArtists, searchAlbums, ApiArtist, ApiAlbum } from '@/services/itunes';
import { useFollow } from '@/contexts/FollowContext';
import LibraryListItem from '@/components/LibraryListItem';
import ProfileAvatar from '@/components/ProfileAvatar';
import SidebarDrawer from '@/components/SidebarDrawer';

type FilterType = 'playlists' | 'artists' | 'albums';

export default function LibraryScreen() {
  const [filter, setFilter] = useState<FilterType>('playlists');
  const [artists, setArtists] = useState<ApiArtist[]>([]);
  const [albums, setAlbums] = useState<ApiAlbum[]>([]);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const router = useRouter();
  const { isFollowing, toggleFollow } = useFollow();

  useEffect(() => {
    if (filter === 'artists' && artists.length === 0) {
      setLoading(true);
      Promise.all(
        featuredArtists.map(async fa => {
          const r = await searchArtists(fa.name, 1);
          return r[0] ? { ...r[0], image: fa.image } : { id: fa.name, name: fa.name, image: fa.image };
        })
      )
        .then(setArtists)
        .finally(() => setLoading(false));
    }
    if (filter === 'albums' && albums.length === 0) {
      setLoading(true);
      Promise.all(
        featuredAlbums.map(async fa => {
          const r = await searchAlbums(fa.query, 1);
          return r[0] || {
            id: fa.query,
            title: fa.title,
            artist: fa.artist,
            artistId: '',
            image: fa.image,
            year: 0,
            trackCount: 0,
          };
        })
      )
        .then(setAlbums)
        .finally(() => setLoading(false));
    }
  }, [filter]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            {/* State-driven avatar: pulls name/avatar from AuthContext and
                renders getInitials(name) (default 'W') when no photo URL. */}
            <ProfileAvatar size={32} onPress={() => setDrawerOpen(true)} />
            <Text style={styles.title}>Your Library</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.headerIcon}>
              <Ionicons name="search" size={24} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.headerIcon}
              onPress={() => router.push('/(tabs)/create')}
            >
              <Ionicons name="add" size={28} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.filters}>
          {(['playlists', 'artists', 'albums'] as FilterType[]).map(f => (
            <TouchableOpacity
              key={f}
              style={[styles.chip, filter === f && styles.chipActive]}
              onPress={() => setFilter(f)}
            >
              <Text style={[styles.chipText, filter === f && styles.chipTextActive]}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {filter === 'playlists' && (
          <TouchableOpacity style={styles.likedSongs}>
            <View style={styles.likedGradient}>
              <Ionicons name="heart" size={24} color="#fff" />
            </View>
            <View style={styles.likedInfo}>
              <Text style={styles.likedTitle}>Liked Songs</Text>
              <Text style={styles.likedSubtitle}>Playlist</Text>
            </View>
          </TouchableOpacity>
        )}

        {filter === 'playlists' && playlistSeeds.map(playlist => (
          <LibraryListItem
            key={playlist.id}
            kind="playlist"
            imageUri={playlist.image}
            title={playlist.title}
            subtitle="Playlist"
            onPress={() => router.push(`/playlist/${playlist.id}`)}
          />
        ))}

        {filter === 'artists' && loading && (
          <ActivityIndicator color={Colors.dark.primary} style={{ marginTop: 24 }} />
        )}
        {filter === 'artists' && artists.map(artist => {
          const following = isFollowing(artist.id);
          return (
            <LibraryListItem
              key={artist.id}
              kind="artist"
              imageUri={artist.image || null}
              title={artist.name}
              subtitle={`Artist${following ? ' · Following' : ''}`}
              onPress={() =>
                router.push(`/artist/${artist.id}?name=${encodeURIComponent(artist.name)}`)
              }
              right={
                <TouchableOpacity
                  onPress={() => toggleFollow(artist.id)}
                  hitSlop={8}
                  style={[
                    styles.followPill,
                    following && styles.followPillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.followPillText,
                      following && styles.followPillTextActive,
                    ]}
                  >
                    {following ? 'Following' : 'Follow'}
                  </Text>
                </TouchableOpacity>
              }
            />
          );
        })}

        {filter === 'albums' && loading && (
          <ActivityIndicator color={Colors.dark.primary} style={{ marginTop: 24 }} />
        )}
        {filter === 'albums' && albums.map(album => (
          <LibraryListItem
            key={album.id}
            kind="album"
            imageUri={album.image}
            title={album.title}
            subtitle={`Album · ${album.artist}`}
            onPress={() => router.push(`/album/${album.id}`)}
          />
        ))}
      </ScrollView>
      <SidebarDrawer visible={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  headerRight: { flexDirection: 'row', gap: 12 },
  headerIcon: { padding: 4 },
  filters: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 16,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.dark.surfaceLight,
  },
  chipActive: { backgroundColor: Colors.dark.primary },
  chipText: { color: '#fff', fontSize: 13, fontWeight: '500' },
  chipTextActive: { color: '#fff', fontWeight: '700' },
  likedSongs: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  likedGradient: {
    width: 56,
    height: 56,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#5B51D8',
  },
  likedInfo: { marginLeft: 12 },
  likedTitle: { color: '#fff', fontSize: 16, fontWeight: '600' },
  likedSubtitle: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  listImage: { width: 56, height: 56, borderRadius: 4 },
  listImageRound: { width: 56, height: 56, borderRadius: 28 },
  listInfo: { flex: 1, marginLeft: 12 },
  listTitle: { color: '#fff', fontSize: 16, fontWeight: '500' },
  listSubtitle: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  followPill: {
    borderWidth: 1,
    borderColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  followPillActive: {
    borderColor: Colors.dark.primary,
    backgroundColor: 'transparent',
  },
  followPillText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  followPillTextActive: { color: Colors.dark.primary },
});
