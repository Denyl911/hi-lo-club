import '../global.css';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

// shortcut: onboarding shows on every launch until persistence lands (Fase 1).
export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="welcome" />
        <Stack.Screen name="goal" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="drill" />
        <Stack.Screen name="camino" />
        <Stack.Screen name="sistemas" />
      </Stack>
    </>
  );
}
