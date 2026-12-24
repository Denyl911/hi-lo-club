import '../global.css';

import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useProgress } from '../src/store';

export default function RootLayout() {
  useEffect(() => {
    void useProgress.getState().load();
  }, []);
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="welcome" />
        <Stack.Screen name="goal" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="drill" />
        <Stack.Screen name="lesson" />
        <Stack.Screen name="camino" />
        <Stack.Screen name="sistemas" />
      </Stack>
    </>
  );
}
