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

type UpdateKind = 'release' | 'follow' | 'playlist' | 'concert';

interface Update {
  id: string;
  kind: UpdateKind;
  title: string;
  subtitle: string;
  time: string;
  image: string;
  unread?: boolean;
}

const MOCK_UPDATES: Update[] = [
  {
    id: 'u1',
    kind: 'release',
    title: 'The Weeknd released a new album',
    subtitle: 'Hurry Up Tomorrow · 22 tracks',
    time: '2h',
    image: 'https://i.scdn.co/image/ab6761610000e5eb9e528993a2820267b97f6aae',
    unread: true,
  },
  {
    id: 'u2',
    kind: 'playlist',
    title: 'Your Discover Weekly is updated',
    subtitle: '30 new songs picked for you',
    time: '6h',
    image: 'https://i.scdn.co/image/ab67706f000000035ea7a13ac4e0b6f31f3d5fa1',
    unread: true,
  },
  {
    id: 'u3',
    kind: 'follow',
    title: 'Drake just followed you back',
    subtitle: 'Say hi on their profile',
    time: '1d',
    image: 'https://i.scdn.co/image/ab6761610000e5eb4293385d324db8558179afd9',
  },
  {
    id: 'u4',
    kind: 'release',
    title: 'New single from Taylor Swift',
    subtitle: 'Fortnight (feat. Post Malone)',
    time: '2d',
    image: 'https://i.scdn.co/image/ab6761610000e5eb5a00969a4698c3132a15fbb0',
  },
  {
    id: 'u5',
    kind: 'concert',
    title: 'Billie Eilish is playing near you',
    subtitle: 'Madison Square Garden · June 14',
    time: '3d',
    image: 'https://i.scdn.co/image/ab6761610000e5ebd8b9980db67272cb4d2c3daf',
  },
  {
    id: 'u6',
    kind: 'playlist',
    title: 'RapCaviar has new songs',
    subtitle: '5 new songs added · 3h ago',
    time: '4d',
    image: 'https://picsum.photos/seed/rapcaviar/400/400',
  },
];

const filters: { key: UpdateKind | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'release', label: 'Releases' },
  { key: 'playlist', label: 'Playlists' },
  { key: 'follow', label: 'Follows' },
  { key: 'concert', label: 'Concerts' },
];

const icons: Record<UpdateKind, keyof typeof Ionicons.glyphMap> = {
  release: 'musical-notes',
  follow: 'person-add',
  playlist: 'list',
  concert: 'ticket',
};

export default function UpdatesScreen() {
  const [filter, setFilter] = useState<UpdateKind | 'all'>('all');
  const [items, setItems] = useState<Update[]>(MOCK_UPDATES);
  const router = useRouter();

  const visible =
    filter === 'all' ? items : items.filter(i => i.kind === filter);

  const markAllRead = () => {
    setItems(prev => prev.map(i => ({ ...i, unread: false })));
  };

  return (
    <SafeAreaView style={styles.container}>
      <PageHeader
        title="Your Updates"
        right={
          <TouchableOpacity onPress={markAllRead} hitSlop={8} style={{ padding: 6 }}>
            <Ionicons name="checkmark-done" size={22} color={Colors.dark.textSecondary} />
          </TouchableOpacity>
        }
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 140 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {filters.map(f => (
            <TouchableOpacity
              key={f.key}
              onPress={() => setFilter(f.key)}
              style={[styles.chip, filter === f.key && styles.chipActive]}
              activeOpacity={0.7}
            >
              <Text
                style={[styles.chipText, filter === f.key && styles.chipTextActive]}
              >
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {visible.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="notifications-off-outline" size={32} color={Colors.dark.textSecondary} />
            <Text style={styles.emptyText}>Nothing here yet.</Text>
          </View>
        )}

        {visible.map(u => (
          <TouchableOpacity
            key={u.id}
            style={styles.row}
            activeOpacity={0.8}
            onPress={() => {
              setItems(prev =>
                prev.map(i => (i.id === u.id ? { ...i, unread: false } : i))
              );
              if (u.kind === 'playlist') router.push('/(tabs)/library');
            }}
          >
            <View style={styles.imgWrap}>
              <Image source={{ uri: u.image }} style={styles.img} />
              <View style={styles.kindBadge}>
                <Ionicons name={icons[u.kind]} size={10} color="#000" />
              </View>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.title} numberOfLines={2}>{u.title}</Text>
              <Text style={styles.subtitle} numberOfLines={1}>{u.subtitle}</Text>
            </View>
            <View style={styles.meta}>
              <Text style={styles.time}>{u.time}</Text>
              {u.unread && <View style={styles.unreadDot} />}
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  filterRow: { paddingHorizontal: 16, gap: 8, paddingVertical: 12 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.dark.surfaceLight,
  },
  chipActive: { backgroundColor: Colors.dark.primary },
  chipText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  chipTextActive: { color: '#000', fontWeight: '800' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  imgWrap: { position: 'relative' },
  img: { width: 52, height: 52, borderRadius: 6 },
  kindBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: Colors.dark.primary,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.dark.background,
  },
  title: { color: '#fff', fontSize: 14, fontWeight: '700' },
  subtitle: { color: Colors.dark.textSecondary, fontSize: 12, marginTop: 3 },
  meta: { alignItems: 'flex-end', gap: 6 },
  time: { color: Colors.dark.textMuted, fontSize: 11 },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.dark.primary,
  },
  empty: {
    marginHorizontal: 16,
    backgroundColor: Colors.dark.surface,
    borderRadius: 10,
    padding: 28,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: { color: Colors.dark.textSecondary, fontSize: 13 },
});
