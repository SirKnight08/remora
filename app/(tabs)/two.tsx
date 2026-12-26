import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useReminders } from '@/src/services/store';
import { useAppTheme } from '@/src/services/appTheme';

export default function HistoryScreen() {
  const { reminders } = useReminders();
  const { colors } = useAppTheme();

  return (
    <ScrollView style={[styles.page, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>History</Text>
      <View style={[styles.summary, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View><Text style={[styles.number, { color: colors.text }]}>{reminders.filter((item) => item.status === 'completed').length}</Text><Text style={[styles.label, { color: colors.subtle }]}>Completed</Text></View>
        <View><Text style={[styles.number, { color: colors.text }]}>{reminders.filter((item) => item.status === 'snoozed').length}</Text><Text style={[styles.label, { color: colors.subtle }]}>Snoozed</Text></View>
        <View><Text style={[styles.number, { color: colors.text }]}>{reminders.length}</Text><Text style={[styles.label, { color: colors.subtle }]}>Total</Text></View>
      </View>
      {reminders.map((item) => (
        <View key={item.id} style={[styles.card, { backgroundColor: colors.surfaceSolid, borderColor: colors.border }]}>
          <View style={[styles.dot, item.status === 'completed' && styles.dotDone]} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.cardTitle, { color: colors.textStrong }]}>{item.title}</Text>
            <Text style={[styles.cardMeta, { color: colors.subtle }]}>{item.status.replace('_', ' ')} · {new Date(item.createdAt).toLocaleDateString()}</Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#EEF1FF' },
  content: { padding: 22, paddingTop: 54, paddingBottom: 100 },
  title: { color: '#171827', fontSize: 30, fontWeight: '800', marginBottom: 18 },
  summary: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: 'rgba(255,255,255,0.88)', borderRadius: 24, paddingVertical: 20, marginBottom: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.96)', shadowColor: '#6977B8', shadowOpacity: 0.1, shadowRadius: 14, shadowOffset: { width: 0, height: 6 } },
  number: { color: '#171827', fontSize: 22, fontWeight: '800', textAlign: 'center' },
  label: { color: '#858AA1', marginTop: 4, textAlign: 'center' },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 18, padding: 16, marginBottom: 10, borderWidth: 1 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#AAB5FF', marginRight: 14 },
  dotDone: { backgroundColor: '#6CC99A' },
  cardTitle: { color: '#272938', fontSize: 16, fontWeight: '700' },
  cardMeta: { color: '#858AA1', marginTop: 4, textTransform: 'capitalize' },
});
