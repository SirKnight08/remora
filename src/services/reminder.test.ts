import { describe, expect, it } from 'vitest';
import { parseReminderInput } from './parser';
import { nextOccurrence } from './recurrence';
import { Reminder } from '../domain/types';

describe('parseReminderInput', () => {
  it('parses tomorrow and PM time', () => {
    const now = new Date('2026-12-23T10:00:00');
    const draft = parseReminderInput('Call Mum tomorrow at 6 PM', now);
    expect(draft.title).toBe('Call Mum');
    expect(draft.recurrence).toBe('once');
    expect(draft.scheduledAt.getHours()).toBe(18);
    expect(draft.scheduledAt.getDate()).toBe(24);
  });

  it('parses daily recurrence', () => {
    const draft = parseReminderInput('take medicine every day at 8 am', new Date('2026-12-23T10:00:00'));
    expect(draft.recurrence).toBe('daily');
    expect(draft.scheduledAt.getHours()).toBe(8);
  });
});

describe('nextOccurrence', () => {
  it('advances weekdays past weekends', () => {
    const reminder = {
      recurrence: 'weekdays',
      scheduledAt: '2026-12-25T09:00:00',
    } as Reminder;
    const next = nextOccurrence(reminder);
    expect(next.getDay()).toBe(1);
  });
});
