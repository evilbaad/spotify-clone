import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { usePlayer } from '@/contexts/PlayerContext';
import { Colors } from '@/constants/theme';

export default function MiniPlayer() {
  const { currentSong, isPlaying, togglePlay, isLiked, toggleLike, progress } = usePlayer();
  const router = useRouter();

  if (!currentSong) return null;

  return (
    <TouchableOpacity
      style={styles.container}
      activeOpacity={0.95}
      onPress={() => router.push('/player')}
    >
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} />
      </View>
      <View style={styles.content}>
        <Image
          source={{ uri: currentSong.image }}
          style={styles.image}
          contentFit="cover"
          transition={220}
          cachePolicy="memory-disk"
          recyclingKey={currentSong.id}
        />
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>{currentSong.title}</Text>
          <Text style={styles.artist} numberOfLines={1}>{currentSong.artist}</Text>
        </View>
        <TouchableOpacity onPress={() => toggleLike(currentSong.id)} style={styles.iconBtn}>
          <Ionicons
            name={isLiked(currentSong.id) ? 'heart' : 'heart-outline'}
            size={22}
            color={isLiked(currentSong.id) ? Colors.dark.primary : '#fff'}
          />
        </TouchableOpacity>
        <TouchableOpacity onPress={togglePlay} style={styles.iconBtn}>
          <Ionicons name={isPlaying ? 'pause' : 'play'} size={24} color="#fff" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 60,
    left: 6,
    right: 6,
    backgroundColor: Colors.dark.surfaceLight,
    borderRadius: 8,
    overflow: 'hidden',
  },
  progressBar: {
    height: 2,
    backgroundColor: Colors.dark.surfaceLighter,
  },
  progressFill: {
    height: 2,
    backgroundColor: Colors.dark.primary,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },
  image: {
    width: 40,
    height: 40,
    borderRadius: 4,
  },
  info: {
    flex: 1,
    marginLeft: 10,
  },
  title: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  artist: {
    color: Colors.dark.textSecondary,
    fontSize: 11,
    marginTop: 1,
  },
  iconBtn: {
    padding: 8,
  },
});
