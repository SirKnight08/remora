import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import * as Speech from 'expo-speech';
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Reminder } from '@/src/domain/types';
import { deleteAllReminders, deleteReminder, getReminders, initDatabase, saveReminder, updateReminderStatus } from '@/src/storage/database';
import { createId } from '@/src/utils/id';
import { supabase } from '@/src/services/supabase';
import { getPendingOutbox, getPendingOutboxCount, markOutboxProcessed } from '@/src/storage/database';
import { nextOccurrence } from '@/src/services/recurrence';
import { isWithinQuietHours, reconcileMissedReminder } from '@/src/services/policies';
import { reconcileScheduledNotifications } from '@/src/services/scheduler';
import { getPreferences } from '@/src/services/preferences';

type ReminderStore = {
  reminders: Reminder[];
  addReminder: (reminder: Omit<Reminder, 'id' | 'createdAt' | 'status'>) => void;
  completeReminder: (id: string) => void;
  snoozeReminder: (id: string, minutes?: number) => void;
  moveReminderTomorrow: (id: string) => void;
  deleteReminder: (id: string) => void;
  speak: (text: string) => void;
  stopSpeaking: () => void;
  updateReminder: (reminder: Reminder) => void;
  sync: () => Promise<{ synced: number; failed: number }>;
  exportData: () => Promise<string>;
  deleteAll: () => Promise<void>;
  pendingSyncCount: number;
  lastSyncAt: string | null;
  isSpeaking: boolean;
  speechText: string | null;
  speechProgress: number;
  speechError: string | null;
};

const ReminderContext = createContext<ReminderStore | null>(null);

export function ReminderProvider({ children }: { children: React.ReactNode }) {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechText, setSpeechText] = useState<string | null>(null);
  const [speechProgress, setSpeechProgress] = useState(0);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const speechSequence = useRef(0);

  useEffect(() => {
    initDatabase();
    const stored = getReminders().map((reminder) => reconcileMissedReminder(reminder));
    stored.forEach((reminder) => saveReminder(reminder));
    queueMicrotask(() => {
      setReminders(stored);
      setPendingSyncCount(getPendingOutboxCount());
    });
    reconcileScheduledNotifications(stored).catch(() => undefined);
    Notifications.requestPermissionsAsync().catch(() => undefined);
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
  }, []);

  const value = useMemo<ReminderStore>(() => ({
    reminders,
    pendingSyncCount,
    lastSyncAt,
    isSpeaking,
    speechText,
    speechProgress,
    speechError,
    addReminder(reminder) {
      const next: Reminder = {
        ...reminder,
        id: createId(),
        status: 'scheduled',
        createdAt: new Date().toISOString(),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        unansweredTimeoutMinutes: 10,
        missedPolicy: 'catch_up',
      };
      saveReminder(next);
      setReminders(getReminders());
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
      reconcileScheduledNotifications(getReminders()).catch(() => undefined);
      setPendingSyncCount(getPendingOutboxCount());

      if (next.deliveryMode !== 'visual') {
        const seconds = Math.max(1, Math.round((new Date(next.scheduledAt).getTime() - Date.now()) / 1000));
        if (isWithinQuietHours(next)) {
          if (next.quietHoursPolicy === 'visual') {
            return;
          }
        }
        Notifications.scheduleNotificationAsync({
          content: {
            title: 'REMORA',
            body: next.title,
            sound: 'default',
          },
          trigger: { type: 'timeInterval', seconds } as any,
        }).catch(() => undefined);
      }
    },
    completeReminder(id) {
      updateReminderStatus(id, 'completed');
      const reminder = reminders.find((item) => item.id === id);
      if (reminder && reminder.recurrence !== 'once') {
        const occurrence: Reminder = {
          ...reminder,
          id: createId(),
          scheduledAt: nextOccurrence(reminder).toISOString(),
          status: 'scheduled',
          createdAt: new Date().toISOString(),
        };
        saveReminder(occurrence);
      }
      setReminders(getReminders());
      reconcileScheduledNotifications(getReminders()).catch(() => undefined);
      setPendingSyncCount(getPendingOutboxCount());
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    },
    snoozeReminder(id, minutes = 10) {
      const reminder = reminders.find((item) => item.id === id);
      if (reminder) {
        saveReminder({
          ...reminder,
          scheduledAt: new Date(Date.now() + minutes * 60 * 1000).toISOString(),
          status: 'snoozed',
        });
        Notifications.scheduleNotificationAsync({
          content: { title: 'REMORA', body: reminder.title },
          trigger: { type: 'timeInterval', seconds: minutes * 60 } as any,
        }).catch(() => undefined);
      }
      setReminders(getReminders());
      reconcileScheduledNotifications(getReminders()).catch(() => undefined);
      setPendingSyncCount(getPendingOutboxCount());
    },
    moveReminderTomorrow(id) {
      const reminder = reminders.find((item) => item.id === id);
      if (!reminder) return;
      const tomorrow = new Date(reminder.scheduledAt);
      tomorrow.setDate(tomorrow.getDate() + 1);
      saveReminder({
        ...reminder,
        scheduledAt: tomorrow.toISOString(),
        status: 'scheduled',
      });
      setReminders(getReminders());
      reconcileScheduledNotifications(getReminders()).catch(() => undefined);
      setPendingSyncCount(getPendingOutboxCount());
    },
    deleteReminder(id) {
      deleteReminderFromDatabase(id);
      setReminders(getReminders());
      reconcileScheduledNotifications(getReminders()).catch(() => undefined);
      setPendingSyncCount(getPendingOutboxCount());
    },
    async speak(text) {
      const sequence = ++speechSequence.current;
      Speech.stop();
      setSpeechText(text);
      setSpeechProgress(0);
      setSpeechError(null);
      setIsSpeaking(true);
      let preferences;
      try {
        preferences = await getPreferences();
      } catch (error) {
        if (sequence === speechSequence.current) {
          setIsSpeaking(false);
          setSpeechError(error instanceof Error ? error.message : 'Speech settings could not be loaded.');
        }
        return;
      }
      if (sequence !== speechSequence.current) return;
      Speech.speak(text, {
        language: 'en-US',
        voice: preferences.voiceId ?? undefined,
        pitch: 1,
        rate: 0.95,
        onBoundary: ({ charIndex, charLength }: { charIndex: number; charLength: number }) => {
          if (sequence === speechSequence.current) {
            setSpeechProgress(Math.min(100, Math.round(((charIndex + charLength) / Math.max(text.length, 1)) * 100)));
          }
        },
        onDone: () => {
          if (sequence === speechSequence.current) {
            setSpeechProgress(100);
            setIsSpeaking(false);
          }
        },
        onStopped: () => {
          if (sequence === speechSequence.current) setIsSpeaking(false);
        },
        onError: (error) => {
          if (sequence === speechSequence.current) {
            setIsSpeaking(false);
            setSpeechError(error.message);
          }
        },
      });
    },
    stopSpeaking() {
      speechSequence.current += 1;
      Speech.stop();
      setIsSpeaking(false);
      setSpeechError(null);
    },
    updateReminder(reminder) {
      saveReminder(reminder);
      setReminders(getReminders());
      reconcileScheduledNotifications(getReminders()).catch(() => undefined);
      setPendingSyncCount(getPendingOutboxCount());
    },
    async sync() {
      if (!supabase) return { synced: 0, failed: 0 };
      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData.session?.user.id;
      if (!userId) return { synced: 0, failed: 0 };
      let synced = 0;
      let failed = 0;
      for (const item of getPendingOutbox()) {
        try {
          const reminder = JSON.parse(item.payload) as Reminder;
          if (item.operation === 'delete') {
            const { error } = await supabase
              .from('reminders')
              .update({ deleted_at: new Date().toISOString(), updated_at: new Date().toISOString() })
              .eq('id', item.entity_id)
              .eq('user_id', userId);
            if (error) throw error;
          } else {
            const { error } = await supabase.from('reminders').upsert({
              id: reminder.id,
              user_id: userId,
              title: reminder.title,
              spoken_text: reminder.spokenText,
              category: reminder.category,
              timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
              recurrence_rule: { type: reminder.recurrence },
              scheduled_at: reminder.scheduledAt,
              delivery_mode: reminder.deliveryMode,
              status: reminder.status,
              updated_at: reminder.createdAt,
            });
            if (error) throw error;
          }
          markOutboxProcessed(item.id);
          synced += 1;
        } catch {
          failed += 1;
        }
      }
      setPendingSyncCount(getPendingOutboxCount());
      if (synced > 0) setLastSyncAt(new Date().toISOString());
      return { synced, failed };
    },
    async exportData() {
      return JSON.stringify({ exportedAt: new Date().toISOString(), reminders: getReminders() }, null, 2);
    },
    async deleteAll() {
      deleteAllReminders();
      setReminders([]);
      setPendingSyncCount(getPendingOutboxCount());
    },
  }), [reminders, pendingSyncCount, lastSyncAt, isSpeaking, speechText, speechProgress, speechError]);

  return <ReminderContext.Provider value={value}>{children}</ReminderContext.Provider>;
}

function deleteReminderFromDatabase(id: string) {
  deleteReminder(id);
}

export function useReminders() {
  const context = useContext(ReminderContext);
  if (!context) throw new Error('useReminders must be used inside ReminderProvider');
  return context;
}
