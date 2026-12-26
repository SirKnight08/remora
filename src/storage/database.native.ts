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
  ensureReminderColumns();
}

function ensureReminderColumns() {
  const columns = db.getAllSync('PRAGMA table_info(reminders)') as Array<{ name: string }>;
  const names = new Set(columns.map((column) => column.name));
  const additions: Array<[string, string]> = [
    ['timezone', "TEXT"],
    ['quiet_hours_enabled', "INTEGER NOT NULL DEFAULT 0"],
    ['quiet_hours_start', "TEXT"],
    ['quiet_hours_end', "TEXT"],
    ['quiet_hours_policy', "TEXT"],
    ['unanswered_timeout_minutes', "INTEGER"],
    ['missed_policy', "TEXT"],
  ];
  for (const [name, definition] of additions) {
    if (!names.has(name)) db.execSync(`ALTER TABLE reminders ADD COLUMN ${name} ${definition}`);
  }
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
  timezone: string | null;
  quiet_hours_enabled: number;
  quiet_hours_start: string | null;
  quiet_hours_end: string | null;
  quiet_hours_policy: Reminder['quietHoursPolicy'];
  unanswered_timeout_minutes: number | null;
  missed_policy: Reminder['missedPolicy'];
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
    timezone: row.timezone ?? undefined,
    quietHoursEnabled: Boolean(row.quiet_hours_enabled),
    quietHoursStart: row.quiet_hours_start ?? undefined,
    quietHoursEnd: row.quiet_hours_end ?? undefined,
    quietHoursPolicy: row.quiet_hours_policy ?? undefined,
    unansweredTimeoutMinutes: row.unanswered_timeout_minutes ?? undefined,
    missedPolicy: row.missed_policy ?? undefined,
  }));
}

export function saveReminder(reminder: Reminder) {
  db.runSync(
    `INSERT OR REPLACE INTO reminders
      (id, title, spoken_text, category, scheduled_at, recurrence, delivery_mode, status, created_at,
       timezone, quiet_hours_enabled, quiet_hours_start, quiet_hours_end, quiet_hours_policy,
       unanswered_timeout_minutes, missed_policy)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    reminder.id,
    reminder.title,
    reminder.spokenText,
    reminder.category,
    reminder.scheduledAt,
    reminder.recurrence,
    reminder.deliveryMode,
    reminder.status,
    reminder.createdAt,
    reminder.timezone ?? null,
    reminder.quietHoursEnabled ? 1 : 0,
    reminder.quietHoursStart ?? null,
    reminder.quietHoursEnd ?? null,
    reminder.quietHoursPolicy ?? null,
    reminder.unansweredTimeoutMinutes ?? null,
    reminder.missedPolicy ?? null,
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
