import { ParsedReminder } from '@/src/domain/types';

const recurrencePatterns: Array<[RegExp, ParsedReminder['recurrence']]> = [
  [/every day|daily|each day/i, 'daily'],
  [/every weekday|on weekdays/i, 'weekdays'],
  [/every week|weekly/i, 'weekly'],
  [/every month|monthly/i, 'monthly'],
  [/every year|yearly|annually/i, 'yearly'],
];

export function parseReminderInput(input: string, now: Date = new Date()): ParsedReminder {
  const text = input.trim();
  let recurrence: ParsedReminder['recurrence'] = 'once';
  for (const [pattern, value] of recurrencePatterns) {
    if (pattern.test(text)) recurrence = value;
  }

  const timeMatch = text.match(/\b(?:at\s*)?(\d{1,2})(:\d{2})?\s*(am|pm)\b/i);
  const scheduledAt = new Date(now);
  let confidence = 0.72;
  if (timeMatch) {
    let hour = Number(timeMatch[1]);
    const minute = timeMatch[2] ? Number(timeMatch[2].slice(1)) : 0;
    const meridiem = timeMatch[3]?.toLowerCase();
    if (meridiem === 'pm' && hour < 12) hour += 12;
    if (meridiem === 'am' && hour === 12) hour = 0;
    scheduledAt.setHours(hour, minute, 0, 0);
    if (scheduledAt <= now) scheduledAt.setDate(scheduledAt.getDate() + 1);
    confidence += 0.15;
  } else {
    scheduledAt.setHours(9, 0, 0, 0);
    if (scheduledAt <= now) scheduledAt.setDate(scheduledAt.getDate() + 1);
  }

  if (/tomorrow/i.test(text)) scheduledAt.setDate(scheduledAt.getDate() + (scheduledAt.getDate() === now.getDate() ? 1 : 0));
  if (/tomorrow/i.test(text) && scheduledAt.toDateString() === now.toDateString()) scheduledAt.setDate(scheduledAt.getDate() + 1);

  const cleanTitle = text
    .replace(/\bat\s+\d{1,2}(?::\d{2})?\s*(?:am|pm)\b/gi, '')
    .replace(/\bevery (?:day|week|month|year|weekday)\b/gi, '')
    .replace(/\b(tomorrow|daily|weekly|monthly|yearly|annually|today)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  const ambiguities: string[] = [];
  if (!timeMatch) ambiguities.push('No time was detected; the default is 9:00 AM.');
  if (!cleanTitle) ambiguities.push('The reminder title should be reviewed.');
  if (/every|daily|weekly|monthly|yearly|tomorrow|at\s+\d/i.test(text)) confidence = Math.min(confidence + 0.05, 0.98);

  return {
    title: cleanTitle || 'Untitled reminder',
    spokenText: cleanTitle || text,
    scheduledAt,
    recurrence,
    confidence,
    ambiguities,
  };
}
