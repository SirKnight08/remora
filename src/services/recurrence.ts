import { Reminder } from '@/src/domain/types';

export function nextOccurrence(reminder: Reminder, after = new Date(reminder.scheduledAt)): Date {
  const next = new Date(after);
  switch (reminder.recurrence) {
    case 'daily':
      next.setDate(next.getDate() + 1);
      break;
    case 'weekdays':
      do {
        next.setDate(next.getDate() + 1);
      } while (next.getDay() === 0 || next.getDay() === 6);
      break;
    case 'weekly':
      next.setDate(next.getDate() + 7);
      break;
    case 'monthly':
      next.setMonth(next.getMonth() + 1);
      break;
    case 'yearly':
      next.setFullYear(next.getFullYear() + 1);
      break;
    default:
      return next;
  }
  return next;
}
