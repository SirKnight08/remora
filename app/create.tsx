import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ParsedReminder } from '@/src/domain/types';
import { parseReminderInput } from '@/src/services/parser';
import { useReminders } from '@/src/services/store';
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from 'expo-speech-recognition';

const recurrences: Array<ParsedReminder['recurrence']> = ['once', 'daily', 'weekdays', 'weekly', 'monthly', 'yearly'];

export default function CreateScreen() {
  const { addReminder } = useReminders();
  const params = useLocalSearchParams<{ draft?: string }>();
  const initialDraft = typeof params.draft === 'string' && params.draft.trim()
    ? params.draft.trim()
    : '';
  const [input, setInput] = useState(initialDraft);
  const [draft, setDraft] = useState<ParsedReminder | null>(
    initialDraft ? parseReminderInput(initialDraft) : null,
  );
  const [delivery, setDelivery] = useState<'speak' | 'notification' | 'visual'>('speak');
  const [listening, setListening] = useState(false);

  useSpeechRecognitionEvent('result', (event) => {
    const transcript = event.results?.map((result) => result.transcript).join(' ').trim();
    if (transcript) setInput(transcript);
  });
  useSpeechRecognitionEvent('end', () => setListening(false));
  useSpeechRecognitionEvent('error', () => setListening(false));

  useEffect(() => {
    if (typeof params.draft === 'string' && params.draft.trim()) {
      setInput(params.draft);
      setDraft(parseReminderInput(params.draft));
    }
  }, [params.draft]);

  async function listen() {
    const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!permission.granted) return;
    setListening(true);
    ExpoSpeechRecognitionModule.start({
      lang: 'en-US',
      continuous: false,
      interimResults: true,
      requiresOnDeviceRecognition: false,
      addsPunctuation: true,
    });
  }

  function prepare() {
    const liveInput =
      typeof document !== 'undefined'
        ? (document.querySelector('textarea') as HTMLTextAreaElement | null)?.value
        : undefined;
    const text = liveInput?.trim() || input.trim();
    if (!text) return;
    setInput(text);
    setDraft(parseReminderInput(text));
  }

  function save() {
    if (!draft) return;
    addReminder({
      title: draft.title,
      spokenText: draft.spokenText,
      category: 'Personal',
      scheduledAt: draft.scheduledAt.toISOString(),
      recurrence: draft.recurrence,
      deliveryMode: delivery,
    });
    router.replace('/(tabs)');
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={() => router.back()}><Text style={styles.back}>‹  Back</Text></TouchableOpacity>
      <Text style={styles.title}>Create reminder</Text>
      <Text style={styles.label}>Type naturally</Text>
      {Platform.OS === 'web' ? (
        <>
          <textarea
            name="draft"
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              setDraft(null);
            }}
            placeholder="Remind me to call Mum tomorrow at 6 PM"
            style={{ width: '100%', minHeight: 110, boxSizing: 'border-box', backgroundColor: '#FFFFFF', borderRadius: 18, border: '1px solid #E5E8F3', padding: 16, color: '#272938', fontSize: 18, resize: 'vertical' }}
          />
          <button type="button" onClick={prepare} style={{ width: '100%', backgroundColor: '#171827', color: '#FFFFFF', border: 'none', borderRadius: 18, padding: '16px', fontSize: 16, fontWeight: 800, cursor: 'pointer', marginTop: 12 }}>
            Review schedule
          </button>
        </>
      ) : (
        <>
          <TextInput
            value={input}
            onChangeText={(value) => { setInput(value); setDraft(null); }}
            placeholder="Remind me to call Mum tomorrow at 6 PM"
            placeholderTextColor="#A1A5B8"
            multiline
            style={styles.input}
          />
          <Pressable accessibilityRole="button" style={({ pressed }) => [styles.parseButton, pressed && styles.pressed]} onPress={prepare}>
            <Text style={styles.parseText}>Review schedule</Text>
          </Pressable>
        </>
      )}
      <TouchableOpacity style={[styles.voiceButton, listening && styles.voiceButtonActive]} onPress={() => listening ? ExpoSpeechRecognitionModule.abort() : listen()}>
        <Text style={styles.voiceText}>{listening ? 'Listening… Tap to stop' : '🎙  Speak reminder'}</Text>
      </TouchableOpacity>

      {draft && (
        <View style={styles.preview}>
          <Text style={styles.previewLabel}>PLEASE CONFIRM</Text>
          <TextInput value={draft.title} onChangeText={(title) => setDraft({ ...draft, title, spokenText: title })} style={styles.titleInput} />
          <Text style={styles.previewMeta}>{draft.scheduledAt.toLocaleString([], { dateStyle: 'full', timeStyle: 'short' })}</Text>
          {draft.ambiguities.map((item) => <Text key={item} style={styles.warning}>• {item}</Text>)}
          <Text style={styles.fieldLabel}>Repeat</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.options}>
            {recurrences.map((item) => (
              <TouchableOpacity key={item} onPress={() => setDraft({ ...draft, recurrence: item })} style={[styles.option, draft.recurrence === item && styles.optionActive]}>
                <Text style={[styles.optionText, draft.recurrence === item && styles.optionTextActive]}>{item}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <Text style={styles.fieldLabel}>Delivery</Text>
          <View style={styles.deliveryRow}>
            {(['speak', 'notification', 'visual'] as const).map((item) => (
              <TouchableOpacity key={item} onPress={() => setDelivery(item)} style={[styles.delivery, delivery === item && styles.deliveryActive]}>
                <Text style={[styles.optionText, delivery === item && styles.optionTextActive]}>{item}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {Platform.OS === 'web' ? (
            <button type="button" onClick={save} style={{ width: '100%', backgroundColor: '#6D7FF7', color: '#FFFFFF', border: 'none', borderRadius: 18, padding: '16px', fontSize: 16, fontWeight: 800, cursor: 'pointer', marginTop: 20 }}>
              Save reminder
            </button>
          ) : (
            <Pressable accessibilityRole="button" style={({ pressed }) => [styles.saveButton, pressed && styles.pressed]} onPress={save}>
              <Text style={styles.saveText}>Save reminder</Text>
            </Pressable>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#EEF1FF' },
  content: { padding: 22, paddingTop: 54, paddingBottom: 100 },
  back: { color: '#5368DB', fontSize: 16, fontWeight: '700', marginBottom: 12 },
  title: { color: '#171827', fontSize: 30, fontWeight: '800', marginBottom: 22 },
  label: { color: '#858AA1', fontSize: 13, fontWeight: '700', marginBottom: 8 },
  input: { minHeight: 110, backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.96)', padding: 18, color: '#272938', fontSize: 18, textAlignVertical: 'top', shadowColor: '#6977B8', shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: { width: 0, height: 6 } },
  voiceButton: { alignItems: 'center', borderRadius: 16, borderWidth: 1, borderColor: '#DDE2F5', backgroundColor: '#EEF1FF', marginTop: 10, paddingVertical: 13 },
  voiceButtonActive: { backgroundColor: '#FFECEF', borderColor: '#F3C8D0' },
  voiceText: { color: '#5368DB', fontWeight: '800' },
  parseButton: { backgroundColor: '#171827', borderRadius: 18, alignItems: 'center', paddingVertical: 16, marginTop: 12 },
  parseText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  preview: { backgroundColor: 'rgba(255,255,255,0.88)', borderRadius: 28, padding: 20, marginTop: 18, borderWidth: 1, borderColor: 'rgba(255,255,255,0.96)', shadowColor: '#6977B8', shadowOpacity: 0.12, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } },
  previewLabel: { color: '#7C8CF8', fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  titleInput: { color: '#272938', fontSize: 22, fontWeight: '800', marginTop: 10, borderBottomWidth: 1, borderBottomColor: '#EEF0F7', paddingBottom: 8 },
  previewMeta: { color: '#737A99', marginTop: 10 },
  warning: { color: '#A87536', marginTop: 8 },
  fieldLabel: { color: '#858AA1', fontSize: 12, fontWeight: '800', marginTop: 18, marginBottom: 8 },
  options: { gap: 8 },
  option: { backgroundColor: '#EEF1FF', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 9 },
  optionActive: { backgroundColor: '#171827' },
  optionText: { color: '#5368DB', fontWeight: '700', textTransform: 'capitalize' },
  optionTextActive: { color: '#FFF' },
  deliveryRow: { flexDirection: 'row', gap: 8 },
  delivery: { flex: 1, alignItems: 'center', backgroundColor: '#EEF1FF', borderRadius: 14, paddingVertical: 10 },
  deliveryActive: { backgroundColor: '#171827' },
  saveButton: { backgroundColor: '#6D7FF7', borderRadius: 18, alignItems: 'center', paddingVertical: 16, marginTop: 20 },
  saveText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  pressed: { opacity: 0.75 },
});
