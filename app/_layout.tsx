import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/components/useColorScheme';
import { ReminderProvider } from '@/src/services/store';
import { getPreferences } from '@/src/services/preferences';
import { useState } from 'react';
import { router } from 'expo-router';
import * as Notifications from 'expo-notifications';
import * as Speech from 'expo-speech';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  // Ensure that reloading on `/modal` keeps a back button present.
  anchor: '(tabs)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  const systemColorScheme = useColorScheme();
  const [themePreference, setThemePreference] = useState<'light' | 'dark' | 'system'>('system');
  const [gateChecked, setGateChecked] = useState(false);

  useEffect(() => {
    getPreferences().then((preferences) => {
      setThemePreference(preferences.theme);
      if (!preferences.onboardingComplete) router.replace('/onboarding' as any);
      setGateChecked(true);
    });
    Notifications.getLastNotificationResponseAsync().then((response) => {
      const spokenText = response?.notification.request.content.data?.spokenText;
      if (typeof spokenText === 'string') Speech.speak(spokenText, { language: 'en-US' });
    }).catch(() => undefined);
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const spokenText = response.notification.request.content.data?.spokenText;
      if (typeof spokenText === 'string') Speech.speak(spokenText, { language: 'en-US' });
    });
    return () => subscription.remove();
  }, []);

  if (!gateChecked) return null;
  const colorScheme = themePreference === 'system' ? systemColorScheme : themePreference;

  return (
    <ReminderProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
          <Stack.Screen name="auth" options={{ presentation: 'modal', title: 'Cloud account' }} />
          <Stack.Screen name="feedback" options={{ presentation: 'modal', title: 'Feedback' }} />
          <Stack.Screen name="create" options={{ presentation: 'modal', title: 'Create reminder' }} />
          <Stack.Screen name="edit/[id]" options={{ presentation: 'modal', title: 'Edit reminder' }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
        </Stack>
      </ThemeProvider>
    </ReminderProvider>
  );
}
