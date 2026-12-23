import { Reminder } from '@/src/domain/types';
import { createId } from '@/src/utils/id';

const WEB_STORAGE_KEY = 'remora.reminders';

export function initDatabase() {
  if (typeof localStorage !== 'undefined' && !localStorage.getItem(WEB_STORAGE_KEY)) {
    localStorage.setItem(WEB_STORAGE_KEY, '[]');
  }
}

export function getReminders(): Reminder[] {
  if (typeof localStorage === 'undefined') return [];
  return JSON.parse(localStorage.getItem(WEB_STORAGE_KEY) || '[]') as Reminder[];
}

export function saveReminder(reminder: Reminder) {
  const reminders = getReminders();
  const next = reminders.filter((item) => item.id !== reminder.id);
  next.push(reminder);
  localStorage.setItem(WEB_STORAGE_KEY, JSON.stringify(next));
}

export function updateReminderStatus(id: string, status: Reminder['status']) {
  const reminders = getReminders().map((item) => item.id === id ? { ...item, status } : item);
  localStorage.setItem(WEB_STORAGE_KEY, JSON.stringify(reminders));
}

export function deleteReminder(id: string) {
  localStorage.setItem(WEB_STORAGE_KEY, JSON.stringify(getReminders().filter((item) => item.id !== id)));
}

export function deleteAllReminders() {
  if (typeof localStorage !== 'undefined') localStorage.setItem(WEB_STORAGE_KEY, '[]');
}

export type OutboxRow = {
  id: string;
  entity_id: string;
  operation: 'upsert' | 'delete';
  payload: string;
  created_at: string;
  processed_at: string | null;
};

export function getPendingOutbox(): OutboxRow[] {
  return [];
}

export function markOutboxProcessed(id: string) {
  return;
}

export function getPendingOutboxCount() {
  return 0;
}
