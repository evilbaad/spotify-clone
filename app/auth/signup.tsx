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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { classifyIdentifier } from '@/data/auth';

export default function SignupScreen() {
  const router = useRouter();
  const { signUp, errorMessage } = useAuth();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [touched, setTouched] = useState({ id: false, pw: false, name: false });
  const [formError, setFormError] = useState<string | null>(null);

  const idKind = useMemo(() => classifyIdentifier(identifier), [identifier]);

  const idError =
    touched.id && identifier.length > 0 && idKind === 'invalid'
      ? 'Enter a valid email or phone number.'
      : null;
  const pwError =
    touched.pw && password.length > 0 && password.length < 6
      ? 'Password must be at least 6 characters.'
      : null;
  const nameError =
    touched.name && name.trim().length === 0 ? 'Name is required.' : null;

  const formValid =
    idKind !== 'invalid' && password.length >= 6 && name.trim().length > 0;

  const handleSubmit = async () => {
    setTouched({ id: true, pw: true, name: true });
    if (!formValid) return;
    setSubmitting(true);
    setFormError(null);
    const res = await signUp({ identifier, password, name });
    setSubmitting(false);
    if (!res.ok && res.error) {
      setFormError(errorMessage(res.error));
      return;
    }
    // After signup → auto login → redirect home (gate will handle redirect).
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

          <Text style={styles.title}>Sign up to{'\n'}start listening</Text>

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
          {!idError && idKind !== 'invalid' && identifier.length > 0 && (
            <Text style={styles.hint}>
              Looks good — signing up with {idKind === 'email' ? 'email' : 'phone number'}.
            </Text>
          )}

          <Text style={styles.label}>Create a password</Text>
          <View style={[styles.pwWrap, pwError && styles.inputError]}>
            <TextInput
              value={password}
              onChangeText={setPassword}
              onBlur={() => setTouched(t => ({ ...t, pw: true }))}
              placeholder="At least 6 characters"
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

          <Text style={styles.label}>What should we call you?</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            onBlur={() => setTouched(t => ({ ...t, name: true }))}
            placeholder="Display name"
            placeholderTextColor={Colors.dark.textMuted}
            style={[styles.input, nameError && styles.inputError]}
          />
          <Text style={styles.hint}>
            This is the name people will see on Noila.
          </Text>
          {!!nameError && <Text style={styles.error}>{nameError}</Text>}

          {!!formError && (
            <View style={styles.banner}>
              <Ionicons name="warning-outline" size={18} color="#FF5A5F" />
              <Text style={styles.bannerText}>{formError}</Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.submit, !formValid && styles.submitDisabled]}
            onPress={handleSubmit}
            disabled={submitting || !formValid}
            activeOpacity={0.85}
          >
            {submitting ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.submitText}>Create account</Text>
            )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.replace('/auth/login')}>
              <Text style={styles.footerLink}>Log in</Text>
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
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  title: {
    color: '#fff',
    fontSize: 30,
    fontWeight: '900',
    lineHeight: 36,
    marginBottom: 28,
  },
  label: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 16,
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
  hint: { color: Colors.dark.textSecondary, fontSize: 12, marginTop: 6 },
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
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  footerText: { color: Colors.dark.textSecondary, fontSize: 14 },
  footerLink: { color: '#fff', fontSize: 14, fontWeight: '800' },
});
