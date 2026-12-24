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

export default function SettingsScreen() {
  const { sync, exportData, deleteAll, pendingSyncCount, lastSyncAt } = useReminders();
  const [quietHours, setQuietHours] = useState(true);
  const [offlineOnly, setOfflineOnly] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system');
  const [voices, setVoices] = useState<Speech.Voice[]>([]);
  const [syncStatus, setSyncStatus] = useState('');
  const [voiceId, setVoiceId] = useState<string | null>(null);

  useEffect(() => {
    getPreferences().then((preferences) => {
      setQuietHours(preferences.quietHoursEnabled);
      setOfflineOnly(preferences.offlineOnly);
      setTheme(preferences.theme);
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

  async function changeTheme(value: 'light' | 'dark' | 'system') {
    setTheme(value);
    const preferences = await getPreferences();
    await savePreferences({ ...preferences, theme: value });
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
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Settings</Text>
      <View style={styles.profile}>
        <BrandMark size={54} />
        <View><Text style={styles.profileName}>REMORA</Text><Text style={styles.profileMeta}>Local companion</Text></View>
      </View>
      <Text style={styles.section}>Experience</Text>
      <View style={styles.card}>
        <Setting label="Quiet hours" detail="Reduce interruptions after 10 PM" value={quietHours} onChange={changeQuietHours} />
        <Setting label="Offline-first mode" detail="Keep local reminders available" value={offlineOnly} onChange={changeOfflineOnly} />
      </View>
      <Text style={styles.section}>Theme</Text>
      <View style={styles.themeRow}>
        {(['light', 'dark', 'system'] as const).map((value) => (
          <TouchableOpacity key={value} onPress={() => changeTheme(value)} style={[styles.themeOption, theme === value && styles.themeOptionActive]}>
            <Text style={[styles.themeText, theme === value && styles.themeTextActive]}>{value}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={styles.section}>Voice library</Text>
      <View style={styles.statusCard}>
        <Text style={styles.statusTitle}>{voices.length ? `${voices.length} device voices available` : 'No voice availability data yet'}</Text>
        <Text style={styles.statusDetail}>{voices.slice(0, 3).map((voice) => voice.name).join(', ')}</Text>
      </View>
      {voices.slice(0, 8).map((voice) => (
        <TouchableOpacity key={voice.identifier} onPress={() => selectVoice(voice.identifier)} style={[styles.voiceRow, voiceId === voice.identifier && styles.voiceRowActive]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.voiceName}>{voice.name}</Text>
            <Text style={styles.voiceMeta}>{voice.language}</Text>
          </View>
          <TouchableOpacity onPress={() => {
            Speech.speak(`This is ${voice.name}.`, { voice: voice.identifier, language: voice.language });
          }}><Text style={styles.previewText}>Preview</Text></TouchableOpacity>
        </TouchableOpacity>
      ))}
      <Text style={styles.section}>Account & privacy</Text>
      <Link href={"/auth" as any} asChild><TouchableOpacity style={styles.row}><Text style={styles.rowText}>Cloud account</Text><Text style={styles.chevron}>›</Text></TouchableOpacity></Link>
      <TouchableOpacity style={styles.row} onPress={syncNow}><Text style={styles.rowText}>Sync now</Text><Text style={styles.chevron}>›</Text></TouchableOpacity>
      {syncStatus ? <Text style={styles.syncStatus}>{syncStatus}</Text> : null}
      <View style={styles.statusCard}>
        <Text style={styles.statusTitle}>{pendingSyncCount} pending changes</Text>
        <Text style={styles.statusDetail}>{lastSyncAt ? `Last synced ${new Date(lastSyncAt).toLocaleString()}` : 'Not synced yet'}</Text>
      </View>
      <TouchableOpacity style={styles.row} onPress={exportReminders}><Text style={styles.rowText}>Export data</Text><Text style={styles.chevron}>›</Text></TouchableOpacity>
      <Link href={"/feedback" as any} asChild><TouchableOpacity style={styles.row}><Text style={styles.rowText}>Send feedback</Text><Text style={styles.chevron}>›</Text></TouchableOpacity></Link>
      <TouchableOpacity style={styles.row} onPress={confirmDelete}><Text style={styles.rowText}>Delete account data</Text><Text style={styles.chevron}>›</Text></TouchableOpacity>
      <Text style={styles.footer}>REMORA stores reminders locally on this device. Cloud backup is available only after Supabase configuration.</Text>
    </ScrollView>
  );
}

function Setting({ label, detail, value, onChange }: { label: string; detail: string; value: boolean; onChange: (value: boolean) => void }) {
  return (
    <View style={styles.setting}>
      <View style={{ flex: 1 }}><Text style={styles.settingTitle}>{label}</Text><Text style={styles.settingDetail}>{detail}</Text></View>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: '#7C8CF8' }} />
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
