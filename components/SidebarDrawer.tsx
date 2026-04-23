import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
  Easing,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { getInitials } from '@/data/auth';

const { width: SCREEN_W } = Dimensions.get('window');
const DRAWER_W = Math.min(320, Math.round(SCREEN_W * 0.82));
const ANIM_DURATION = 260;

interface MenuItem {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  route: string;
}

// Note: "View Profile" is reachable by tapping the header section above.
// Keeping it out of the list avoids a redundant navigation entry.
const MENU_ITEMS: MenuItem[] = [
  { key: 'add',       label: 'Add Account',          icon: 'person-add-outline',       route: '/add-account' },
  { key: 'stats',     label: 'Listening Stats',      icon: 'stats-chart-outline',      route: '/stats' },
  { key: 'recents',   label: 'Recents',              icon: 'time-outline',             route: '/recents' },
  { key: 'updates',   label: 'Your Updates',         icon: 'notifications-outline',    route: '/updates' },
  { key: 'settings',  label: 'Settings and Privacy', icon: 'settings-outline',         route: '/settings' },
];

interface SidebarDrawerProps {
  visible: boolean;
  onClose: () => void;
}

export default function SidebarDrawer({ visible, onClose }: SidebarDrawerProps) {
  const translateX = useRef(new Animated.Value(-DRAWER_W)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;
  const router = useRouter();
  const { currentUser, logout } = useAuth();
  const name = currentUser?.name || 'Guest';
  const avatar = currentUser?.avatar || '';
  // Recomputed on every render so the avatar tracks the live user name.
  const initials = getInitials(name);
  // Keep the Modal mounted briefly after close so the slide-out plays.
  const [mounted, setMounted] = React.useState(visible);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.parallel([
        Animated.timing(translateX, {
          toValue: 0,
          duration: ANIM_DURATION,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(overlayOpacity, {
          toValue: 1,
          duration: ANIM_DURATION,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    } else if (mounted) {
      Animated.parallel([
        Animated.timing(translateX, {
          toValue: -DRAWER_W,
          duration: ANIM_DURATION,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(overlayOpacity, {
          toValue: 0,
          duration: ANIM_DURATION,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished) setMounted(false);
      });
    }
  }, [visible]);

  const handleNavigate = (route: string) => {
    onClose();
    // small delay so the drawer can start closing before the route push
    setTimeout(() => router.push(route as any), 120);
  };

  if (!mounted) return null;

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={StyleSheet.absoluteFill}>
        <Animated.View
          pointerEvents={visible ? 'auto' : 'none'}
          style={[styles.overlay, { opacity: overlayOpacity }]}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        </Animated.View>

        <Animated.View
          style={[
            styles.drawer,
            { width: DRAWER_W, transform: [{ translateX }] },
          ]}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 24 }}
          >
            <TouchableOpacity
              activeOpacity={0.75}
              style={styles.header}
              onPress={() => handleNavigate('/profile')}
              accessibilityRole="button"
              accessibilityLabel={`Open profile for ${name}`}
            >
              {avatar ? (
                <Image source={{ uri: avatar }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, styles.avatarFallback]}>
                  <Text style={styles.avatarInitial}>{initials}</Text>
                </View>
              )}
              <View style={styles.headerText}>
                <Text style={styles.name} numberOfLines={1}>{name}</Text>
                <Text style={styles.subtitle} numberOfLines={1}>View Profile</Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={Colors.dark.textSecondary}
              />
            </TouchableOpacity>

            <View style={styles.divider} />

            {MENU_ITEMS.map(item => (
              <TouchableOpacity
                key={item.key}
                style={styles.item}
                activeOpacity={0.7}
                onPress={() => handleNavigate(item.route)}
              >
                <Ionicons name={item.icon} size={22} color="#fff" style={styles.itemIcon} />
                <Text style={styles.itemText}>{item.label}</Text>
              </TouchableOpacity>
            ))}

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.item}
              activeOpacity={0.7}
              onPress={async () => {
                onClose();
                setTimeout(async () => {
                  await logout();
                }, 150);
              }}
            >
              <Ionicons
                name="log-out-outline"
                size={22}
                color="#FF5A5F"
                style={styles.itemIcon}
              />
              <Text style={[styles.itemText, { color: '#FF5A5F' }]}>Log out</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.item}
              activeOpacity={0.7}
              onPress={onClose}
            >
              <Ionicons
                name="close-circle-outline"
                size={22}
                color={Colors.dark.textSecondary}
                style={styles.itemIcon}
              />
              <Text style={[styles.itemText, { color: Colors.dark.textSecondary }]}>
                Close
              </Text>
            </TouchableOpacity>

            <Text style={styles.footer}>Noila Music · v1.0</Text>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  drawer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#181818',
    paddingTop: 56,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: '#2a2a2a',
    shadowColor: '#000',
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    gap: 14,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#333',
  },
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.dark.primary,
  },
  // Single-letter initial — sized to fill the 48dp disc substantially.
  // Strict #000000 on the #1DB954 green for max contrast (AA+).
  avatarInitial: {
    color: '#000000',
    fontWeight: '900',
    fontSize: 28,
    lineHeight: 32,
    textAlign: 'center',
    includeFontPadding: false,
  },
  headerText: { flex: 1 },
  name: { color: '#fff', fontSize: 17, fontWeight: '800' },
  subtitle: {
    color: Colors.dark.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#2a2a2a',
    marginVertical: 6,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  itemIcon: { width: 28 },
  itemText: { color: '#fff', fontSize: 15, fontWeight: '500' },
  footer: {
    color: Colors.dark.textMuted,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 18,
  },
});
