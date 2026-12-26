import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Constants from 'expo-constants';
import { supabase } from '@/src/services/supabase';
import { useAppTheme } from '@/src/services/appTheme';

export default function FeedbackScreen() {
  const [category, setCategory] = useState('Bug');
  const [message, setMessage] = useState('');
  const [diagnostics, setDiagnostics] = useState(false);
  const [status, setStatus] = useState('');
  const { colors } = useAppTheme();

  async function submit() {
    if (!message.trim()) {
      setStatus('Please add a short description.');
      return;
    }
    if (!supabase) {
      setStatus('Feedback needs a configured Supabase account.');
      return;
    }
    const { data } = await supabase.auth.getSession();
    const userId = data.session?.user.id;
    if (!userId) {
      setStatus('Sign in before sending feedback.');
      return;
    }
    const { error } = await supabase.from('feedback').insert({
      user_id: userId,
      category,
      message: message.trim(),
      app_version: Constants.expoConfig?.version ?? '1.0.0',
      platform: Platform.OS,
      diagnostics_consent: diagnostics,
    });
    if (error) {
      setStatus(error.message);
      return;
    }
    Alert.alert('Thank you', 'Your feedback was submitted.');
    router.back();
  }

  return (
    <ScrollView style={[styles.page, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={() => router.back()}><Text style={[styles.back, { color: colors.accent }]}>‹  Back</Text></TouchableOpacity>
      <Text style={[styles.title, { color: colors.text }]}>Send feedback</Text>
      <Text style={[styles.subtitle, { color: colors.muted }]}>Reminder content is never attached.</Text>
      <View style={styles.categories}>
        {['Bug', 'Idea', 'Voice', 'Sync'].map((item) => (
          <TouchableOpacity key={item} onPress={() => setCategory(item)} style={[styles.category, { backgroundColor: category === item ? colors.primary : colors.accentSoft }]}>
            <Text style={[styles.categoryText, { color: category === item ? colors.primaryText : colors.accent }]}>{item}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TextInput value={message} onChangeText={setMessage} placeholder="Describe what happened..." placeholderTextColor={colors.subtle} multiline style={[styles.input, { backgroundColor: colors.surfaceSolid, borderColor: colors.border, color: colors.textStrong }]} />
      <View style={[styles.setting, { backgroundColor: colors.surfaceSolid }]}>
        <View style={{ flex: 1 }}><Text style={[styles.settingTitle, { color: colors.textStrong }]}>Include diagnostics</Text><Text style={[styles.settingDetail, { color: colors.subtle }]}>App version and platform only</Text></View>
        <Switch value={diagnostics} onValueChange={setDiagnostics} trackColor={{ true: colors.accent }} />
      </View>
      {status ? <Text style={[styles.status, { color: colors.danger }]}>{status}</Text> : null}
      <TouchableOpacity style={[styles.submit, { backgroundColor: colors.primary }]} onPress={submit}><Text style={[styles.submitText, { color: colors.primaryText }]}>Submit feedback</Text></TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#F5F7FF' },
  content: { padding: 22, paddingTop: 54 },
  back: { color: '#5368DB', fontWeight: '700', marginBottom: 12 },
  title: { color: '#171827', fontSize: 30, fontWeight: '800' },
  subtitle: { color: '#737A99', marginTop: 6, marginBottom: 18 },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  category: { backgroundColor: '#EEF1FF', borderRadius: 14, paddingHorizontal: 13, paddingVertical: 9 },
  categoryActive: { backgroundColor: '#171827' },
  categoryText: { color: '#5368DB', fontWeight: '700' },
  categoryTextActive: { color: '#FFF' },
  input: { minHeight: 130, backgroundColor: '#FFF', borderRadius: 18, borderWidth: 1, borderColor: '#E5E8F3', padding: 15, textAlignVertical: 'top', color: '#272938' },
  setting: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 18, padding: 16, marginTop: 12 },
  settingTitle: { color: '#272938', fontWeight: '800' },
  settingDetail: { color: '#858AA1', marginTop: 3 },
  status: { color: '#B34A62', textAlign: 'center', marginTop: 12 },
  submit: { backgroundColor: '#171827', borderRadius: 18, alignItems: 'center', paddingVertical: 16, marginTop: 18 },
  submitText: { color: '#FFF', fontWeight: '800' },
});
