import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/theme';
import { categories, Song } from '@/data';
import { searchSongs, searchArtists, searchAlbums, ApiArtist, ApiAlbum } from '@/services/itunes';
import { usePlayer } from '@/contexts/PlayerContext';
import ArtistMenu from '@/components/ArtistMenu';
import LibraryListItem from '@/components/LibraryListItem';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [songs, setSongs] = useState<Song[]>([]);
  const [artists, setArtists] = useState<ApiArtist[]>([]);
  const [albums, setAlbums] = useState<ApiAlbum[]>([]);
  const [loading, setLoading] = useState(false);
  const [menuArtist, setMenuArtist] = useState<ApiArtist | null>(null);
  const router = useRouter();
  const { playSong } = usePlayer();

  useEffect(() => {
    if (query.trim().length === 0) {
      setSongs([]);
      setArtists([]);
      setAlbums([]);
      return;
    }
    const handle = setTimeout(async () => {
      setLoading(true);
      try {
        const [s, a, al] = await Promise.all([
          searchSongs(query, 15),
          searchArtists(query, 6),
          searchAlbums(query, 8),
        ]);
        setSongs(s);
        setArtists(a);
        setAlbums(al);
      } catch (e) {
        console.warn('Search error', e);
      } finally {
        setLoading(false);
      }
    }, 350);
    return () => clearTimeout(handle);
  }, [query]);

  const hasResults = songs.length > 0 || artists.length > 0 || albums.length > 0;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        <Text style={styles.title}>Search</Text>

        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#121212" />
          <TextInput
            style={styles.searchInput}
            placeholder="What do you want to listen to?"
            placeholderTextColor="#535353"
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
            autoCapitalize="none"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close" size={20} color="#121212" />
            </TouchableOpacity>
          )}
        </View>

        {query.length > 0 ? (
          loading && !hasResults ? (
            <ActivityIndicator color={Colors.dark.primary} style={{ marginTop: 40 }} />
          ) : hasResults ? (
            <View style={styles.results}>
              {artists.length > 0 && (
                <View style={styles.resultSection}>
                  <Text style={styles.resultSectionTitle}>Artists</Text>
                  {artists.map(artist => (
                    <LibraryListItem
                      key={artist.id}
                      kind="artist"
                      imageUri={artist.image || null}
                      title={artist.name}
                      subtitle="Artist"
                      onPress={() =>
                        router.push(`/artist/${artist.id}?name=${encodeURIComponent(artist.name)}`)
                      }
                      right={
                        <TouchableOpacity
                          hitSlop={12}
                          onPress={() => setMenuArtist(artist)}
                          style={{ padding: 4 }}
                        >
                          <Ionicons
                            name="ellipsis-horizontal"
                            size={22}
                            color={Colors.dark.textSecondary}
                          />
                        </TouchableOpacity>
                      }
                    />
                  ))}
                </View>
              )}

              {songs.length > 0 && (
                <View style={styles.resultSection}>
                  <Text style={styles.resultSectionTitle}>Songs</Text>
                  {songs.map(song => (
                    <TouchableOpacity
                      key={song.id}
                      style={styles.resultRow}
                      onPress={() => playSong(song, songs)}
                    >
                      <Image source={{ uri: song.image }} style={styles.resultImage} />
                      <View style={styles.resultInfo}>
                        <Text style={styles.resultTitle} numberOfLines={1}>{song.title}</Text>
                        <Text style={styles.resultSubtitle} numberOfLines={1}>
                          Song - {song.artist}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {albums.length > 0 && (
                <View style={styles.resultSection}>
                  <Text style={styles.resultSectionTitle}>Albums</Text>
                  {albums.map(album => (
                    <TouchableOpacity
                      key={album.id}
                      style={styles.resultRow}
                      onPress={() => router.push(`/album/${album.id}`)}
                    >
                      <Image source={{ uri: album.image }} style={styles.resultImage} />
                      <View style={styles.resultInfo}>
                        <Text style={styles.resultTitle} numberOfLines={1}>{album.title}</Text>
                        <Text style={styles.resultSubtitle} numberOfLines={1}>
                          Album - {album.artist}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          ) : (
            <View style={styles.noResults}>
              <Text style={styles.noResultsText}>No results found for &quot;{query}&quot;</Text>
            </View>
          )
        ) : (
          <View style={styles.categoriesSection}>
            <Text style={styles.sectionTitle}>Browse all</Text>
            <View style={styles.categoriesGrid}>
              {categories.map(cat => (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.categoryCard, { backgroundColor: cat.color }]}
                  onPress={() => router.push(`/category/${cat.id}` as any)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.categoryTitle}>{cat.title}</Text>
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  title: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 4,
    marginHorizontal: 16,
    paddingHorizontal: 12,
    height: 46,
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    color: '#121212',
    fontSize: 15,
    fontWeight: '500',
    marginLeft: 8,
  },
  categoriesSection: { paddingHorizontal: 16 },
  sectionTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  categoriesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  categoryCard: {
    height: 100,
    borderRadius: 8,
    padding: 16,
    overflow: 'hidden',
    flexGrow: 1,
    flexBasis: '44%',
  },
  categoryTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  results: { paddingHorizontal: 16 },
  resultSection: { marginBottom: 24 },
  resultSectionTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  resultRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  resultImage: { width: 48, height: 48, borderRadius: 4 },
  resultArtistImage: { width: 48, height: 48, borderRadius: 24 },
  resultInfo: { flex: 1, marginLeft: 12 },
  resultTitle: { color: '#fff', fontSize: 15, fontWeight: '500' },
  resultSubtitle: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  noResults: { alignItems: 'center', paddingTop: 40 },
  noResultsText: { color: Colors.dark.textSecondary, fontSize: 16 },
});
