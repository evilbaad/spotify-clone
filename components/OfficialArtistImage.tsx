import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { getInitials } from '@/data/auth';
import { Colors } from '@/constants/theme';

type Shape = 'circle' | 'rounded' | 'square';

interface OfficialArtistImageProps {
  uri?: string | null;
  name: string;
  size: number;
  shape?: Shape;
  /** Fade-in milliseconds when the image loads. */
  transition?: number;
}

// Smart artist/avatar image:
//   - expo-image for caching + fade-in
//   - Falls back to a green disc with a single initial when the URL is
//     missing or the request fails.
export default function OfficialArtistImage({
  uri,
  name,
  size,
  shape = 'circle',
  transition = 250,
}: OfficialArtistImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [uri]);

  const borderRadius =
    shape === 'circle' ? size / 2 : shape === 'rounded' ? 6 : 0;

  const showImage = !!uri && !failed;
  const initial = getInitials(name);

  return (
    <View
      style={{ width: size, height: size }}
      accessibilityRole="image"
      accessibilityLabel={name}
    >
      {showImage ? (
        <Image
          source={{ uri: uri! }}
          style={{
            width: size,
            height: size,
            borderRadius,
            backgroundColor: '#222',
          }}
          contentFit="cover"
          transition={transition}
          cachePolicy="memory-disk"
          onError={() => setFailed(true)}
          recyclingKey={uri ?? name}
        />
      ) : (
        <View
          style={[
            styles.fallback,
            { width: size, height: size, borderRadius },
          ]}
        >
          <Text
            style={[
              styles.fallbackText,
              {
                fontSize: Math.max(14, Math.round(size * 0.5)),
                lineHeight: Math.max(16, Math.round(size * 0.58)),
              },
            ]}
          >
            {initial}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.dark.primary,
  },
  fallbackText: {
    color: '#000000',
    fontWeight: '900',
    textAlign: 'center',
    includeFontPadding: false,
  },
});
