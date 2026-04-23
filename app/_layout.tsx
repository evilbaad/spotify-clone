import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import 'react-native-reanimated';
import { PlayerProvider } from '@/contexts/PlayerContext';
import { FollowProvider } from '@/contexts/FollowContext';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { Colors } from '@/constants/theme';

function AuthGate({ children }: { children: React.ReactNode }) {
  const { hydrated, isAuthenticated } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  // Warm the Zustand recently-played store from disk once at boot.
  useEffect(() => {
    usePlayerStore.getState().hydrate();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const inAuthGroup = segments[0] === 'auth';
    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/auth/welcome');
    } else if (isAuthenticated && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [hydrated, isAuthenticated, segments, router]);

  if (!hydrated) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: Colors.dark.background,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator color={Colors.dark.primary} size="large" />
      </View>
    );
  }
  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <FollowProvider>
        <PlayerProvider>
          <AuthGate>
            <Stack
              screenOptions={{
                headerStyle: { backgroundColor: '#121212' },
                headerTintColor: '#fff',
                contentStyle: { backgroundColor: '#121212' },
                animation: 'slide_from_right',
              }}
            >
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="auth" options={{ headerShown: false, animation: 'fade' }} />
              <Stack.Screen
                name="player"
                options={{
                  presentation: 'modal',
                  headerShown: false,
                  animation: 'slide_from_bottom',
                }}
              />
              <Stack.Screen name="playlist/[id]" options={{ headerShown: false }} />
              <Stack.Screen name="album/[id]" options={{ headerShown: false }} />
              <Stack.Screen name="artist/[id]" options={{ headerShown: false }} />
              <Stack.Screen name="category/[id]" options={{ headerShown: false }} />
              <Stack.Screen name="profile" options={{ headerShown: false }} />
              <Stack.Screen name="add-account" options={{ headerShown: false }} />
              <Stack.Screen name="stats" options={{ headerShown: false }} />
              <Stack.Screen name="recents" options={{ headerShown: false }} />
              <Stack.Screen name="updates" options={{ headerShown: false }} />
              <Stack.Screen name="settings" options={{ headerShown: false }} />
            </Stack>
          </AuthGate>
          <StatusBar style="light" />
        </PlayerProvider>
      </FollowProvider>
    </AuthProvider>
  );
}
