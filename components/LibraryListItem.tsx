import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import OfficialArtistImage from '@/components/OfficialArtistImage';
import { Colors } from '@/constants/theme';

type ItemKind = 'artist' | 'playlist' | 'album' | 'podcast';

interface LibraryListItemProps {
  kind: ItemKind;
  imageUri?: string | null;
  title: string;
  subtitle: string;
  /** Right-side element (e.g. follow/unfollow pill, ellipsis button). */
  right?: React.ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
}

// Unified Spotify-style row used on Library, Search results, etc.
// Artist thumbnails are always perfectly circular; everything else is
// square with a small rounded-corner radius.
function LibraryListItem({
  kind,
  imageUri,
  title,
  subtitle,
  right,
  onPress,
  onLongPress,
}: LibraryListItemProps) {
  const size = 56;
  const isArtist = kind === 'artist';

  return (
    <TouchableOpacity
      style={styles.row}
      activeOpacity={0.7}
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${subtitle}`}
    >
      {isArtist ? (
        <OfficialArtistImage
          uri={imageUri}
          name={title}
          size={size}
          shape="circle"
        />
      ) : imageUri ? (
        <Image
          source={{ uri: imageUri }}
          style={styles.square}
          contentFit="cover"
          transition={200}
          cachePolicy="memory-disk"
        />
      ) : (
        <View style={[styles.square, styles.squareFallback]}>
          <Ionicons
            name={
              kind === 'playlist'
                ? 'musical-notes'
                : kind === 'album'
                ? 'albums'
                : 'mic'
            }
            size={22}
            color={Colors.dark.textSecondary}
          />
        </View>
      )}

      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>
      </View>

      {right}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 12,
  },
  square: { width: 56, height: 56, borderRadius: 4, backgroundColor: '#222' },
  squareFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.dark.surfaceLight,
  },
  info: { flex: 1, minWidth: 0 },
  title: { color: '#fff', fontSize: 15, fontWeight: '600' },
  subtitle: { color: Colors.dark.textSecondary, fontSize: 12, marginTop: 3 },
});

export default React.memo(LibraryListItem);
