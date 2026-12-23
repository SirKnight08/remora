import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { Reminder } from '@/src/domain/types';
import { isWithinQuietHours } from '@/src/services/policies';

export async function reconcileScheduledNotifications(reminders: Reminder[]) {
  if (Platform.OS === 'web') return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  const scheduled = reminders
    .filter((item) => item.status === 'scheduled')
    .filter((item) => new Date(item.scheduledAt).getTime() > Date.now())
    .slice(0, 64);

  for (const reminder of scheduled) {
    if (isWithinQuietHours(reminder)) continue;
    const seconds = Math.max(1, Math.round((new Date(reminder.scheduledAt).getTime() - Date.now()) / 1000));
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'REMORA',
        body: reminder.title,
        subtitle: reminder.recurrence === 'once' ? 'Reminder' : 'Recurring reminder',
        data: { reminderId: reminder.id, spokenText: reminder.spokenText },
        sound: 'default',
      },
      trigger: { type: 'timeInterval', seconds } as any,
    });
  }
}
