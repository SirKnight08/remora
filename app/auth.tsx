import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { supabase } from '@/src/services/supabase';
import { sendMagicLink, signOut } from '@/src/services/auth';
import { useAppTheme } from '@/src/services/appTheme';

export default function AuthScreen() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);
  const { colors } = useAppTheme();

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => setSignedInEmail(data.user?.email ?? null));
  }, []);

  async function submit() {
    setStatus('');
    try {
      await sendMagicLink(email);
      setStatus('Check your email for a secure sign-in link.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Unable to send sign-in link.');
    }
  }

  async function logout() {
    try {
      await signOut();
      setSignedInEmail(null);
      setStatus('Signed out.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Unable to sign out.');
    }
  }

  return (
    <ScrollView style={[styles.page, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>Cloud account</Text>
      {!supabase ? (
        <View style={[styles.notice, { backgroundColor: colors.surfaceSolid }]}><Text style={[styles.noticeTitle, { color: colors.textStrong }]}>Cloud sync is not configured</Text><Text style={[styles.noticeText, { color: colors.muted }]}>Add Supabase environment values and apply the migration to enable sign-in and backup.</Text></View>
      ) : signedInEmail ? (
        <>
          <View style={[styles.notice, { backgroundColor: colors.surfaceSolid }]}><Text style={[styles.noticeTitle, { color: colors.textStrong }]}>Signed in</Text><Text style={[styles.noticeText, { color: colors.muted }]}>{signedInEmail}</Text></View>
          <TouchableOpacity style={[styles.primary, { backgroundColor: colors.primary }]} onPress={logout}><Text style={[styles.primaryText, { color: colors.primaryText }]}>Sign out</Text></TouchableOpacity>
        </>
      ) : (
        <>
          <Text style={[styles.subtitle, { color: colors.muted }]}>Send yourself a passwordless sign-in link.</Text>
          <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="you@example.com" placeholderTextColor={colors.subtle} style={[styles.input, { backgroundColor: colors.surfaceSolid, borderColor: colors.border, color: colors.textStrong }]} />
          <TouchableOpacity style={[styles.primary, { backgroundColor: colors.primary }]} onPress={submit}><Text style={[styles.primaryText, { color: colors.primaryText }]}>Send sign-in link</Text></TouchableOpacity>
        </>
      )}
      {status ? <Text style={[styles.status, { color: colors.accent }]}>{status}</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#F5F7FF' },
  content: { padding: 22, paddingTop: 54 },
  title: { color: '#171827', fontSize: 30, fontWeight: '800', marginBottom: 10 },
  subtitle: { color: '#737A99', lineHeight: 22, marginBottom: 18 },
  input: { backgroundColor: '#FFF', borderRadius: 16, borderWidth: 1, borderColor: '#E5E8F3', padding: 15, marginBottom: 12, color: '#272938' },
  primary: { backgroundColor: '#171827', borderRadius: 18, alignItems: 'center', paddingVertical: 16 },
  primaryText: { color: '#FFF', fontWeight: '800' },
  notice: { backgroundColor: '#FFF', borderRadius: 20, padding: 18, marginBottom: 12 },
  noticeTitle: { color: '#272938', fontSize: 17, fontWeight: '800', marginBottom: 6 },
  noticeText: { color: '#737A99', lineHeight: 21 },
  status: { color: '#5368DB', textAlign: 'center', marginTop: 14 },
});
