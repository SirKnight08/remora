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
      return monthSafely(next, 1);
    case 'yearly':
      next.setFullYear(next.getFullYear() + 1);
      break;
    default:
      return next;
  }
  return next;
}

export function monthSafely(date: Date, months: number) {
  const day = date.getDate();
  const next = new Date(date);
  next.setDate(1);
  next.setMonth(next.getMonth() + months);
  const lastDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
  next.setDate(Math.min(day, lastDay));
  return next;
}
