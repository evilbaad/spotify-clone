import React from 'react';
import {
  Image,
  StyleSheet,
  TouchableOpacity,
  View,
  Text,
  Pressable,
  Platform,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { getInitials } from '@/data/auth';

interface ProfileAvatarProps {
  onPress: () => void;
  size?: number;
}

export default function ProfileAvatar({ onPress, size = 30 }: ProfileAvatarProps) {
  const { currentUser } = useAuth();
  const name = currentUser?.name || '';
  const avatar = currentUser?.avatar || '';
  const radius = size / 2;
  const initial = getInitials(name); // single letter, falls back to 'W'

  const Wrapper: any = Platform.OS === 'web' ? Pressable : TouchableOpacity;

  return (
    <Wrapper
      onPress={onPress}
      activeOpacity={0.75}
      accessibilityRole="button"
      accessibilityLabel={`Open profile menu for ${name}`}
      hitSlop={6}
      style={({ pressed }: any) => [styles.btn, pressed && styles.btnPressed]}
    >
      {avatar ? (
        <Image
          source={{ uri: avatar }}
          style={{ width: size, height: size, borderRadius: radius }}
        />
      ) : (
        <View
          style={[
            styles.fallback,
            { width: size, height: size, borderRadius: radius },
          ]}
        >
          <Text
            style={[
              styles.fallbackText,
              // Scale the glyph to ~58% of the disc so it looks substantial
              // at any avatar size without clipping.
              { fontSize: Math.round(size * 0.58), lineHeight: Math.round(size * 0.66) },
            ]}
            accessibilityLabel={`${name || 'Guest'} avatar`}
          >
            {initial}
          </Text>
        </View>
      )}
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  btn: { alignItems: 'center', justifyContent: 'center' },
  btnPressed: { opacity: 0.7 },
  fallback: {
    backgroundColor: '#1DB954',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackText: {
    color: '#000000',
    fontWeight: '900',
    textAlign: 'center',
    includeFontPadding: false,
  },
});
