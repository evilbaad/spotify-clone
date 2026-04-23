import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/theme';
import PageHeader from '@/components/PageHeader';
import { useAuth } from '@/contexts/AuthContext';

export default function AddAccountScreen() {
  const router = useRouter();
  const { users, currentUser, switchToUser, logout } = useAuth();

  const others = users.filter(u => u.id !== currentUser?.id);

  const handleSwitch = async (userId: string, name: string) => {
    const res = await switchToUser(userId);
    if (res.ok) {
      Alert.alert('Switched', `You're now using ${name}'s account.`);
      router.replace('/(tabs)' as any);
    }
  };

  const goSignUp = async () => {
    // Signing into a new account = logout current + route to signup.
    await logout();
  };

  const goLogin = async () => {
    await logout();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 140 }}>
        <PageHeader title="Add Account" />

        <View style={styles.card}>
          <Ionicons name="person-add" size={40} color={Colors.dark.primary} />
          <Text style={styles.cardTitle}>Manage your accounts</Text>
          <Text style={styles.cardSub}>
            Quickly switch between accounts or add a new one.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.primary}
          onPress={goSignUp}
          activeOpacity={0.85}
        >
          <Ionicons name="person-add-outline" size={20} color="#000" />
          <Text style={styles.primaryText}>Sign up for a new account</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondary}
          onPress={goLogin}
          activeOpacity={0.8}
        >
          <Ionicons name="log-in-outline" size={20} color="#fff" />
          <Text style={styles.secondaryText}>Log in with another account</Text>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>On this device</Text>

        {currentUser && (
          <View style={[styles.accountRow, styles.activeAccountRow]}>
            <Image source={{ uri: currentUser.avatar }} style={styles.accountAvatar} />
            <View style={{ flex: 1 }}>
              <Text style={styles.accountName}>{currentUser.name}</Text>
              <Text style={styles.accountBadge}>Current account</Text>
            </View>
            <Ionicons name="checkmark-circle" size={22} color={Colors.dark.primary} />
          </View>
        )}

        {others.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="people-outline" size={28} color={Colors.dark.textSecondary} />
            <Text style={styles.emptyText}>
              No other accounts registered on this device yet.
            </Text>
          </View>
        ) : (
          others.map(u => (
            <TouchableOpacity
              key={u.id}
              style={styles.accountRow}
              activeOpacity={0.8}
              onPress={() => handleSwitch(u.id, u.name)}
            >
              <Image source={{ uri: u.avatar }} style={styles.accountAvatar} />
              <View style={{ flex: 1 }}>
                <Text style={styles.accountName}>{u.name}</Text>
                <Text style={styles.accountBadge}>Tap to switch</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={Colors.dark.textSecondary} />
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  card: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 16,
    backgroundColor: Colors.dark.surface,
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    gap: 6,
  },
  cardTitle: { color: '#fff', fontSize: 18, fontWeight: '800' },
  cardSub: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 4,
  },
  primary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: 16,
    backgroundColor: Colors.dark.primary,
    paddingVertical: 13,
    borderRadius: 30,
  },
  primaryText: { color: '#000', fontWeight: '800', fontSize: 14 },
  secondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#535353',
    paddingVertical: 12,
    borderRadius: 30,
  },
  secondaryText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  sectionTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
    paddingHorizontal: 16,
    marginTop: 28,
    marginBottom: 12,
  },
  empty: {
    marginHorizontal: 16,
    backgroundColor: Colors.dark.surface,
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    gap: 6,
  },
  emptyText: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    textAlign: 'center',
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: Colors.dark.surface,
    borderRadius: 10,
    gap: 12,
  },
  activeAccountRow: {
    borderWidth: 1,
    borderColor: Colors.dark.primary,
  },
  accountAvatar: { width: 44, height: 44, borderRadius: 22 },
  accountName: { color: '#fff', fontSize: 15, fontWeight: '700' },
  accountBadge: {
    color: Colors.dark.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
});
