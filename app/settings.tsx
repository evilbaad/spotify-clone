import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/theme';
import PageHeader from '@/components/PageHeader';
import { useAuth } from '@/contexts/AuthContext';

type Quality = 'auto' | 'low' | 'normal' | 'high' | 'very_high';

interface SectionProps {
  title: string;
  children: React.ReactNode;
}

function Section({ title, children }: SectionProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

function SwitchRow({
  icon,
  label,
  description,
  value,
  onChange,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  description?: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={22} color="#fff" style={{ width: 28 }} />
      <View style={{ flex: 1 }}>
        <Text style={styles.rowLabel}>{label}</Text>
        {description && <Text style={styles.rowDesc}>{description}</Text>}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: '#3a3a3a', true: Colors.dark.primary }}
        thumbColor={Platform.OS === 'android' ? '#fff' : undefined}
      />
    </View>
  );
}

function NavRow({
  icon,
  label,
  value,
  onPress,
  destructive,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  onPress: () => void;
  destructive?: boolean;
}) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.75}>
      <Ionicons
        name={icon}
        size={22}
        color={destructive ? '#FF5A5F' : '#fff'}
        style={{ width: 28 }}
      />
      <Text style={[styles.rowLabel, destructive && { color: '#FF5A5F' }]}>
        {label}
      </Text>
      <View style={{ flex: 1 }} />
      {value && <Text style={styles.rowValue}>{value}</Text>}
      <Ionicons name="chevron-forward" size={18} color={Colors.dark.textSecondary} />
    </TouchableOpacity>
  );
}

export default function SettingsScreen() {
  const { currentUser, logout } = useAuth();
  const name = currentUser?.name || 'Listener';
  const router = useRouter();

  const [explicit, setExplicit] = useState(true);
  const [privateSession, setPrivateSession] = useState(false);
  const [autoplay, setAutoplay] = useState(true);
  const [crossfade, setCrossfade] = useState(false);
  const [gapless, setGapless] = useState(true);
  const [normalize, setNormalize] = useState(true);
  const [notif, setNotif] = useState(true);
  const [quality, setQuality] = useState<Quality>('high');

  const cycleQuality = () => {
    const order: Quality[] = ['auto', 'low', 'normal', 'high', 'very_high'];
    setQuality(order[(order.indexOf(quality) + 1) % order.length]);
  };

  const qualityLabel: Record<Quality, string> = {
    auto: 'Automatic',
    low: 'Low (24 kbps)',
    normal: 'Normal (96 kbps)',
    high: 'High (160 kbps)',
    very_high: 'Very High (320 kbps)',
  };

  return (
    <SafeAreaView style={styles.container}>
      <PageHeader title="Settings and Privacy" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 140 }}>
        <Section title="Account">
          <NavRow
            icon="person-outline"
            label={name}
            value="View profile"
            onPress={() => router.push('/profile' as any)}
          />
          <NavRow
            icon="diamond-outline"
            label="Premium plan"
            value="Free"
            onPress={() => router.push('/(tabs)/premium' as any)}
          />
          <NavRow
            icon="people-outline"
            label="Manage accounts"
            onPress={() => router.push('/add-account' as any)}
          />
        </Section>

        <Section title="Playback">
          <NavRow
            icon="headset-outline"
            label="Audio quality"
            value={qualityLabel[quality]}
            onPress={cycleQuality}
          />
          <SwitchRow
            icon="shuffle"
            label="Autoplay"
            description="Keep music playing when a track or queue ends"
            value={autoplay}
            onChange={setAutoplay}
          />
          <SwitchRow
            icon="swap-horizontal"
            label="Crossfade"
            description="Smoothly blend the end and start of songs"
            value={crossfade}
            onChange={setCrossfade}
          />
          <SwitchRow
            icon="musical-notes-outline"
            label="Gapless playback"
            value={gapless}
            onChange={setGapless}
          />
          <SwitchRow
            icon="stats-chart-outline"
            label="Normalize volume"
            value={normalize}
            onChange={setNormalize}
          />
        </Section>

        <Section title="Privacy">
          <SwitchRow
            icon="flame-outline"
            label="Explicit content"
            description="Allow explicit songs and podcasts"
            value={explicit}
            onChange={setExplicit}
          />
          <SwitchRow
            icon="eye-off-outline"
            label="Private session"
            description="Temporarily hide activity from friends"
            value={privateSession}
            onChange={setPrivateSession}
          />
          <NavRow
            icon="document-text-outline"
            label="Data saver"
            onPress={() => Alert.alert('Data Saver', 'Would reduce mobile data usage.')}
          />
        </Section>

        <Section title="Notifications">
          <SwitchRow
            icon="notifications-outline"
            label="Push notifications"
            value={notif}
            onChange={setNotif}
          />
          <NavRow
            icon="mail-outline"
            label="Email updates"
            onPress={() => Alert.alert('Email', 'Manage email preferences')}
          />
        </Section>

        <Section title="About">
          <NavRow
            icon="information-circle-outline"
            label="Version"
            value="1.0.0"
            onPress={() => Alert.alert('Noila Music', 'Version 1.0.0')}
          />
          <NavRow
            icon="shield-checkmark-outline"
            label="Terms & Conditions"
            onPress={() => Alert.alert('Terms', 'Redirect to terms page')}
          />
          <NavRow
            icon="lock-closed-outline"
            label="Privacy Policy"
            onPress={() => Alert.alert('Privacy', 'Redirect to privacy policy')}
          />
        </Section>

        <Section title="Session">
          <NavRow
            icon="log-out-outline"
            label="Log out"
            destructive
            onPress={() =>
              Alert.alert('Log out?', 'You will be signed out of this device.', [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Log out',
                  style: 'destructive',
                  onPress: async () => {
                    await logout();
                  },
                },
              ])
            }
          />
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  section: { marginTop: 20 },
  sectionTitle: {
    color: Colors.dark.textSecondary,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  card: {
    marginHorizontal: 16,
    backgroundColor: Colors.dark.surface,
    borderRadius: 12,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#2a2a2a',
  },
  rowLabel: { color: '#fff', fontSize: 14, fontWeight: '600' },
  rowDesc: { color: Colors.dark.textSecondary, fontSize: 12, marginTop: 2 },
  rowValue: { color: Colors.dark.textSecondary, fontSize: 12, marginRight: 8 },
});
