import React, { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Easing,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/theme';
import { usePlayerStore, RecentItem, RecentKind } from '@/stores/usePlayerStore';

interface RecentlyPlayedGridProps {
  /** Max tiles to render (Spotify home shows 8). */
  limit?: number;
  /** Optional seed items used when the store is still empty. */
  fallback?: RecentItem[];
  /** Force the skeleton loader on (e.g. while a parent is fetching). */
  loading?: boolean;
}

// ---- Responsive column count --------------------------------------------
// Mobile: 2 cols. Tablet: 3. Wide/web: 4. Picked from window width so it
// reacts to rotation and web resize without remounting the FlatList.
function useResponsiveColumns() {
  const { width } = useWindowDimensions();
  if (width >= 900) return 4;
  if (width >= 600) return 3;
  return 2;
}

const kindToIcon: Record<RecentKind, keyof typeof Ionicons.glyphMap> = {
  playlist: 'musical-notes',
  artist: 'person',
  album: 'albums',
  song: 'disc',
};

function kindLabel(kind: RecentKind): string {
  return kind === 'playlist'
    ? 'Playlist'
    : kind === 'artist'
    ? 'Artist'
    : kind === 'album'
    ? 'Album'
    : 'Song';
}

// ---- Card ---------------------------------------------------------------

interface CardProps {
  item: RecentItem;
  onPress: () => void;
}

const Card = React.memo(function Card({ item, onPress }: CardProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${item.title}, ${kindLabel(item.kind)}`}
      style={({ pressed }) => [
        styles.card,
        pressed && styles.cardPressed,
      ]}
    >
      {item.image ? (
        <Image
          source={{ uri: item.image }}
          style={styles.cardImage}
          contentFit="cover"
          transition={180}
          cachePolicy="memory-disk"
          recyclingKey={item.id}
        />
      ) : (
        <View style={[styles.cardImage, styles.cardImageFallback]}>
          <Ionicons
            name={kindToIcon[item.kind]}
            size={20}
            color={Colors.dark.textSecondary}
          />
        </View>
      )}
      <Text style={styles.cardTitle} numberOfLines={1}>
        {item.title}
      </Text>
    </Pressable>
  );
});

// ---- Skeleton -----------------------------------------------------------

function SkeletonCard() {
  const pulse = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(pulse, {
          toValue: 0.5,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: Platform.OS !== 'web',
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <Animated.View style={[styles.card, { opacity: pulse }]}>
      <View style={[styles.cardImage, styles.skeletonBlock]} />
      <View style={styles.skeletonLine} />
    </Animated.View>
  );
}

// ---- Grid ---------------------------------------------------------------

export default function RecentlyPlayedGrid({
  limit = 8,
  fallback = [],
  loading = false,
}: RecentlyPlayedGridProps) {
  const router = useRouter();
  const numColumns = useResponsiveColumns();

  // Subscribe with shallow compare on the slice we need.
  const recent = usePlayerStore(s => s.recentlyPlayed);
  const hydrated = usePlayerStore(s => s.hydrated);
  const hydrate = usePlayerStore(s => s.hydrate);

  useEffect(() => {
    if (!hydrated) hydrate();
  }, [hydrated, hydrate]);

  const data = useMemo(() => {
    const source = recent.length > 0 ? recent : fallback;
    return source.slice(0, limit);
  }, [recent, fallback, limit]);

  const isLoading = loading || !hydrated;

  // FlatList requires a stable key when numColumns changes.
  const listKey = `recent-${numColumns}`;

  if (isLoading) {
    const placeholders = Array.from({ length: limit }, (_, i) => ({ id: `s-${i}` }));
    return (
      <FlatList
        key={`${listKey}-skeleton`}
        data={placeholders}
        keyExtractor={p => p.id}
        numColumns={numColumns}
        scrollEnabled={false}
        columnWrapperStyle={numColumns > 1 ? styles.row : undefined}
        contentContainerStyle={styles.container}
        renderItem={() => <SkeletonCard />}
      />
    );
  }

  if (data.length === 0) return null;

  return (
    <FlatList
      key={listKey}
      data={data}
      keyExtractor={item => item.id}
      numColumns={numColumns}
      scrollEnabled={false}
      columnWrapperStyle={numColumns > 1 ? styles.row : undefined}
      contentContainerStyle={styles.container}
      initialNumToRender={limit}
      removeClippedSubviews
      renderItem={({ item }) => (
        <Card item={item} onPress={() => router.push(item.route as any)} />
      )}
    />
  );
}

// ---- Styles -------------------------------------------------------------

const CARD_HEIGHT = 56;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 8,
    gap: 8,
  },
  row: {
    gap: 8,
  },
  card: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: CARD_HEIGHT,
    backgroundColor: '#282828',
    borderRadius: 4,
    overflow: 'hidden',
    // Give the card a subtle internal drop-shadow on press (see cardPressed)
  },
  cardPressed: {
    backgroundColor: '#333333',
  },
  cardImage: {
    width: CARD_HEIGHT,
    height: CARD_HEIGHT,
    backgroundColor: '#1a1a1a',
  },
  cardImageFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    flex: 1,
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
    paddingHorizontal: 10,
  },
  skeletonBlock: {
    backgroundColor: '#2a2a2a',
  },
  skeletonLine: {
    flex: 1,
    height: 12,
    backgroundColor: '#2a2a2a',
    borderRadius: 3,
    marginHorizontal: 10,
  },
});
