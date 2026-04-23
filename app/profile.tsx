import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/theme';
import PageHeader from '@/components/PageHeader';
import { useAuth } from '@/contexts/AuthContext';
import { useFollow } from '@/contexts/FollowContext';
import { getInitials } from '@/data/auth';

export default function ProfileScreen() {
  const { currentUser, updateProfile } = useAuth();
  const { followedIds } = useFollow();
  const name = currentUser?.name || 'Listener';
  const avatar = currentUser?.avatar || '';

  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(name);
  const [draftAvatar, setDraftAvatar] = useState(avatar);

  const save = async () => {
    const trimmed = draftName.trim();
    if (!trimmed) {
      Alert.alert('Name required', 'Please enter a display name.');
      return;
    }
    await updateProfile({ name: trimmed, avatar: draftAvatar.trim() || avatar });
    setEditing(false);
    Alert.alert('Profile updated', 'Your changes have been saved.');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 140 }}>
        <PageHeader title="Profile" />

        <LinearGradient
          colors={['#5B51D8', '#1DB954', Colors.dark.background]}
          style={styles.hero}
        >
          {avatar ? (
            <Image source={{ uri: avatar }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <Text style={styles.avatarInitial}>{getInitials(name)}</Text>
            </View>
          )}
          <Text style={styles.name}>{name}</Text>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{followedIds.length}</Text>
              <Text style={styles.statLabel}>Following</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statValue}>12</Text>
              <Text style={styles.statLabel}>Playlists</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statValue}>87</Text>
              <Text style={styles.statLabel}>Followers</Text>
            </View>
          </View>
        </LinearGradient>

        <TouchableOpacity
          style={styles.editBtn}
          onPress={() => {
            setDraftName(name);
            setDraftAvatar(avatar);
            setEditing(v => !v);
          }}
          activeOpacity={0.85}
        >
          <Ionicons
            name={editing ? 'close' : 'create-outline'}
            size={18}
            color="#fff"
          />
          <Text style={styles.editText}>
            {editing ? 'Cancel' : 'Edit Profile'}
          </Text>
        </TouchableOpacity>

        {editing && (
          <View style={styles.editCard}>
            <Text style={styles.label}>Display name</Text>
            <TextInput
              value={draftName}
              onChangeText={setDraftName}
              style={styles.input}
              placeholder="Your name"
              placeholderTextColor={Colors.dark.textMuted}
            />
            <Text style={styles.label}>Avatar URL</Text>
            <TextInput
              value={draftAvatar}
              onChangeText={setDraftAvatar}
              style={styles.input}
              placeholder="https://…"
              placeholderTextColor={Colors.dark.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity style={styles.saveBtn} onPress={save} activeOpacity={0.85}>
              <Text style={styles.saveText}>Save changes</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Public playlists</Text>
          <View style={styles.emptyCard}>
            <Ionicons name="musical-notes-outline" size={28} color={Colors.dark.textSecondary} />
            <Text style={styles.emptyText}>
              Playlists you make public will show up here.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  hero: {
    alignItems: 'center',
    paddingTop: 16,
    paddingBottom: 28,
    paddingHorizontal: 24,
  },
  avatar: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 4,
    borderColor: 'rgba(0,0,0,0.35)',
    marginBottom: 16,
  },
  avatarFallback: {
    backgroundColor: Colors.dark.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Sized so a single glyph dominates the 140dp hero avatar.
  // Strict #000000 against #1DB954 green for WCAG AA+ contrast.
  avatarInitial: {
    color: '#000000',
    fontWeight: '900',
    fontSize: 84,
    lineHeight: 94,
    textAlign: 'center',
    includeFontPadding: false,
  },
  name: { color: '#fff', fontSize: 26, fontWeight: '900' },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  stat: { alignItems: 'center', minWidth: 70 },
  statValue: { color: '#fff', fontSize: 18, fontWeight: '800' },
  statLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 11, marginTop: 2 },
  statDivider: {
    width: StyleSheet.hairlineWidth,
    height: 28,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginHorizontal: 14,
  },
  editBtn: {
    flexDirection: 'row',
    alignSelf: 'center',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.dark.textSecondary,
    marginTop: 16,
  },
  editText: { color: '#fff', fontWeight: '700', fontSize: 13, letterSpacing: 0.5 },
  editCard: {
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: Colors.dark.surface,
    borderRadius: 12,
    padding: 16,
  },
  label: { color: Colors.dark.textSecondary, fontSize: 12, marginBottom: 4 },
  input: {
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    color: '#fff',
    fontSize: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  saveBtn: {
    backgroundColor: Colors.dark.primary,
    alignSelf: 'flex-start',
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 22,
  },
  saveText: { color: '#000', fontWeight: '800' },
  section: { paddingHorizontal: 16, marginTop: 28 },
  sectionTitle: { color: '#fff', fontSize: 18, fontWeight: '800', marginBottom: 12 },
  emptyCard: {
    backgroundColor: Colors.dark.surface,
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    textAlign: 'center',
  },
});
