import { AuthProvider, useAuth } from '@/context/AuthContext';
import { SettingsProvider } from '@/context/SettingsContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, router } from 'expo-router';
import { useEffect } from 'react';

function RootLayoutNav() {
  const { token, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    const checkLanguage = async () => {
      const savedLang = await AsyncStorage.getItem('language');
      if (!savedLang) {
        router.replace('/language-select' as any);
      } else if (token) {
        router.replace('/(tabs)');
      } else {
        router.replace('/login');
      }
    };
    checkLanguage();
  }, [token, loading]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="language-select" />
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="add-task" />
      <Stack.Screen name="settings" />
      <Stack.Screen name="feedback" />
      <Stack.Screen name="weekly-stats" />
      <Stack.Screen name="today-stats" />
      <Stack.Screen name="profile" />
      <Stack.Screen name="forgot-password" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SettingsProvider>
      <AuthProvider>
        <RootLayoutNav />
      </AuthProvider>
    </SettingsProvider>
  );
}