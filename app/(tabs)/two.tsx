import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useReminders } from '@/src/services/store';

export default function HistoryScreen() {
  const { reminders } = useReminders();

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <Text style={styles.title}>History</Text>
      <View style={styles.summary}>
        <View><Text style={styles.number}>{reminders.filter((item) => item.status === 'completed').length}</Text><Text style={styles.label}>Completed</Text></View>
        <View><Text style={styles.number}>{reminders.filter((item) => item.status === 'snoozed').length}</Text><Text style={styles.label}>Snoozed</Text></View>
        <View><Text style={styles.number}>{reminders.length}</Text><Text style={styles.label}>Total</Text></View>
      </View>
      {reminders.map((item) => (
        <View key={item.id} style={styles.card}>
          <View style={[styles.dot, item.status === 'completed' && styles.dotDone]} />
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardMeta}>{item.status.replace('_', ' ')} · {new Date(item.createdAt).toLocaleDateString()}</Text>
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
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 18, padding: 16, marginBottom: 10 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#AAB5FF', marginRight: 14 },
  dotDone: { backgroundColor: '#6CC99A' },
  cardTitle: { color: '#272938', fontSize: 16, fontWeight: '700' },
  cardMeta: { color: '#858AA1', marginTop: 4, textTransform: 'capitalize' },
});
