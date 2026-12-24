import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { savePreferences, CompanionIdentity, Preferences, defaultPreferences } from '@/src/services/preferences';
import { useReminders } from '@/src/services/store';
import { BrandMark } from '@/src/components/BrandMark';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useEffect } from 'react';

const identities: CompanionIdentity[] = ['REMORA', 'VOXA', 'SAYRA', 'SKYTIME'];

export default function OnboardingScreen() {
  const { speak } = useReminders();
  const [step, setStep] = useState(0);
  const [preferences, setPreferences] = useState<Preferences>(defaultPreferences);
  const intro = useSharedValue(0);
  const introStyle = useAnimatedStyle(() => ({
    opacity: intro.value,
    transform: [{ translateY: 18 * (1 - intro.value) }],
  }));

  useEffect(() => {
    intro.value = withTiming(1, { duration: 700 });
  }, [intro]);

  async function finish() {
    await savePreferences({ ...preferences, onboardingComplete: true });
    router.replace('/(tabs)');
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <Animated.View style={introStyle}>
      <View style={styles.progress}><View style={[styles.progressFill, { width: `${(step + 1) * 33.33}%` }]} /></View>
      {step === 0 && (
        <>
          <BrandMark size={92} identity={preferences.companion} active />
          <Text style={styles.title}>Meet your companion</Text>
          <Text style={styles.subtitle}>Choose an identity for gentle, useful reminders.</Text>
          <View style={styles.grid}>
            {identities.map((identity) => (
              <TouchableOpacity key={identity} onPress={() => setPreferences({ ...preferences, companion: identity })} style={[styles.choice, preferences.companion === identity && styles.choiceActive]}>
                <Text style={[styles.choiceText, preferences.companion === identity && styles.choiceTextActive]}>{identity}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}
      {step === 1 && (
        <>
          <Text style={styles.title}>Choose a voice style</Text>
          <Text style={styles.subtitle}>You can change this later. Previewing uses voices installed on this device.</Text>
          {(['friendly', 'concise', 'neutral', 'professional'] as const).map((style) => (
            <TouchableOpacity key={style} onPress={() => setPreferences({ ...preferences, speakingStyle: style })} style={[styles.row, preferences.speakingStyle === style && styles.rowActive]}>
              <Text style={styles.rowText}>{style}</Text>
              <TouchableOpacity onPress={() => speak(`This is a ${style} reminder from ${preferences.companion}.`)}><Text style={styles.preview}>Preview</Text></TouchableOpacity>
            </TouchableOpacity>
          ))}
        </>
      )}
      {step === 2 && (
        <>
          <Text style={styles.title}>A calm first setup</Text>
          <Text style={styles.subtitle}>REMORA keeps reminders on this device. Notifications are requested only for reminder delivery. Voice listening starts only when you explicitly activate it.</Text>
          <View style={styles.notice}>
            <Text style={styles.noticeTitle}>Background voice has limits</Text>
            <Text style={styles.noticeText}>iOS and Android may restrict speech when the app is closed. A notification will remain the reliable fallback.</Text>
          </View>
        </>
      )}
      <TouchableOpacity style={styles.primary} onPress={() => step < 2 ? setStep(step + 1) : finish()}>
        <Text style={styles.primaryText}>{step < 2 ? 'Continue' : 'Start using REMORA'}</Text>
      </TouchableOpacity>
      {step > 0 && <TouchableOpacity style={styles.secondary} onPress={() => setStep(step - 1)}><Text style={styles.secondaryText}>Back</Text></TouchableOpacity>}
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#EEF1FF' },
  content: { padding: 24, paddingTop: 70, minHeight: '100%' },
  progress: { height: 5, borderRadius: 3, backgroundColor: '#E5E8F3', marginBottom: 44, overflow: 'hidden' },
  progressFill: { height: 5, backgroundColor: '#7C8CF8', borderRadius: 3 },
  orb: { width: 76, height: 76, borderRadius: 38, backgroundColor: '#7C8CF8', alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  orbText: { color: '#FFF', fontSize: 30, fontWeight: '800' },
  title: { color: '#171827', fontSize: 32, fontWeight: '800', marginBottom: 10 },
  subtitle: { color: '#737A99', fontSize: 16, lineHeight: 24, marginBottom: 28 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  choice: { width: '48%', backgroundColor: '#FFF', borderRadius: 18, paddingVertical: 20, alignItems: 'center', borderWidth: 1, borderColor: '#E5E8F3' },
  choiceActive: { backgroundColor: '#171827', borderColor: '#171827' },
  choiceText: { color: '#737A99', fontSize: 15, fontWeight: '800' },
  choiceTextActive: { color: '#FFF' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 16, padding: 16, marginBottom: 8, borderWidth: 1, borderColor: '#E5E8F3' },
  rowActive: { borderColor: '#7C8CF8' },
  rowText: { color: '#272938', fontSize: 16, fontWeight: '700', textTransform: 'capitalize' },
  preview: { color: '#5368DB', fontWeight: '700' },
  notice: { backgroundColor: '#EEF1FF', borderRadius: 20, padding: 18 },
  noticeTitle: { color: '#5368DB', fontSize: 17, fontWeight: '800', marginBottom: 8 },
  noticeText: { color: '#737A99', lineHeight: 21 },
  primary: { marginTop: 30, backgroundColor: '#171827', borderRadius: 18, alignItems: 'center', paddingVertical: 17 },
  primaryText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  secondary: { alignItems: 'center', paddingVertical: 16 },
  secondaryText: { color: '#737A99', fontWeight: '700' },
});
