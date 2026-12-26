import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { VoiceVisualizer } from '@/src/components/VoiceVisualizer';
import { useReminders } from '@/src/services/store';
import { useAppTheme } from '@/src/services/appTheme';

export function SpeechCaption() {
  const { isSpeaking, speechText, speechProgress, speechError, stopSpeaking } = useReminders();
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();

  if ((!isSpeaking && !speechError) || !speechText) return null;

  return (
    <View pointerEvents="box-none" style={[styles.position, { bottom: Math.max(insets.bottom, 12) + 72 }]}>
      <View accessibilityLiveRegion="polite" style={[styles.card, { backgroundColor: colors.surfaceSolid, borderColor: colors.border }]}>
        {speechError ? (
          <Text style={[styles.errorText, { color: colors.danger }]}>Speech could not be played: {speechError}</Text>
        ) : (
          <>
            <View style={styles.header}>
              <Text style={[styles.label, { color: colors.accent }]}>NOW SPEAKING</Text>
              <VoiceVisualizer active={isSpeaking} />
            </View>
            <Text style={[styles.transcript, { color: colors.textStrong }]}>{speechText}</Text>
            <View
              accessibilityRole="progressbar"
              accessibilityLabel="Speech progress"
              accessibilityValue={{ min: 0, max: 100, now: speechProgress }}
              style={[styles.progressTrack, { backgroundColor: colors.separator }]}>
              <View style={[styles.progressFill, { backgroundColor: colors.accent, width: `${speechProgress}%` }]} />
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Stop speaking"
              onPress={stopSpeaking}
              style={styles.stopButton}>
              <Text style={[styles.stopText, { color: colors.accent }]}>Stop</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  position: { position: 'absolute', left: 16, right: 16, zIndex: 10 },
  card: {
    padding: 14,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.97)',
    borderWidth: 1,
    borderColor: '#DDE2F5',
    shadowColor: '#5368DB',
    shadowOpacity: 0.2,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { color: '#5368DB', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  transcript: { color: '#272938', fontSize: 14, lineHeight: 20, marginTop: 6 },
  progressTrack: { height: 4, marginTop: 10, borderRadius: 2, backgroundColor: '#D9DFFB', overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 2, backgroundColor: '#6D7FF7' },
  stopButton: { alignSelf: 'flex-end', paddingHorizontal: 12, paddingVertical: 6, marginTop: 4 },
  stopText: { color: '#5368DB', fontWeight: '700' },
  errorText: { color: '#A12C43', fontSize: 14, lineHeight: 20 },
});
