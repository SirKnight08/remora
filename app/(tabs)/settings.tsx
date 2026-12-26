import { useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { Link } from 'expo-router';
import { useReminders } from '@/src/services/store';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { supabase } from '@/src/services/supabase';
import { useEffect } from 'react';
import { getPreferences, savePreferences } from '@/src/services/preferences';
import * as Speech from 'expo-speech';
import { BrandMark } from '@/src/components/BrandMark';
import { useAppTheme } from '@/src/services/appTheme';

export default function SettingsScreen() {
  const { sync, exportData, deleteAll, pendingSyncCount, lastSyncAt } = useReminders();
  const { colors, themePreference: theme, setThemePreference: changeTheme } = useAppTheme();
  const [quietHours, setQuietHours] = useState(true);
  const [offlineOnly, setOfflineOnly] = useState(true);
  const [voices, setVoices] = useState<Speech.Voice[]>([]);
  const [syncStatus, setSyncStatus] = useState('');
  const [voiceId, setVoiceId] = useState<string | null>(null);

  useEffect(() => {
    getPreferences().then((preferences) => {
      setQuietHours(preferences.quietHoursEnabled);
      setOfflineOnly(preferences.offlineOnly);
      setVoiceId(preferences.voiceId);
    });
    Speech.getAvailableVoicesAsync().then(setVoices).catch(() => setVoices([]));
  }, []);

  async function changeQuietHours(value: boolean) {
    setQuietHours(value);
    const preferences = await getPreferences();
    await savePreferences({ ...preferences, quietHoursEnabled: value });
  }

  async function changeOfflineOnly(value: boolean) {
    setOfflineOnly(value);
    const preferences = await getPreferences();
    await savePreferences({ ...preferences, offlineOnly: value });
  }

  async function syncNow() {
    const result = await sync();
    setSyncStatus(result.failed
      ? `${result.failed} change${result.failed === 1 ? '' : 's'} failed to sync`
      : result.synced
        ? `${result.synced} change${result.synced === 1 ? '' : 's'} synced`
        : 'No pending changes');
  }

  async function selectVoice(id: string) {
    setVoiceId(id);
    const preferences = await getPreferences();
    await savePreferences({ ...preferences, voiceId: id });
  }

  async function exportReminders() {
    const data = await exportData();
    if (Platform.OS === 'web') {
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'remora-export.json';
      anchor.click();
      URL.revokeObjectURL(url);
      return;
    }
    const file = new File(Paths.cache, `remora-export-${Date.now()}.json`);
    await file.write(data);
    if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(file.uri);
  }

  function confirmDelete() {
    Alert.alert(
      'Delete local data?',
      'This removes all reminders from this device. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteAll();
            if (supabase) {
              const { data } = await supabase.auth.getSession();
              const userId = data.session?.user.id;
              if (userId) {
                await supabase.functions.invoke('delete-account');
              }
            }
          },
        },
      ],
    );
  }

  return (
    <ScrollView style={[styles.page, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
      <View style={[styles.profile, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <BrandMark size={54} />
        <View><Text style={[styles.profileName, { color: colors.textStrong }]}>REMORA</Text><Text style={[styles.profileMeta, { color: colors.subtle }]}>Local companion</Text></View>
      </View>
      <Text style={[styles.section, { color: colors.subtle }]}>Experience</Text>
      <View style={[styles.card, { backgroundColor: colors.surfaceSolid }]}>
        <Setting label="Quiet hours" detail="Reduce interruptions after 10 PM" value={quietHours} onChange={changeQuietHours} colors={colors} />
        <Setting label="Offline-first mode" detail="Keep local reminders available" value={offlineOnly} onChange={changeOfflineOnly} colors={colors} />
      </View>
      <Text style={[styles.section, { color: colors.subtle }]}>Theme</Text>
      <View style={styles.themeRow}>
        {(['light', 'dark', 'system'] as const).map((value) => (
          <TouchableOpacity key={value} onPress={() => changeTheme(value)} style={[styles.themeOption, { backgroundColor: theme === value ? colors.primary : colors.surfaceSolid, borderColor: colors.border }]}>
            <Text style={[styles.themeText, { color: theme === value ? colors.primaryText : colors.muted }]}>{value}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={[styles.section, { color: colors.subtle }]}>Voice library</Text>
      <View style={[styles.statusCard, { backgroundColor: colors.surfaceMuted }]}>
        <Text style={[styles.statusTitle, { color: colors.accent }]}>{voices.length ? `${voices.length} device voices available` : 'No voice availability data yet'}</Text>
        <Text style={[styles.statusDetail, { color: colors.muted }]}>{voices.slice(0, 3).map((voice) => voice.name).join(', ')}</Text>
      </View>
      {voices.slice(0, 8).map((voice) => (
        <TouchableOpacity key={voice.identifier} onPress={() => selectVoice(voice.identifier)} style={[styles.voiceRow, { backgroundColor: voiceId === voice.identifier ? colors.accentSoft : colors.surface, borderColor: voiceId === voice.identifier ? colors.accent : colors.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.voiceName, { color: colors.textStrong }]}>{voice.name}</Text>
            <Text style={[styles.voiceMeta, { color: colors.subtle }]}>{voice.language}</Text>
          </View>
          <TouchableOpacity accessibilityRole="button" onPress={() => {
            Speech.speak(`This is ${voice.name}.`, { voice: voice.identifier, language: voice.language });
          }}><Text style={[styles.previewText, { color: colors.accent }]}>Preview</Text></TouchableOpacity>
        </TouchableOpacity>
      ))}
      <Text style={[styles.section, { color: colors.subtle }]}>Account & privacy</Text>
      <Link href={"/auth" as any} asChild><TouchableOpacity style={{ ...styles.row, backgroundColor: colors.surfaceSolid }}><Text style={[styles.rowText, { color: colors.textStrong }]}>Cloud account</Text><Text style={[styles.chevron, { color: colors.subtle }]}>›</Text></TouchableOpacity></Link>
      <TouchableOpacity style={[styles.row, { backgroundColor: colors.surfaceSolid }]} onPress={syncNow}><Text style={[styles.rowText, { color: colors.textStrong }]}>Sync now</Text><Text style={[styles.chevron, { color: colors.subtle }]}>›</Text></TouchableOpacity>
      {syncStatus ? <Text style={[styles.syncStatus, { color: colors.accent }]}>{syncStatus}</Text> : null}
      <View style={[styles.statusCard, { backgroundColor: colors.surfaceMuted }]}>
        <Text style={[styles.statusTitle, { color: colors.accent }]}>{pendingSyncCount} pending changes</Text>
        <Text style={[styles.statusDetail, { color: colors.muted }]}>{lastSyncAt ? `Last synced ${new Date(lastSyncAt).toLocaleString()}` : 'Not synced yet'}</Text>
      </View>
      <TouchableOpacity style={[styles.row, { backgroundColor: colors.surfaceSolid }]} onPress={exportReminders}><Text style={[styles.rowText, { color: colors.textStrong }]}>Export data</Text><Text style={[styles.chevron, { color: colors.subtle }]}>›</Text></TouchableOpacity>
      <Link href={"/feedback" as any} asChild><TouchableOpacity style={{ ...styles.row, backgroundColor: colors.surfaceSolid }}><Text style={[styles.rowText, { color: colors.textStrong }]}>Send feedback</Text><Text style={[styles.chevron, { color: colors.subtle }]}>›</Text></TouchableOpacity></Link>
      <TouchableOpacity style={[styles.row, { backgroundColor: colors.surfaceSolid }]} onPress={confirmDelete}><Text style={[styles.rowText, { color: colors.textStrong }]}>Delete account data</Text><Text style={[styles.chevron, { color: colors.subtle }]}>›</Text></TouchableOpacity>
      <Text style={[styles.footer, { color: colors.subtle }]}>REMORA stores reminders locally on this device. Cloud backup is available only after Supabase configuration.</Text>
    </ScrollView>
  );
}

function Setting({ label, detail, value, onChange, colors }: { label: string; detail: string; value: boolean; onChange: (value: boolean) => void; colors: ReturnType<typeof useAppTheme>['colors'] }) {
  return (
    <View style={[styles.setting, { borderBottomColor: colors.separator }]}>
      <View style={{ flex: 1 }}><Text style={[styles.settingTitle, { color: colors.textStrong }]}>{label}</Text><Text style={[styles.settingDetail, { color: colors.subtle }]}>{detail}</Text></View>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: colors.accent }} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#EEF1FF' },
  content: { padding: 22, paddingTop: 54, paddingBottom: 100 },
  title: { color: '#171827', fontSize: 30, fontWeight: '800', marginBottom: 18 },
  profile: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.88)', borderRadius: 24, padding: 16, marginBottom: 22, borderWidth: 1, borderColor: 'rgba(255,255,255,0.96)', shadowColor: '#6977B8', shadowOpacity: 0.1, shadowRadius: 14, shadowOffset: { width: 0, height: 6 } },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#7C8CF8', alignItems: 'center', justifyContent: 'center', marginRight: 13 },
  avatarText: { color: '#FFF', fontSize: 20, fontWeight: '800' },
  profileName: { color: '#272938', fontSize: 17, fontWeight: '800' },
  profileMeta: { color: '#858AA1', marginTop: 3 },
  section: { color: '#858AA1', fontSize: 12, fontWeight: '800', letterSpacing: 1, marginBottom: 8, marginTop: 4 },
  card: { backgroundColor: '#FFF', borderRadius: 20, marginBottom: 18 },
  setting: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#F0F1F7' },
  settingTitle: { color: '#272938', fontSize: 16, fontWeight: '700' },
  settingDetail: { color: '#858AA1', marginTop: 3 },
  row: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#FFF', borderRadius: 16, padding: 17, marginBottom: 8 },
  rowText: { color: '#272938', fontSize: 16, fontWeight: '700' },
  chevron: { color: '#858AA1', fontSize: 24 },
  footer: { color: '#858AA1', fontSize: 12, lineHeight: 18, marginTop: 16, textAlign: 'center' },
  statusCard: { backgroundColor: '#EEF1FF', borderRadius: 16, padding: 14, marginBottom: 8 },
  statusTitle: { color: '#5368DB', fontWeight: '800' },
  statusDetail: { color: '#737A99', marginTop: 4 },
  themeRow: { flexDirection: 'row', gap: 8, marginBottom: 18 },
  themeOption: { flex: 1, alignItems: 'center', backgroundColor: '#FFF', borderRadius: 14, paddingVertical: 12, borderWidth: 1, borderColor: '#E5E8F3' },
  themeOptionActive: { backgroundColor: '#171827', borderColor: '#171827' },
  themeText: { color: '#737A99', fontWeight: '700', textTransform: 'capitalize' },
  themeTextActive: { color: '#FFF' },
  syncStatus: { color: '#5368DB', textAlign: 'center', marginBottom: 8 },
  voiceRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.88)', borderRadius: 16, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.96)' },
  voiceRowActive: { borderColor: '#7C8CF8', backgroundColor: '#EEF1FF' },
  voiceName: { color: '#272938', fontWeight: '800' },
  voiceMeta: { color: '#858AA1', marginTop: 3 },
  previewText: { color: '#5368DB', fontWeight: '800' },
});
