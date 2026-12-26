import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useReminders } from '@/src/services/store';
import { Link } from 'expo-router';
import { useAppTheme } from '@/src/services/appTheme';

const filters = ['Today', 'Upcoming', 'Recurring', 'Completed', 'Missed'];

export default function RemindersScreen() {
  const [filter, setFilter] = useState('Upcoming');
  const [query, setQuery] = useState('');
  const { colors } = useAppTheme();
  const { reminders, completeReminder, snoozeReminder, moveReminderTomorrow, deleteReminder, speak } = useReminders();

  const visible = reminders.filter((item) => {
    if (query && !`${item.title} ${item.category} ${item.recurrence}`.toLowerCase().includes(query.toLowerCase())) return false;
    if (filter === 'Completed') return item.status === 'completed';
    if (filter === 'Missed') return item.status === 'auto_handled';
    if (filter === 'Recurring') return item.recurrence !== 'once';
    if (filter === 'Today') return new Date(item.scheduledAt).toDateString() === new Date().toDateString();
    return item.status === 'scheduled' || item.status === 'snoozed';
  });

  return (
    <View style={[styles.page, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>Reminders</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        {filters.map((item) => (
          <TouchableOpacity key={item} onPress={() => setFilter(item)} style={[styles.filter, { backgroundColor: filter === item ? colors.primary : colors.surfaceMuted }]}>
            <Text style={[styles.filterText, { color: filter === item ? colors.primaryText : colors.muted }]}>{item}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search reminders"
        placeholderTextColor={colors.subtle}
        style={[styles.search, { backgroundColor: colors.surfaceSolid, borderColor: colors.border, color: colors.textStrong }]}
      />
      <ScrollView contentContainerStyle={styles.list}>
        {visible.length === 0 ? (
          <View style={styles.empty}><Text style={[styles.emptyTitle, { color: colors.textStrong }]}>Nothing here</Text><Text style={[styles.emptyText, { color: colors.muted }]}>Your reminders will appear as you add them.</Text></View>
        ) : visible.map((item) => (
          <View key={item.id} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Link href={{ pathname: '/edit/[id]', params: { id: item.id } } as any} asChild>
              <TouchableOpacity onPress={() => speak(item.spokenText)}>
                <Text style={[styles.cardTitle, { color: colors.textStrong }]}>{item.title}</Text>
                <Text style={[styles.cardMeta, { color: colors.subtle }]}>{new Date(item.scheduledAt).toLocaleString()} · {item.recurrence}</Text>
              </TouchableOpacity>
            </Link>
            {(item.status === 'scheduled' || item.status === 'snoozed') && (
              <View style={styles.actions}>
                <TouchableOpacity onPress={() => snoozeReminder(item.id)} style={[styles.action, { backgroundColor: colors.accentSoft }]}><Text style={[styles.actionText, { color: colors.accent }]}>Snooze</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => moveReminderTomorrow(item.id)} style={[styles.action, { backgroundColor: colors.accentSoft }]}><Text style={[styles.actionText, { color: colors.accent }]}>Tomorrow</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => completeReminder(item.id)} style={[styles.action, { backgroundColor: colors.primary }]}><Text style={[styles.doneText, { color: colors.primaryText }]}>Done</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => deleteReminder(item.id)} style={styles.iconAction}><Text style={[styles.actionText, { color: colors.accent }]}>Delete</Text></TouchableOpacity>
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#EEF1FF', paddingTop: 54 },
  title: { color: '#171827', fontSize: 30, fontWeight: '800', marginHorizontal: 22, marginBottom: 16 },
  filters: { paddingHorizontal: 22, gap: 8, paddingBottom: 14 },
  filter: { borderRadius: 18, backgroundColor: '#E9EDFA', paddingHorizontal: 14, paddingVertical: 9 },
  filterActive: { backgroundColor: '#171827' },
  filterText: { color: '#737A99', fontWeight: '700' },
  filterTextActive: { color: '#FFF' },
  search: { marginHorizontal: 22, marginBottom: 12, backgroundColor: '#FFF', borderRadius: 16, borderWidth: 1, borderColor: '#E5E8F3', paddingHorizontal: 14, paddingVertical: 11, color: '#272938' },
  list: { paddingHorizontal: 22, paddingBottom: 100 },
  card: { backgroundColor: 'rgba(255,255,255,0.88)', borderRadius: 22, padding: 18, marginBottom: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.96)', shadowColor: '#6977B8', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 5 } },
  cardTitle: { color: '#272938', fontSize: 18, fontWeight: '800' },
  cardMeta: { color: '#858AA1', marginTop: 6, textTransform: 'capitalize' },
  actions: { flexDirection: 'row', gap: 8, marginTop: 16 },
  action: { borderRadius: 14, backgroundColor: '#EEF1FF', paddingHorizontal: 13, paddingVertical: 9 },
  done: { backgroundColor: '#171827' },
  iconAction: { marginLeft: 'auto', paddingHorizontal: 8, paddingVertical: 9 },
  actionText: { color: '#5368DB', fontWeight: '700' },
  doneText: { color: '#FFF', fontWeight: '700' },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyTitle: { color: '#272938', fontSize: 20, fontWeight: '800' },
  emptyText: { color: '#858AA1', marginTop: 8, textAlign: 'center' },
});
