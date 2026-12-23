import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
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

export default function RootLayout() {
  return <RootLayoutNav />;
}

function RootLayoutNav() {
  const systemColorScheme = useColorScheme();
  const [themePreference, setThemePreference] = useState<'light' | 'dark' | 'system'>('system');

  useEffect(() => {
    getPreferences().then((preferences) => {
      setThemePreference(preferences.theme);
      if (!preferences.onboardingComplete) router.replace('/onboarding' as any);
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
