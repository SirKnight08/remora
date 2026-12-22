import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useReminders } from '@/src/services/store';
import { Reminder } from '@/src/domain/types';

export default function EditReminderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { reminders, updateReminder, deleteReminder } = useReminders();
  const original = reminders.find((item) => item.id === id);
  const [draft, setDraft] = useState<Reminder | null>(original ? { ...original } : null);

  if (!draft) {
    return <View style={styles.page}><Text style={styles.title}>Reminder not found</Text></View>;
  }

  function save() {
    updateReminder({
      ...draft!,
      title: draft!.title.trim() || 'Untitled reminder',
      spokenText: draft!.spokenText.trim() || draft!.title.trim() || 'Untitled reminder',
    });
    router.back();
  }

  function remove() {
    if (!draft) return;
    deleteReminder(draft.id);
    router.back();
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={() => router.back()}><Text style={styles.back}>‹  Back</Text></TouchableOpacity>
      <Text style={styles.title}>Edit reminder</Text>
      <Text style={styles.label}>Title</Text>
      <TextInput value={draft.title} onChangeText={(title) => setDraft({ ...draft, title, spokenText: title })} style={styles.input} />
      <Text style={styles.label}>Spoken text</Text>
      <TextInput value={draft.spokenText} onChangeText={(spokenText) => setDraft({ ...draft, spokenText })} multiline style={[styles.input, styles.textarea]} />
      <Text style={styles.label}>Delivery</Text>
      <View style={styles.row}>
        {(['speak', 'notification', 'visual'] as const).map((mode) => (
          <TouchableOpacity key={mode} onPress={() => setDraft({ ...draft, deliveryMode: mode })} style={[styles.option, draft.deliveryMode === mode && styles.optionActive]}>
            <Text style={[styles.optionText, draft.deliveryMode === mode && styles.optionTextActive]}>{mode}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TouchableOpacity style={styles.save} onPress={save}><Text style={styles.saveText}>Save changes</Text></TouchableOpacity>
      <TouchableOpacity style={styles.delete} onPress={remove}><Text style={styles.deleteText}>Delete reminder</Text></TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#F5F7FF' },
  content: { padding: 22, paddingTop: 54, paddingBottom: 100 },
  back: { color: '#5368DB', fontWeight: '700', marginBottom: 12 },
  title: { color: '#171827', fontSize: 30, fontWeight: '800', marginBottom: 20 },
  label: { color: '#858AA1', fontSize: 12, fontWeight: '800', marginTop: 12, marginBottom: 8 },
  input: { backgroundColor: '#FFF', borderRadius: 16, borderWidth: 1, borderColor: '#E5E8F3', padding: 14, color: '#272938', fontSize: 16 },
  textarea: { minHeight: 90, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: 8 },
  option: { flex: 1, alignItems: 'center', backgroundColor: '#EEF1FF', borderRadius: 14, paddingVertical: 11 },
  optionActive: { backgroundColor: '#171827' },
  optionText: { color: '#5368DB', fontWeight: '700', textTransform: 'capitalize' },
  optionTextActive: { color: '#FFF' },
  save: { backgroundColor: '#6D7FF7', borderRadius: 18, alignItems: 'center', paddingVertical: 16, marginTop: 24 },
  saveText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  delete: { alignItems: 'center', paddingVertical: 18 },
  deleteText: { color: '#B34A62', fontWeight: '800' },
});
