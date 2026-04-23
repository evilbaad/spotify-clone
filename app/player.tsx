import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Slider from '@react-native-community/slider';
import { Colors } from '@/constants/theme';
import { usePlayer } from '@/contexts/PlayerContext';
import { formatDuration } from '@/data';

const { width } = Dimensions.get('window');
const ARTWORK_SIZE = width - 64;

export default function PlayerScreen() {
  const router = useRouter();
  const {
    currentSong,
    isPlaying,
    isLoading,
    togglePlay,
    nextSong,
    prevSong,
    shuffle,
    repeat,
    toggleShuffle,
    toggleRepeat,
    progress,
    position,
    duration,
    seekTo,
    isLiked,
    toggleLike,
  } = usePlayer();

  if (!currentSong) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No song playing</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.goBack}>Go back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const currentTime = Math.floor(position);
  const totalTime = Math.floor(duration || currentSong.duration);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
          <Ionicons name="chevron-down" size={28} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerSubtitle}>PLAYING FROM</Text>
          <Text style={styles.headerTitle} numberOfLines={1}>{currentSong.album}</Text>
        </View>
        <TouchableOpacity style={styles.headerBtn}>
          <Ionicons name="ellipsis-horizontal" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Artwork */}
      <View style={styles.artworkContainer}>
        <Image source={{ uri: currentSong.image }} style={styles.artwork} />
      </View>

      {/* Song Info */}
      <View style={styles.songInfo}>
        <View style={styles.songInfoLeft}>
          <Text style={styles.songTitle} numberOfLines={1}>{currentSong.title}</Text>
          <Text style={styles.songArtist} numberOfLines={1}>{currentSong.artist}</Text>
        </View>
        <TouchableOpacity onPress={() => toggleLike(currentSong.id)}>
          <Ionicons
            name={isLiked(currentSong.id) ? 'heart' : 'heart-outline'}
            size={26}
            color={isLiked(currentSong.id) ? Colors.dark.primary : '#fff'}
          />
        </TouchableOpacity>
      </View>

      {/* Progress */}
      <View style={styles.progressContainer}>
        <Slider
          style={styles.slider}
          minimumValue={0}
          maximumValue={1}
          value={progress}
          onSlidingComplete={seekTo}
          minimumTrackTintColor="#fff"
          maximumTrackTintColor={Colors.dark.surfaceLighter}
          thumbTintColor="#fff"
        />
        <View style={styles.timeRow}>
          <Text style={styles.time}>{formatDuration(currentTime)}</Text>
          <Text style={styles.time}>{formatDuration(totalTime)}</Text>
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity onPress={toggleShuffle} style={styles.controlBtn}>
          <Ionicons
            name="shuffle"
            size={24}
            color={shuffle ? Colors.dark.primary : Colors.dark.textSecondary}
          />
        </TouchableOpacity>
        <TouchableOpacity onPress={prevSong} style={styles.controlBtn}>
          <Ionicons name="play-skip-back" size={32} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity onPress={togglePlay} style={styles.playButton} disabled={isLoading}>
          <Ionicons name={isPlaying ? 'pause' : 'play'} size={36} color="#000" />
        </TouchableOpacity>
        <TouchableOpacity onPress={nextSong} style={styles.controlBtn}>
          <Ionicons name="play-skip-forward" size={32} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity onPress={toggleRepeat} style={styles.controlBtn}>
          <Ionicons
            name={repeat === 'one' ? 'repeat' : 'repeat'}
            size={24}
            color={repeat !== 'off' ? Colors.dark.primary : Colors.dark.textSecondary}
          />
          {repeat === 'one' && <Text style={styles.repeatOne}>1</Text>}
        </TouchableOpacity>
      </View>

      {/* Bottom Actions */}
      <View style={styles.bottomActions}>
        <TouchableOpacity>
          <Ionicons name="phone-portrait-outline" size={20} color={Colors.dark.textSecondary} />
        </TouchableOpacity>
        <TouchableOpacity>
          <Ionicons name="share-outline" size={20} color={Colors.dark.textSecondary} />
        </TouchableOpacity>
        <TouchableOpacity>
          <Ionicons name="list" size={20} color={Colors.dark.textSecondary} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
    paddingHorizontal: 24,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: Colors.dark.textSecondary,
    fontSize: 18,
  },
  goBack: {
    color: Colors.dark.primary,
    fontSize: 16,
    marginTop: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  headerBtn: {
    padding: 4,
  },
  headerCenter: {
    alignItems: 'center',
    flex: 1,
  },
  headerSubtitle: {
    color: Colors.dark.textSecondary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  artworkContainer: {
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 32,
  },
  artwork: {
    width: ARTWORK_SIZE,
    height: ARTWORK_SIZE,
    borderRadius: 8,
  },
  songInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  songInfoLeft: {
    flex: 1,
    marginRight: 16,
  },
  songTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
  },
  songArtist: {
    color: Colors.dark.textSecondary,
    fontSize: 15,
    marginTop: 4,
  },
  progressContainer: {
    marginBottom: 8,
  },
  slider: {
    width: '100%',
    height: 24,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -4,
  },
  time: {
    color: Colors.dark.textSecondary,
    fontSize: 11,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 8,
  },
  controlBtn: {
    padding: 8,
    alignItems: 'center',
  },
  playButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 3,
  },
  repeatOne: {
    color: Colors.dark.primary,
    fontSize: 8,
    fontWeight: 'bold',
    position: 'absolute',
    bottom: 2,
  },
  bottomActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 40,
    marginTop: 16,
  },
});
