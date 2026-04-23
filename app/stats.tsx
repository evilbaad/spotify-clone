import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/theme';
import PageHeader from '@/components/PageHeader';
import { featuredArtists, playlistSeeds } from '@/data';

type Range = '4w' | '6m' | 'year';

const ranges: { key: Range; label: string }[] = [
  { key: '4w', label: 'Last 4 weeks' },
  { key: '6m', label: 'Last 6 months' },
  { key: 'year', label: 'All time' },
];

const mockTopSongs = [
  { id: 's1', title: 'Blinding Lights', artist: 'The Weeknd', plays: 184, image: 'https://i.scdn.co/image/ab67616d0000b2738863bc11d2aa12b54f5aeb36' },
  { id: 's2', title: 'As It Was', artist: 'Harry Styles', plays: 142, image: 'https://i.scdn.co/image/ab67616d0000b2732e8ed79e177ff6011076f5f0' },
  { id: 's3', title: 'Anti-Hero', artist: 'Taylor Swift', plays: 128, image: 'https://i.scdn.co/image/ab67616d0000b273bb54dde68cd23e2a268ae0f5' },
  { id: 's4', title: 'Flowers', artist: 'Miley Cyrus', plays: 119, image: 'https://i.scdn.co/image/ab67616d0000b273f429549123dbe8552764ba1d' },
  { id: 's5', title: 'Bad Habit', artist: 'Steve Lacy', plays: 104, image: 'https://i.scdn.co/image/ab67616d0000b273f19e52c2d3cfd3b42b1de7e8' },
];

const mockGenres = [
  { name: 'Pop', percent: 34, color: '#1DB954' },
  { name: 'Hip-Hop', percent: 22, color: '#E8A33D' },
  { name: 'Indie', percent: 15, color: '#8C67AC' },
  { name: 'R&B', percent: 13, color: '#E13300' },
  { name: 'Electronic', percent: 9, color: '#0D73EC' },
  { name: 'Rock', percent: 7, color: '#E61E32' },
];

export default function StatsScreen() {
  const [range, setRange] = useState<Range>('4w');
  const router = useRouter();

  const totalMinutes = range === '4w' ? 1284 : range === '6m' ? 9412 : 18247;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 140 }}>
        <PageHeader title="Listening Stats" />

        <View style={styles.rangeRow}>
          {ranges.map(r => (
            <TouchableOpacity
              key={r.key}
              onPress={() => setRange(r.key)}
              style={[styles.rangeChip, range === r.key && styles.rangeChipActive]}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.rangeText,
                  range === r.key && styles.rangeTextActive,
                ]}
              >
                {r.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.bigStatCard}>
          <Text style={styles.bigStatLabel}>Total listening time</Text>
          <Text style={styles.bigStatValue}>
            {totalMinutes.toLocaleString()} <Text style={styles.bigStatUnit}>min</Text>
          </Text>
          <Text style={styles.bigStatHint}>
            That&apos;s about {Math.round(totalMinutes / 60)} hours of music.
          </Text>
        </View>

        <View style={styles.summaryRow}>
          <StatTile icon="musical-notes" value="312" label="Songs played" color="#1DB954" />
          <StatTile icon="people" value="48" label="Artists" color="#E8A33D" />
          <StatTile icon="albums" value="72" label="Albums" color="#5B51D8" />
        </View>

        <Text style={styles.sectionTitle}>Top artists</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {featuredArtists.slice(0, 6).map((a, i) => (
            <TouchableOpacity
              key={a.name}
              style={styles.topArtistCard}
              onPress={() =>
                router.push(`/artist/${encodeURIComponent(a.name)}?name=${encodeURIComponent(a.name)}` as any)
              }
              activeOpacity={0.85}
            >
              <View style={styles.rankBadge}>
                <Text style={styles.rankText}>{i + 1}</Text>
              </View>
              <Image source={{ uri: a.image }} style={styles.topArtistImg} />
              <Text style={styles.topArtistName} numberOfLines={1}>{a.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.sectionTitle}>Top songs</Text>
        {mockTopSongs.map((song, i) => (
          <View key={song.id} style={styles.songRow}>
            <Text style={styles.songIndex}>{i + 1}</Text>
            <Image source={{ uri: song.image }} style={styles.songImg} />
            <View style={{ flex: 1 }}>
              <Text style={styles.songTitle} numberOfLines={1}>{song.title}</Text>
              <Text style={styles.songArtist} numberOfLines={1}>{song.artist}</Text>
            </View>
            <Text style={styles.songPlays}>{song.plays} plays</Text>
          </View>
        ))}

        <Text style={styles.sectionTitle}>Top genres</Text>
        <View style={styles.genreCard}>
          {mockGenres.map(g => (
            <View key={g.name} style={styles.genreRow}>
              <View style={styles.genreLabelRow}>
                <View style={[styles.genreDot, { backgroundColor: g.color }]} />
                <Text style={styles.genreName}>{g.name}</Text>
                <Text style={styles.genrePct}>{g.percent}%</Text>
              </View>
              <View style={styles.genreBarTrack}>
                <View
                  style={[
                    styles.genreBarFill,
                    { width: `${g.percent * 2.5}%`, backgroundColor: g.color },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Top playlists</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {playlistSeeds.slice(0, 6).map(p => (
            <TouchableOpacity
              key={p.id}
              style={styles.playlistCard}
              activeOpacity={0.85}
              onPress={() => router.push(`/playlist/${p.id}` as any)}
            >
              <Image source={{ uri: p.image }} style={styles.playlistImg} />
              <Text style={styles.playlistTitle} numberOfLines={1}>{p.title}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatTile({
  icon,
  value,
  label,
  color,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  value: string;
  label: string;
  color: string;
}) {
  return (
    <View style={styles.tile}>
      <View style={[styles.tileIcon, { backgroundColor: color + '22' }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={styles.tileValue}>{value}</Text>
      <Text style={styles.tileLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  rangeRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 12,
  },
  rangeChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.dark.surfaceLight,
  },
  rangeChipActive: { backgroundColor: Colors.dark.primary },
  rangeText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  rangeTextActive: { color: '#000', fontWeight: '800' },
  bigStatCard: {
    marginHorizontal: 16,
    backgroundColor: Colors.dark.surface,
    borderRadius: 12,
    padding: 20,
  },
  bigStatLabel: { color: Colors.dark.textSecondary, fontSize: 12 },
  bigStatValue: { color: '#fff', fontSize: 36, fontWeight: '900', marginTop: 4 },
  bigStatUnit: { fontSize: 16, color: Colors.dark.textSecondary, fontWeight: '700' },
  bigStatHint: {
    color: Colors.dark.textSecondary,
    fontSize: 12,
    marginTop: 6,
  },
  summaryRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: 12,
    gap: 10,
  },
  tile: {
    flex: 1,
    backgroundColor: Colors.dark.surface,
    borderRadius: 10,
    padding: 12,
  },
  tileIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  tileValue: { color: '#fff', fontSize: 20, fontWeight: '800' },
  tileLabel: { color: Colors.dark.textSecondary, fontSize: 11, marginTop: 2 },
  sectionTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
    paddingHorizontal: 16,
    marginTop: 28,
    marginBottom: 12,
  },
  topArtistCard: {
    marginLeft: 16,
    width: 120,
    alignItems: 'center',
  },
  rankBadge: {
    position: 'absolute',
    top: -4,
    left: -4,
    zIndex: 2,
    backgroundColor: Colors.dark.primary,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  rankText: { color: '#000', fontWeight: '900', fontSize: 12 },
  topArtistImg: { width: 100, height: 100, borderRadius: 50, marginBottom: 8 },
  topArtistName: { color: '#fff', fontSize: 13, fontWeight: '600' },
  songRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 12,
  },
  songIndex: {
    width: 22,
    textAlign: 'center',
    color: Colors.dark.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  songImg: { width: 48, height: 48, borderRadius: 4 },
  songTitle: { color: '#fff', fontSize: 14, fontWeight: '600' },
  songArtist: { color: Colors.dark.textSecondary, fontSize: 12, marginTop: 2 },
  songPlays: { color: Colors.dark.textSecondary, fontSize: 11 },
  genreCard: {
    marginHorizontal: 16,
    backgroundColor: Colors.dark.surface,
    borderRadius: 12,
    padding: 16,
    gap: 14,
  },
  genreRow: { gap: 6 },
  genreLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  genreDot: { width: 10, height: 10, borderRadius: 5 },
  genreName: { color: '#fff', fontSize: 13, fontWeight: '600', flex: 1 },
  genrePct: { color: Colors.dark.textSecondary, fontSize: 12, fontWeight: '700' },
  genreBarTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#2a2a2a',
    overflow: 'hidden',
  },
  genreBarFill: { height: 6, borderRadius: 3 },
  playlistCard: { marginLeft: 16, width: 130 },
  playlistImg: { width: 130, height: 130, borderRadius: 6, marginBottom: 6 },
  playlistTitle: { color: '#fff', fontSize: 13, fontWeight: '600' },
});
