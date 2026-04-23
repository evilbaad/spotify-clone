import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/theme';
import { Song, formatDuration } from '@/data';
import { getArtist, ApiArtist, ApiAlbum } from '@/services/itunes';
import { usePlayer } from '@/contexts/PlayerContext';
import { useFollow } from '@/contexts/FollowContext';
import ArtistMenu from '@/components/ArtistMenu';
import { formatMonthlyListeners, getMockArtistByName } from '@/data/mockData';
import { usePlayerStore } from '@/stores/usePlayerStore';

export default function ArtistScreen() {
  const { id, name } = useLocalSearchParams<{ id: string; name?: string }>();
  const router = useRouter();
  const { playSong, isLiked, toggleLike, currentSong } = usePlayer();
  const { isFollowing, toggleFollow } = useFollow();
  const [artist, setArtist] = useState<ApiArtist | null>(null);
  const [songs, setSongs] = useState<Song[]>([]);
  const [albums, setAlbums] = useState<ApiAlbum[]>([]);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    let alive = true;
    setLoading(true);
    getArtist(id, name)
      .then(({ artist, songs, albums }) => {
        if (!alive) return;
        setArtist(artist);
        setSongs(songs);
        setAlbums(albums);
        // Feed the "Recently Played" grid with real image + name once loaded.
        if (artist) {
          usePlayerStore.getState().addRecentlyPlayed({
            id: `artist:${id}`,
            kind: 'artist',
            title: artist.name,
            subtitle: 'Artist',
            image: artist.image || null,
            route: `/artist/${id}?name=${encodeURIComponent(artist.name)}`,
          });
        }
      })
      .catch(e => console.warn('Artist load error', e))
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

  if (!artist) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={{ color: Colors.dark.textSecondary }}>Artist not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={styles.heroContainer}>
          {artist.image ? (
            <Image
              source={{ uri: artist.image }}
              style={styles.heroImage}
              contentFit="cover"
              transition={300}
              cachePolicy="memory-disk"
            />
          ) : (
            <View style={[styles.heroImage, styles.heroFallback]} />
          )}

          {/* 10% dark overlay — keeps white text legible over busy imagery (WCAG). */}
          <View pointerEvents="none" style={styles.heroOverlay} />

          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.8)', Colors.dark.background]}
            style={styles.heroGradient}
          >
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons name="chevron-back" size={28} color="#fff" />
            </TouchableOpacity>
            <View style={styles.heroInfo}>
              <Text style={styles.artistName}>{artist.name}</Text>
              {(() => {
                const mock = getMockArtistByName(artist.name);
                const listeners = formatMonthlyListeners(mock?.monthlyListeners);
                if (listeners)
                  return (
                    <Text style={styles.followers}>
                      {listeners} monthly listeners
                    </Text>
                  );
                if (artist.genre)
                  return <Text style={styles.followers}>{artist.genre}</Text>;
                return null;
              })()}
            </View>
          </LinearGradient>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={[
              styles.followBtn,
              isFollowing(artist.id) && styles.followBtnActive,
            ]}
            onPress={() => toggleFollow(artist.id)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.followText,
                isFollowing(artist.id) && styles.followTextActive,
              ]}
            >
              {isFollowing(artist.id) ? 'Following' : 'Follow'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={{ marginLeft: 16 }}
            onPress={() => setMenuOpen(true)}
            hitSlop={8}
          >
            <Ionicons name="ellipsis-horizontal" size={26} color={Colors.dark.textSecondary} />
          </TouchableOpacity>
          <View style={{ flex: 1 }} />
          <TouchableOpacity style={{ marginRight: 16 }}>
            <Ionicons name="shuffle" size={26} color={Colors.dark.primary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.playAllBtn} onPress={handlePlayAll}>
            <Ionicons name="play" size={28} color="#000" />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Popular</Text>
          {songs.slice(0, 10).map((song, index) => (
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
                <Text style={styles.plays} numberOfLines={1}>{song.album}</Text>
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
        </View>

        <ArtistMenu visible={menuOpen} onClose={() => setMenuOpen(false)} artist={artist} />
        {albums.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Discography</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {albums.map(album => (
                <TouchableOpacity
                  key={album.id}
                  style={styles.albumCard}
                  onPress={() => router.push(`/album/${album.id}`)}
                >
                  <Image source={{ uri: album.image }} style={styles.albumImage} />
                  <Text style={styles.albumTitle} numberOfLines={1}>{album.title}</Text>
                  <Text style={styles.albumYear}>
                    {album.year ? `${album.year} - ` : ''}Album
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  center: { alignItems: 'center', justifyContent: 'center' },
  heroContainer: { height: 350, position: 'relative' },
  heroImage: { width: '100%', height: '100%', backgroundColor: '#1a1a1a' },
  heroFallback: { backgroundColor: Colors.dark.surfaceLight },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  heroGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
    paddingTop: 50,
  },
  backBtn: { padding: 8, marginLeft: 8 },
  heroInfo: { paddingHorizontal: 16, paddingBottom: 16 },
  artistName: { color: '#fff', fontSize: 42, fontWeight: 'bold' },
  followers: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  followBtn: {
    borderWidth: 1,
    borderColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 7,
  },
  followBtnActive: {
    borderColor: Colors.dark.primary,
    backgroundColor: 'transparent',
  },
  followText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  followTextActive: { color: Colors.dark.primary },
  playAllBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.dark.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 3,
  },
  section: { paddingHorizontal: 16, marginTop: 24 },
  sectionTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  songRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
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
  plays: {
    color: Colors.dark.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  likeBtn: { padding: 8 },
  duration: { color: Colors.dark.textMuted, fontSize: 12, marginLeft: 4 },
  albumCard: { width: 150, marginRight: 16 },
  albumImage: { width: 150, height: 150, borderRadius: 4, marginBottom: 8 },
  albumTitle: { color: '#fff', fontSize: 13, fontWeight: '600' },
  albumYear: {
    color: Colors.dark.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
});
