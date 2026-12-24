import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

export type CompanionIdentity = 'REMORA' | 'VOXA' | 'SAYRA' | 'SKYTIME';

export type Preferences = {
  onboardingComplete: boolean;
  companion: CompanionIdentity;
  theme: 'light' | 'dark' | 'system';
  speechRate: number;
  speakingStyle: 'friendly' | 'neutral' | 'concise' | 'professional';
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  offlineOnly: boolean;
  voiceId: string | null;
};

const KEY = 'remora.preferences';
export const defaultPreferences: Preferences = {
  onboardingComplete: false,
  companion: 'REMORA',
  theme: 'system',
  speechRate: 0.95,
  speakingStyle: 'friendly',
  quietHoursEnabled: true,
  quietHoursStart: '22:00',
  quietHoursEnd: '07:00',
  offlineOnly: true,
  voiceId: null,
};

export async function getPreferences(): Promise<Preferences> {
  if (Platform.OS === 'web') {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...defaultPreferences, ...JSON.parse(raw) } : defaultPreferences;
  }
  const raw = await SecureStore.getItemAsync(KEY);
  return raw ? { ...defaultPreferences, ...JSON.parse(raw) } : defaultPreferences;
}

export async function savePreferences(preferences: Preferences) {
  const raw = JSON.stringify(preferences);
  if (Platform.OS === 'web') {
    localStorage.setItem(KEY, raw);
    return;
  }
  await SecureStore.setItemAsync(KEY, raw);
}
