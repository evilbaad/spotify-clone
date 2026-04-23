import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  TouchableWithoutFeedback,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/theme';

type CreateKind = 'playlist' | 'folder' | null;

interface LibraryItem {
  id: string;
  kind: 'playlist' | 'folder';
  name: string;
  description: string;
  createdAt: string;
}

export default function CreateScreen() {
  const router = useRouter();
  const [kind, setKind] = useState<CreateKind>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [items, setItems] = useState<LibraryItem[]>([]);

  const close = () => {
    setKind(null);
    setName('');
    setDescription('');
  };

  const handleSubmit = () => {
    if (!kind) return;
    const trimmed = name.trim();
    if (!trimmed) {
      Alert.alert('Name required', `Please enter a ${kind} name.`);
      return;
    }
    const item: LibraryItem = {
      id: `${kind}-${Date.now()}`,
      kind,
      name: trimmed,
      description: description.trim(),
      createdAt: new Date().toLocaleDateString(),
    };
    setItems(prev => [item, ...prev]);
    close();
    Alert.alert(
      kind === 'playlist' ? 'Playlist created' : 'Folder created',
      `"${trimmed}" has been added to Your Library.`
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 140 }}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Create</Text>
          <Text style={styles.subtitle}>
            Build your library. Mix playlists, group them in folders.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.bigOption}
          activeOpacity={0.85}
          onPress={() => setKind('playlist')}
        >
          <View style={[styles.bigIcon, { backgroundColor: Colors.dark.primary }]}>
            <Ionicons name="musical-notes" size={28} color="#000" />
          </View>
          <View style={styles.bigInfo}>
            <Text style={styles.bigTitle}>Create Playlist</Text>
            <Text style={styles.bigDesc}>
              Start a fresh mix and add songs you love.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color={Colors.dark.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.bigOption}
          activeOpacity={0.85}
          onPress={() => setKind('folder')}
        >
          <View style={[styles.bigIcon, { backgroundColor: '#5B51D8' }]}>
            <Ionicons name="folder" size={28} color="#fff" />
          </View>
          <View style={styles.bigInfo}>
            <Text style={styles.bigTitle}>Create Folder</Text>
            <Text style={styles.bigDesc}>
              Group your playlists to keep things tidy.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color={Colors.dark.textSecondary} />
        </TouchableOpacity>

        <View style={styles.quickGrid}>
          <QuickAction
            icon="download"
            color="#1DB954"
            label="Downloads"
            onPress={() => router.push('/(tabs)/library')}
          />
          <QuickAction
            icon="heart"
            color="#5B51D8"
            label="Liked Songs"
            onPress={() => router.push('/(tabs)/library')}
          />
          <QuickAction
            icon="time"
            color="#E8A33D"
            label="Recently Played"
            onPress={() => router.push('/(tabs)')}
          />
          <QuickAction
            icon="scan-circle"
            color="#E13300"
            label="Scan a Code"
            onPress={() => Alert.alert('Scanner', 'QR scanner coming soon')}
          />
        </View>

        {items.length > 0 && (
          <View style={styles.recent}>
            <Text style={styles.recentTitle}>Recently created</Text>
            {items.map(item => (
              <View key={item.id} style={styles.recentRow}>
                <View
                  style={[
                    styles.recentIcon,
                    {
                      backgroundColor:
                        item.kind === 'playlist' ? Colors.dark.primary : '#5B51D8',
                    },
                  ]}
                >
                  <Ionicons
                    name={item.kind === 'playlist' ? 'musical-notes' : 'folder'}
                    size={22}
                    color={item.kind === 'playlist' ? '#000' : '#fff'}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.recentName}>{item.name}</Text>
                  <Text style={styles.recentMeta}>
                    {item.kind === 'playlist' ? 'Playlist' : 'Folder'} · {item.createdAt}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <Modal
        visible={kind !== null}
        animationType="slide"
        transparent
        onRequestClose={close}
      >
        <TouchableWithoutFeedback onPress={close}>
          <View style={styles.backdrop}>
            <TouchableWithoutFeedback>
              <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={styles.sheet}
              >
                <View style={styles.handle} />
                <Text style={styles.sheetTitle}>
                  {kind === 'playlist' ? 'New Playlist' : 'New Folder'}
                </Text>
                <Text style={styles.sheetSub}>
                  {kind === 'playlist'
                    ? 'Give your playlist a name to get started.'
                    : 'Group related playlists together.'}
                </Text>

                <TextInput
                  placeholder={kind === 'playlist' ? 'My Playlist #1' : 'New Folder'}
                  placeholderTextColor={Colors.dark.textMuted}
                  value={name}
                  onChangeText={setName}
                  style={styles.input}
                  autoFocus
                />
                {kind === 'playlist' && (
                  <TextInput
                    placeholder="Description (optional)"
                    placeholderTextColor={Colors.dark.textMuted}
                    value={description}
                    onChangeText={setDescription}
                    style={[styles.input, styles.inputMultiline]}
                    multiline
                  />
                )}

                <View style={styles.sheetActions}>
                  <TouchableOpacity onPress={close} style={styles.sheetCancel}>
                    <Text style={styles.sheetCancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleSubmit}
                    style={styles.sheetSubmit}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.sheetSubmitText}>Create</Text>
                  </TouchableOpacity>
                </View>
              </KeyboardAvoidingView>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeAreaView>
  );
}

function QuickAction({
  icon,
  color,
  label,
  onPress,
}: {
  icon: any;
  color: string;
  label: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.quickItem} activeOpacity={0.8} onPress={onPress}>
      <View style={[styles.quickIcon, { backgroundColor: color }]}>
        <Ionicons name={icon} size={22} color="#fff" />
      </View>
      <Text style={styles.quickLabel} numberOfLines={1}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 20 },
  title: { color: '#fff', fontSize: 28, fontWeight: '900' },
  subtitle: {
    color: Colors.dark.textSecondary,
    fontSize: 14,
    marginTop: 4,
  },
  bigOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: Colors.dark.surface,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 14,
  },
  bigIcon: {
    width: 52,
    height: 52,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bigInfo: { flex: 1 },
  bigTitle: { color: '#fff', fontSize: 16, fontWeight: '700' },
  bigDesc: { color: Colors.dark.textSecondary, fontSize: 12, marginTop: 2 },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    gap: 8,
    marginTop: 8,
  },
  quickItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.dark.surfaceLight,
    borderRadius: 8,
    overflow: 'hidden',
    flexGrow: 1,
    flexBasis: '45%',
    height: 56,
  },
  quickIcon: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: {
    color: '#fff',
    flex: 1,
    fontWeight: '700',
    fontSize: 13,
    paddingHorizontal: 8,
  },
  recent: { marginTop: 28, paddingHorizontal: 16 },
  recentTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 12,
  },
  recentIcon: {
    width: 44,
    height: 44,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recentName: { color: '#fff', fontSize: 15, fontWeight: '600' },
  recentMeta: {
    color: Colors.dark.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#1E1E1E',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    padding: 20,
    paddingBottom: 32,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#555',
    marginBottom: 14,
  },
  sheetTitle: { color: '#fff', fontSize: 20, fontWeight: '800' },
  sheetSub: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    marginTop: 4,
    marginBottom: 16,
  },
  input: {
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    color: '#fff',
    fontSize: 15,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 10,
  },
  inputMultiline: { minHeight: 70, textAlignVertical: 'top' },
  sheetActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 8,
  },
  sheetCancel: { paddingHorizontal: 18, paddingVertical: 10 },
  sheetCancelText: { color: '#fff', fontWeight: '700' },
  sheetSubmit: {
    backgroundColor: Colors.dark.primary,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 22,
  },
  sheetSubmitText: { color: '#000', fontWeight: '800' },
});
