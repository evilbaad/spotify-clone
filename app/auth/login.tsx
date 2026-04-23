import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { classifyIdentifier } from '@/data/auth';

export default function LoginScreen() {
  const router = useRouter();
  const { login, loginWithProvider, errorMessage } = useAuth();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [socialLoading, setSocialLoading] = useState<'google' | 'apple' | null>(null);
  const [touched, setTouched] = useState({ id: false, pw: false });
  const [formError, setFormError] = useState<string | null>(null);

  const idKind = useMemo(() => classifyIdentifier(identifier), [identifier]);

  const idError =
    touched.id && identifier.length > 0 && idKind === 'invalid'
      ? 'Enter a valid email or phone number.'
      : null;
  const pwError =
    touched.pw && password.length === 0 ? 'Password is required.' : null;

  const formValid = idKind !== 'invalid' && password.length > 0;

  const handleLogin = async () => {
    setTouched({ id: true, pw: true });
    if (!formValid) return;
    setSubmitting(true);
    setFormError(null);
    const res = await login({ identifier, password });
    setSubmitting(false);
    if (!res.ok && res.error) {
      setFormError(errorMessage(res.error));
      return;
    }
    router.replace('/(tabs)');
  };

  const handleSocial = async (provider: 'google' | 'apple') => {
    setSocialLoading(provider);
    const res = await loginWithProvider(provider);
    setSocialLoading(null);
    if (!res.ok && res.error) {
      Alert.alert('Sign-in failed', errorMessage(res.error));
      return;
    }
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerRow}>
            <TouchableOpacity
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/auth/welcome'))}
              hitSlop={8}
              style={{ padding: 4 }}
            >
              <Ionicons name="chevron-back" size={28} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={styles.logoRow}>
            <View style={styles.logoCircle}>
              <Ionicons name="musical-notes" size={32} color="#000" />
            </View>
            <Text style={styles.title}>Log in to Noila</Text>
          </View>

          <Text style={styles.label}>Email or phone number</Text>
          <TextInput
            value={identifier}
            onChangeText={setIdentifier}
            onBlur={() => setTouched(t => ({ ...t, id: true }))}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            placeholder="name@domain.com"
            placeholderTextColor={Colors.dark.textMuted}
            style={[styles.input, idError && styles.inputError]}
          />
          {!!idError && <Text style={styles.error}>{idError}</Text>}

          <Text style={styles.label}>Password</Text>
          <View style={[styles.pwWrap, pwError && styles.inputError]}>
            <TextInput
              value={password}
              onChangeText={setPassword}
              onBlur={() => setTouched(t => ({ ...t, pw: true }))}
              placeholder="Password"
              placeholderTextColor={Colors.dark.textMuted}
              secureTextEntry={!showPw}
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.pwInput}
            />
            <TouchableOpacity onPress={() => setShowPw(v => !v)} hitSlop={8} style={{ padding: 4 }}>
              <Ionicons
                name={showPw ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color={Colors.dark.textSecondary}
              />
            </TouchableOpacity>
          </View>
          {!!pwError && <Text style={styles.error}>{pwError}</Text>}

          {!!formError && (
            <View style={styles.banner}>
              <Ionicons name="warning-outline" size={18} color="#FF5A5F" />
              <Text style={styles.bannerText}>{formError}</Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.submit, !formValid && styles.submitDisabled]}
            onPress={handleLogin}
            disabled={submitting || !formValid}
            activeOpacity={0.85}
          >
            {submitting ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.submitText}>Log in</Text>
            )}
          </TouchableOpacity>

          <View style={styles.separator}>
            <View style={styles.sepLine} />
            <Text style={styles.sepText}>or</Text>
            <View style={styles.sepLine} />
          </View>

          <TouchableOpacity
            style={styles.social}
            onPress={() => handleSocial('google')}
            disabled={socialLoading !== null}
            activeOpacity={0.8}
          >
            {socialLoading === 'google' ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="logo-google" size={20} color="#fff" />
                <Text style={styles.socialText}>Continue with Google</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.social}
            onPress={() => handleSocial('apple')}
            disabled={socialLoading !== null}
            activeOpacity={0.8}
          >
            {socialLoading === 'apple' ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="logo-apple" size={22} color="#fff" />
                <Text style={styles.socialText}>Continue with Apple</Text>
              </>
            )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Don&apos;t have an account? </Text>
            <TouchableOpacity onPress={() => router.replace('/auth/signup')}>
              <Text style={styles.footerLink}>Sign up for Noila</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  scroll: { padding: 24, paddingBottom: 80 },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  logoRow: { alignItems: 'center', marginBottom: 28 },
  logoCircle: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: Colors.dark.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: { color: '#fff', fontSize: 26, fontWeight: '900' },
  label: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 12,
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#1E1E1E',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#2a2a2a',
    color: '#fff',
    fontSize: 15,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  inputError: { borderColor: '#FF5A5F' },
  pwWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1E1E',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#2a2a2a',
    paddingHorizontal: 14,
  },
  pwInput: { flex: 1, color: '#fff', fontSize: 15, paddingVertical: 14 },
  error: { color: '#FF5A5F', fontSize: 12, marginTop: 6 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 90, 95, 0.12)',
    borderRadius: 8,
    padding: 12,
    marginTop: 16,
    gap: 8,
  },
  bannerText: { color: '#FF5A5F', fontSize: 13, flex: 1 },
  submit: {
    backgroundColor: Colors.dark.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 30,
    marginTop: 24,
  },
  submitDisabled: { opacity: 0.55 },
  submitText: { color: '#000', fontWeight: '800', fontSize: 15, letterSpacing: 0.5 },
  separator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 22,
    gap: 12,
  },
  sepLine: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: '#2a2a2a' },
  sepText: { color: Colors.dark.textSecondary, fontSize: 12, letterSpacing: 1 },
  social: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#535353',
    gap: 10,
    marginBottom: 10,
  },
  socialText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  footerText: { color: Colors.dark.textSecondary, fontSize: 14 },
  footerLink: { color: '#fff', fontSize: 14, fontWeight: '800' },
});
