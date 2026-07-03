/**
 * Root Layout - Expo Router entry point
 * Checks auth and redirects to login if not authenticated
 */
import { useEffect, useState } from 'react';
import { Stack, router, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Colors } from '../lib/colors';
import { isAuthenticated } from '../lib/auth';

export default function RootLayout() {
  const [authChecked, setAuthChecked] = useState(false);
  const segments = useSegments();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const authed = await isAuthenticated();
    const inAuthGroup = segments[0] === 'auth';

    if (!authed && !inAuthGroup) {
      router.replace('/auth/login');
    } else if (authed && inAuthGroup) {
      router.replace('/(tabs)');
    }
    setAuthChecked(true);
  };

  if (!authChecked) {
    // We could show a splash screen here
    return null;
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="auth/login" options={{ headerShown: false }} />
        <Stack.Screen name="auth/register" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="premium" options={{ headerShown: false }} />
        <Stack.Screen name="video-analysis" options={{ headerShown: false }} />
        <Stack.Screen name="pick-up-games" options={{ headerShown: false }} />
        <Stack.Screen name="shop" options={{ headerShown: false, presentation: 'modal' }} />
        <Stack.Screen name="ai-coach" options={{ headerShown: false }} />
      </Stack>
    </SafeAreaProvider>
  );
}