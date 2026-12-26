import { Link } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useReminders } from '@/src/services/store';
import { useEffect, useState } from 'react';
import { getPreferences, CompanionIdentity } from '@/src/services/preferences';
import { BrandMark } from '@/src/components/BrandMark';
import { VoiceVisualizer } from '@/src/components/VoiceVisualizer';
import { useAppTheme } from '@/src/services/appTheme';

export default function HomeScreen() {
  const { reminders, speak, stopSpeaking, isSpeaking } = useReminders();
  const { colors } = useAppTheme();
  const [companion, setCompanion] = useState<CompanionIdentity>('REMORA');
  useEffect(() => {
    getPreferences().then((preferences) => setCompanion(preferences.companion));
  }, []);
  const active = reminders.filter((item) => item.status === 'scheduled' || item.status === 'snoozed');
  const next = [...active].sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt))[0];

  return (
    <ScrollView style={[styles.page, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.kicker, { color: colors.subtle }]}>GOOD MORNING</Text>
          <Text style={[styles.title, { color: colors.text }]}>What matters next?</Text>
        </View>
        <BrandMark size={54} identity={companion} active={isSpeaking} />
      </View>

      {next ? (
        <View style={[styles.hero, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.heroLabel, { color: colors.accent }]}>NEXT REMINDER</Text>
          <Text style={[styles.heroTitle, { color: colors.text }]}>{next.title}</Text>
          <Text style={[styles.heroTime, { color: colors.muted }]}>{new Date(next.scheduledAt).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })}</Text>
          <View style={styles.voiceRow}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={isSpeaking ? 'Stop speaking' : 'Hear reminder'}
              style={[styles.speakButton, { backgroundColor: colors.accentSoft }]}
              onPress={() => isSpeaking ? stopSpeaking() : speak(next.spokenText)}>
              <Text style={[styles.speakText, { color: colors.accent }]}>{isSpeaking ? 'Stop speaking' : 'Hear reminder'}</Text>
            </TouchableOpacity>
            <VoiceVisualizer active={isSpeaking} />
          </View>
        </View>
      ) : (
        <View style={[styles.hero, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.heroLabel, { color: colors.accent }]}>TODAY</Text>
          <Text style={[styles.heroTitle, { color: colors.text }]}>Your day is clear</Text>
          <Text style={[styles.heroTime, { color: colors.muted }]}>Add a reminder when something matters.</Text>
        </View>
      )}

      {active.length > 0 && (
        <TouchableOpacity
          style={[styles.briefingCard, { backgroundColor: colors.surfaceMuted }]}
          onPress={() => speak(`Good morning. Here is your briefing. ${active.slice(0, 5).map((item) => `${item.title} at ${new Date(item.scheduledAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`).join('. ')}`)}>
          <View>
            <Text style={[styles.briefingLabel, { color: colors.accent }]}>MORNING BRIEFING</Text>
            <Text style={[styles.briefingTitle, { color: colors.textStrong }]}>Hear today at a glance</Text>
          </View>
          <Text style={[styles.briefingAction, { color: colors.accent }]}>Play</Text>
        </TouchableOpacity>
      )}

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Today</Text>
        <Text style={[styles.count, { color: colors.muted }]}>{active.length} active</Text>
      </View>

      {active.slice(0, 5).map((item) => (
        <View key={item.id} style={[styles.card, { backgroundColor: colors.surfaceSolid, borderColor: colors.border }]}>
          <View style={styles.cardMark} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.cardTitle, { color: colors.textStrong }]}>{item.title}</Text>
            <Text style={[styles.cardMeta, { color: colors.subtle }]}>{item.recurrence} · {new Date(item.scheduledAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</Text>
          </View>
        </View>
      ))}

      <Link href="/create" asChild>
        <TouchableOpacity style={{ ...styles.createButton, backgroundColor: colors.primary }}>
          <Text style={[styles.createText, { color: colors.primaryText }]}>＋  Create reminder</Text>
        </TouchableOpacity>
      </Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#EEF1FF' },
  content: { padding: 22, paddingTop: 54, paddingBottom: 100 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 },
  kicker: { color: '#737A99', fontSize: 12, fontWeight: '700', letterSpacing: 1.2 },
  title: { color: '#171827', fontSize: 28, fontWeight: '800', marginTop: 5 },
  orb: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#7C8CF8', alignItems: 'center', justifyContent: 'center' },
  orbText: { color: '#FFF', fontSize: 20, fontWeight: '800' },
  hero: { borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.88)', padding: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.96)', marginBottom: 26, shadowColor: '#6977B8', shadowOpacity: 0.12, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } },
  heroLabel: { color: '#7C8CF8', fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  heroTitle: { color: '#171827', fontSize: 24, fontWeight: '800', marginTop: 12 },
  heroTime: { color: '#737A99', fontSize: 16, marginTop: 6 },
  briefingCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#EEF1FF', borderRadius: 20, padding: 18, marginBottom: 26 },
  briefingLabel: { color: '#5368DB', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  briefingTitle: { color: '#272938', fontSize: 16, fontWeight: '800', marginTop: 5 },
  briefingAction: { color: '#5368DB', fontWeight: '800' },
  speakButton: { alignSelf: 'flex-start', marginTop: 18, backgroundColor: '#EEF1FF', borderRadius: 18, paddingHorizontal: 15, paddingVertical: 10 },
  speakText: { color: '#5368DB', fontWeight: '700' },
  voiceRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 18 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { color: '#171827', fontSize: 20, fontWeight: '800' },
  count: { color: '#737A99', fontSize: 13 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 18, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: '#EEF0F7' },
  cardMark: { width: 8, height: 38, borderRadius: 4, backgroundColor: '#AAB5FF', marginRight: 14 },
  cardTitle: { color: '#272938', fontSize: 16, fontWeight: '700' },
  cardMeta: { color: '#8A8FA5', marginTop: 4, textTransform: 'capitalize' },
  createButton: { marginTop: 16, backgroundColor: '#171827', borderRadius: 20, alignItems: 'center', paddingVertical: 17 },
  createText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
});
