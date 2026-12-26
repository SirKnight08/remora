import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { ReminderProvider } from '@/src/services/store';
import { getPreferences } from '@/src/services/preferences';
import { router } from 'expo-router';
import * as Notifications from 'expo-notifications';
import * as Speech from 'expo-speech';
import { SpeechCaption } from '@/src/components/SpeechCaption';
import { AppThemeProvider, useAppTheme } from '@/src/services/appTheme';
import { View } from 'react-native';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  // Ensure that reloading on `/modal` keeps a back button present.
  anchor: '(tabs)',
};

export default function RootLayout() {
  return (
    <AppThemeProvider>
      <RootLayoutNav />
    </AppThemeProvider>
  );
}

function RootLayoutNav() {
  const { colorScheme, colors } = useAppTheme();

  useEffect(() => {
    getPreferences().then((preferences) => {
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

  return (
    <ReminderProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <View style={{ flex: 1, backgroundColor: colors.background }}>
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="onboarding" options={{ headerShown: false }} />
            <Stack.Screen name="auth" options={{ presentation: 'modal', title: 'Cloud account' }} />
            <Stack.Screen name="feedback" options={{ presentation: 'modal', title: 'Feedback' }} />
            <Stack.Screen name="edit/[id]" options={{ presentation: 'modal', title: 'Edit reminder' }} />
            <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
          </Stack>
          <SpeechCaption />
        </View>
      </ThemeProvider>
    </ReminderProvider>
  );
}
