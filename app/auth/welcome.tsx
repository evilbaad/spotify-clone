import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import BrandLogo from '@/components/BrandLogo';
import GoogleGIcon from '@/components/GoogleGIcon';

const SPOTIFY_GREEN = '#1DB954';

function FauxStatusBar() {
  return (
    <View style={styles.statusBar}>
      <Text style={styles.statusTime}>8:00</Text>
      <View style={styles.statusRight}>
        <Ionicons name="cellular" size={14} color="#fff" />
        <Ionicons name="wifi" size={14} color="#fff" />
        <View style={styles.batteryWrap}>
          <View style={styles.batteryBody}>
            <View style={styles.batteryFill} />
          </View>
          <View style={styles.batteryCap} />
        </View>
      </View>
    </View>
  );
}

export default function WelcomeScreen() {
  const router = useRouter();
  const { loginWithProvider, errorMessage } = useAuth();
  const [loading, setLoading] = useState<null | 'google' | 'apple'>(null);

  const handleSocial = async (provider: 'google' | 'apple') => {
    setLoading(provider);
    const res = await loginWithProvider(provider);
    setLoading(null);
    if (!res.ok && res.error) {
      Alert.alert('Sign-in failed', errorMessage(res.error));
    }
  };

  return (
    <LinearGradient
      colors={['#0E7A37', '#064D21', '#021108', '#000000']}
      locations={[0, 0.35, 0.75, 1]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={styles.root}
    >
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <FauxStatusBar />

        <View style={styles.hero}>
          <BrandLogo size={112} color={SPOTIFY_GREEN} markColor="#000" />
          <Text style={styles.headline}>Millions of songs.</Text>
          <Text style={styles.subline}>Free on mobile.</Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.primaryBtn}
            activeOpacity={0.9}
            onPress={() => router.push('/auth/signup')}
          >
            <Text style={styles.primaryText}>Sign up free</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.phoneBtn}
            activeOpacity={0.8}
            onPress={() => router.push('/auth/signup')}
          >
            <Text style={styles.phoneText}>Continue with phone number</Text>
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.socialBtn}
            activeOpacity={0.8}
            onPress={() => handleSocial('google')}
            disabled={loading !== null}
          >
            {loading === 'google' ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <View style={styles.socialIcon}>
                  <GoogleGIcon size={20} />
                </View>
                <Text style={styles.socialText}>Continue with Google</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.socialBtn}
            activeOpacity={0.8}
            onPress={() => handleSocial('apple')}
            disabled={loading !== null}
          >
            {loading === 'apple' ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <View style={styles.socialIcon}>
                  <Ionicons name="logo-apple" size={22} color="#fff" />
                </View>
                <Text style={styles.socialText}>Continue with Apple</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.logIn}
          activeOpacity={0.7}
          onPress={() => router.push('/auth/login')}
        >
          <Text style={styles.logInText}>LOG IN</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </LinearGradient>
  );
}

const SYSTEM_FONT = Platform.select({ ios: 'System', android: 'sans-serif' });
const SYSTEM_FONT_HEAVY = Platform.select({
  ios: 'System',
  android: 'sans-serif-black',
});

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1, justifyContent: 'space-between' },

  // Faux status bar at the very top of the designed screen
  statusBar: {
    height: 40,
    paddingHorizontal: 22,
    paddingTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusTime: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    fontFamily: SYSTEM_FONT,
  },
  statusRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  batteryWrap: { flexDirection: 'row', alignItems: 'center', marginLeft: 2 },
  batteryBody: {
    width: 22,
    height: 11,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: '#fff',
    padding: 1,
  },
  batteryFill: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 1,
  },
  batteryCap: {
    width: 2,
    height: 5,
    backgroundColor: '#fff',
    marginLeft: 1,
    borderRadius: 1,
  },

  // Hero: logo + headline centered in upper area
  hero: {
    alignItems: 'center',
    paddingHorizontal: 28,
    marginTop: 90,
  },
  headline: {
    marginTop: 38,
    color: '#fff',
    fontSize: 36,
    lineHeight: 42,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: -0.5,
    fontFamily: SYSTEM_FONT_HEAVY,
  },
  subline: {
    marginTop: 8,
    color: '#fff',
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.3,
    fontFamily: SYSTEM_FONT_HEAVY,
  },

  // Button stack
  actions: {
    paddingHorizontal: 20,
    gap: 14,
    marginBottom: 24,
  },
  primaryBtn: {
    backgroundColor: SPOTIFY_GREEN,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.3,
    fontFamily: SYSTEM_FONT,
  },

  // "Continue with phone number" — transparent outlined
  phoneBtn: {
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: '#7a7a7a',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  phoneText: {
    color: '#D9D9D9',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
    fontFamily: SYSTEM_FONT,
  },

  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255,255,255,0.12)',
    marginVertical: 4,
    marginHorizontal: 12,
  },

  // Google / Apple social
  socialBtn: {
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: '#7a7a7a',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    backgroundColor: 'transparent',
    position: 'relative',
  },
  socialIcon: {
    position: 'absolute',
    left: 18,
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialText: {
    color: '#D9D9D9',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
    fontFamily: SYSTEM_FONT,
  },

  // Bottom LOG IN text button
  logIn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    marginBottom: 12,
  },
  logInText: {
    color: '#E6E6E6',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 2,
    fontFamily: SYSTEM_FONT,
  },
});
