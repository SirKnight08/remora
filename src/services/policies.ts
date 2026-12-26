import { Reminder } from '@/src/domain/types';

export function isWithinQuietHours(reminder: Reminder, now = new Date()) {
  if (!reminder.quietHoursEnabled || !reminder.quietHoursStart || !reminder.quietHoursEnd) return false;
  const toMinutes = (value: string) => {
    const [hour, minute] = value.split(':').map(Number);
    return hour * 60 + minute;
  };
  const current = now.getHours() * 60 + now.getMinutes();
  const start = toMinutes(reminder.quietHoursStart);
  const end = toMinutes(reminder.quietHoursEnd);
  return start <= end
    ? current >= start && current < end
    : current >= start || current < end;
}

export function reconcileMissedReminder(reminder: Reminder, now = new Date()) {
  if (reminder.status !== 'scheduled' && reminder.status !== 'snoozed') return reminder;
  const scheduled = new Date(reminder.scheduledAt);
  if (scheduled >= now) return reminder;
  switch (reminder.missedPolicy ?? 'catch_up') {
    case 'auto_handle':
      return { ...reminder, status: 'auto_handled' as const };
    case 'leave_pending':
      return reminder;
    case 'next_window':
    case 'catch_up':
      return { ...reminder, scheduledAt: now.toISOString(), status: 'scheduled' as const };
  }
}
