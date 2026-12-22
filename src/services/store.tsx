import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import * as Speech from 'expo-speech';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Reminder } from '@/src/domain/types';
import { deleteReminder, getReminders, initDatabase, saveReminder, updateReminderStatus } from '@/src/storage/database';
import { createId } from '@/src/utils/id';

type ReminderStore = {
  reminders: Reminder[];
  addReminder: (reminder: Omit<Reminder, 'id' | 'createdAt' | 'status'>) => void;
  completeReminder: (id: string) => void;
  snoozeReminder: (id: string, minutes?: number) => void;
  deleteReminder: (id: string) => void;
  speak: (text: string) => void;
};

const ReminderContext = createContext<ReminderStore | null>(null);

export function ReminderProvider({ children }: { children: React.ReactNode }) {
  const [reminders, setReminders] = useState<Reminder[]>([]);

  useEffect(() => {
    initDatabase();
    setReminders(getReminders());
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
    addReminder(reminder) {
      const next: Reminder = {
        ...reminder,
        id: createId(),
        status: 'scheduled',
        createdAt: new Date().toISOString(),
      };
      saveReminder(next);
      setReminders(getReminders());
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);

      if (next.deliveryMode !== 'visual') {
        const seconds = Math.max(1, Math.round((new Date(next.scheduledAt).getTime() - Date.now()) / 1000));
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
      setReminders(getReminders());
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    },
    snoozeReminder(id, minutes = 10) {
      updateReminderStatus(id, 'snoozed');
      const reminder = reminders.find((item) => item.id === id);
      if (reminder) {
        Notifications.scheduleNotificationAsync({
          content: { title: 'REMORA', body: reminder.title },
          trigger: { type: 'timeInterval', seconds: minutes * 60 } as any,
        }).catch(() => undefined);
      }
      setReminders(getReminders());
    },
    deleteReminder(id) {
      deleteReminderFromDatabase(id);
      setReminders(getReminders());
    },
    speak(text) {
      Speech.stop();
      Speech.speak(text, { language: 'en-US', pitch: 1, rate: 0.95 });
    },
  }), [reminders]);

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
