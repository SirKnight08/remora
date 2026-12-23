import * as SQLite from 'expo-sqlite';
import { Reminder } from '@/src/domain/types';
import { createId } from '@/src/utils/id';

const db = SQLite.openDatabaseSync('remora.db');

export function initDatabase() {
  db.execSync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS reminders (
      id TEXT PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      spoken_text TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Personal',
      scheduled_at TEXT NOT NULL,
      recurrence TEXT NOT NULL,
      delivery_mode TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sync_outbox (
      id TEXT PRIMARY KEY NOT NULL,
      entity_id TEXT NOT NULL,
      operation TEXT NOT NULL,
      payload TEXT NOT NULL,
      created_at TEXT NOT NULL,
      processed_at TEXT
    );
  `);
}

type ReminderRow = {
  id: string;
  title: string;
  spoken_text: string;
  category: string;
  scheduled_at: string;
  recurrence: Reminder['recurrence'];
  delivery_mode: Reminder['deliveryMode'];
  status: Reminder['status'];
  created_at: string;
};

export function getReminders(): Reminder[] {
  const rows = db.getAllSync('SELECT * FROM reminders ORDER BY scheduled_at ASC') as ReminderRow[];
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    spokenText: row.spoken_text,
    category: row.category,
    scheduledAt: row.scheduled_at,
    recurrence: row.recurrence,
    deliveryMode: row.delivery_mode,
    status: row.status,
    createdAt: row.created_at,
  }));
}

export function saveReminder(reminder: Reminder) {
  db.runSync(
    `INSERT OR REPLACE INTO reminders
      (id, title, spoken_text, category, scheduled_at, recurrence, delivery_mode, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    reminder.id,
    reminder.title,
    reminder.spokenText,
    reminder.category,
    reminder.scheduledAt,
    reminder.recurrence,
    reminder.deliveryMode,
    reminder.status,
    reminder.createdAt,
  );
  queueOutbox('upsert', reminder);
}

export function updateReminderStatus(id: string, status: Reminder['status']) {
  db.runSync('UPDATE reminders SET status = ? WHERE id = ?', status, id);
  const reminder = getReminders().find((item) => item.id === id);
  if (reminder) queueOutbox('upsert', reminder);
}

export function deleteReminder(id: string) {
  db.runSync('DELETE FROM reminders WHERE id = ?', id);
  db.runSync(
    'INSERT OR REPLACE INTO sync_outbox (id, entity_id, operation, payload, created_at, processed_at) VALUES (?, ?, ?, ?, ?, NULL)',
    createId(),
    id,
    'delete',
    '{}',
    new Date().toISOString(),
  );
}

export function deleteAllReminders() {
  db.runSync('DELETE FROM reminders');
  db.runSync('DELETE FROM sync_outbox');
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
  return db.getAllSync(
    'SELECT * FROM sync_outbox WHERE processed_at IS NULL ORDER BY created_at ASC',
  ) as OutboxRow[];
}

export function markOutboxProcessed(id: string) {
  db.runSync('UPDATE sync_outbox SET processed_at = ? WHERE id = ?', new Date().toISOString(), id);
}

export function getPendingOutboxCount() {
  const row = db.getFirstSync('SELECT COUNT(*) AS count FROM sync_outbox WHERE processed_at IS NULL') as { count: number } | null;
  return row?.count ?? 0;
}

function queueOutbox(operation: 'upsert', reminder: Reminder) {
  db.runSync(
    'INSERT OR REPLACE INTO sync_outbox (id, entity_id, operation, payload, created_at, processed_at) VALUES (?, ?, ?, ?, ?, NULL)',
    createId(),
    reminder.id,
    operation,
    JSON.stringify(reminder),
    new Date().toISOString(),
  );
}
