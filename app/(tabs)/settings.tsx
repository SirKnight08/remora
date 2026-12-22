import { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { Link } from 'expo-router';
import { useReminders } from '@/src/services/store';

export default function SettingsScreen() {
  const { sync } = useReminders();
  const [quietHours, setQuietHours] = useState(true);
  const [offlineOnly, setOfflineOnly] = useState(true);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Settings</Text>
      <View style={styles.profile}>
        <View style={styles.avatar}><Text style={styles.avatarText}>R</Text></View>
        <View><Text style={styles.profileName}>REMORA</Text><Text style={styles.profileMeta}>Local companion</Text></View>
      </View>
      <Text style={styles.section}>Experience</Text>
      <View style={styles.card}>
        <Setting label="Quiet hours" detail="Reduce interruptions after 10 PM" value={quietHours} onChange={setQuietHours} />
        <Setting label="Offline-first mode" detail="Keep local reminders available" value={offlineOnly} onChange={setOfflineOnly} />
      </View>
      <Text style={styles.section}>Account & privacy</Text>
      <Link href={"/auth" as any} asChild><TouchableOpacity style={styles.row}><Text style={styles.rowText}>Cloud account</Text><Text style={styles.chevron}>›</Text></TouchableOpacity></Link>
      <TouchableOpacity style={styles.row} onPress={() => sync()}><Text style={styles.rowText}>Sync now</Text><Text style={styles.chevron}>›</Text></TouchableOpacity>
      <TouchableOpacity style={styles.row}><Text style={styles.rowText}>Export data</Text><Text style={styles.chevron}>›</Text></TouchableOpacity>
      <TouchableOpacity style={styles.row}><Text style={styles.rowText}>Delete account data</Text><Text style={styles.chevron}>›</Text></TouchableOpacity>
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
  page: { flex: 1, backgroundColor: '#F5F7FF' },
  content: { padding: 22, paddingTop: 54, paddingBottom: 100 },
  title: { color: '#171827', fontSize: 30, fontWeight: '800', marginBottom: 18 },
  profile: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 22, padding: 16, marginBottom: 22 },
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
});
