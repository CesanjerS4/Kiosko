import { useEffect, useState } from 'react';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { View, ActivityIndicator } from 'react-native';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { initDB } from '../src/database/schema';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [dbInitialized, setDbInitialized] = useState(false);

  useEffect(() => {
    initDB()
      .then(() => {
        setDbInitialized(true);
      })
      .catch((err) => {
        console.error(err);
        setDbInitialized(true);
      });
  }, []);

  if (!dbInitialized) {
    return (
      <View style={{ flex: 1, backgroundColor: colorScheme === 'dark' ? '#000' : '#fff', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#1976d2" />
      </View>
    );
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Transacción' }} />
        <Stack.Screen name="new-sale-modal" options={{ presentation: 'modal', title: 'Nueva Venta' }} />
        <Stack.Screen name="article-modal" options={{ presentation: 'modal', title: 'Nuevo Artículo' }} />
        <Stack.Screen name="client-modal" options={{ presentation: 'modal', title: 'Nuevo Cliente' }} />
        <Stack.Screen name="sale-modal" options={{ presentation: 'modal', title: 'Venta' }} />
        <Stack.Screen name="payment-modal" options={{ presentation: 'modal', title: 'Cobro' }} />
        <Stack.Screen name="admin" options={{ title: 'Administrador' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
