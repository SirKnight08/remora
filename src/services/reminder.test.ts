import { describe, expect, it } from 'vitest';
import { parseReminderInput } from './parser';
import { monthSafely, nextOccurrence } from './recurrence';
import { Reminder } from '../domain/types';
import { isWithinQuietHours, reconcileMissedReminder } from './policies';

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

  it('parses relative durations', () => {
    const draft = parseReminderInput('Remind me to stretch in 30 minutes', new Date('2026-12-23T10:00:00'));
    expect(draft.title).toBe('stretch');
    expect(draft.scheduledAt.getHours()).toBe(10);
    expect(draft.scheduledAt.getMinutes()).toBe(30);
  });

  it('parses a named weekday recurrence', () => {
    const draft = parseReminderInput('Remind me every Monday to review my tasks', new Date('2026-12-23T10:00:00'));
    expect(draft.recurrence).toBe('weekly');
    expect(draft.title).toBe('to review my tasks');
    expect(draft.scheduledAt.getDay()).toBe(1);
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

  describe('delivery policies', () => {
    it('detects overnight quiet hours', () => {
      const reminder = {
        quietHoursEnabled: true,
        quietHoursStart: '22:00',
        quietHoursEnd: '07:00',
      } as Reminder;
      expect(isWithinQuietHours(reminder, new Date('2026-12-23T23:30:00'))).toBe(true);
    });

    describe('monthSafely', () => {
      it('clamps from January 31 to February', () => {
        const next = monthSafely(new Date('2026-01-31T09:00:00'), 1);
        expect(next.getMonth()).toBe(1);
        expect(next.getDate()).toBe(28);
      });
    });

    it('auto-handles missed reminders when policy requires it', () => {
      const reminder = {
        scheduledAt: '2026-12-22T09:00:00',
        status: 'scheduled',
        missedPolicy: 'auto_handle',
      } as Reminder;
      expect(reconcileMissedReminder(reminder, new Date('2026-12-23T09:00:00'))?.status).toBe('auto_handled');
    });
  });
});
