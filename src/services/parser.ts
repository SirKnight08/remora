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
  const ambiguities: string[] = [];

  const relativeMatch = text.match(/\bin\s+(\d{1,3})\s*(minutes?|mins?|hours?|hrs?|days?)\b/i);
  if (relativeMatch) {
    const amount = Number(relativeMatch[1]);
    const unit = relativeMatch[2].toLowerCase();
    if (/minute|min/.test(unit)) {
      scheduledAt.setMinutes(scheduledAt.getMinutes() + amount);
    } else if (/hour|hr/.test(unit)) {
      scheduledAt.setHours(scheduledAt.getHours() + amount);
    } else {
      scheduledAt.setDate(scheduledAt.getDate() + amount);
      scheduledAt.setHours(9, 0, 0, 0);
    }
    confidence = 0.94;
  }

  if (timeMatch) {
    let hour = Number(timeMatch[1]);
    const minute = timeMatch[2] ? Number(timeMatch[2].slice(1)) : 0;
    const meridiem = timeMatch[3]?.toLowerCase();
    if (meridiem === 'pm' && hour < 12) hour += 12;
    if (meridiem === 'am' && hour === 12) hour = 0;
    scheduledAt.setHours(hour, minute, 0, 0);
    if (scheduledAt <= now) scheduledAt.setDate(scheduledAt.getDate() + 1);
    confidence += 0.15;
  } else if (!relativeMatch) {
    scheduledAt.setHours(9, 0, 0, 0);
    if (scheduledAt <= now) scheduledAt.setDate(scheduledAt.getDate() + 1);
  }

  if (/tomorrow/i.test(text)) {
    scheduledAt.setDate(now.getDate() + 1);
    if (!timeMatch && !relativeMatch) scheduledAt.setHours(9, 0, 0, 0);
  } else if (/today/i.test(text)) {
    scheduledAt.setDate(now.getDate());
  } else if (/every\s+mon(day)?|next\s+mon(day)?/i.test(text)) {
    recurrence = 'weekly';
    const daysAhead = (1 - scheduledAt.getDay() + 7) % 7 || 7;
    scheduledAt.setDate(scheduledAt.getDate() + daysAhead);
  } else if (/every\s+tue(sday)?|next\s+tue(sday)?/i.test(text)) {
    recurrence = 'weekly';
    const daysAhead = (2 - scheduledAt.getDay() + 7) % 7 || 7;
    scheduledAt.setDate(scheduledAt.getDate() + daysAhead);
  } else if (/every\s+wed(nesday)?|next\s+wed(nesday)?/i.test(text)) {
    recurrence = 'weekly';
    const daysAhead = (3 - scheduledAt.getDay() + 7) % 7 || 7;
    scheduledAt.setDate(scheduledAt.getDate() + daysAhead);
  } else if (/every\s+thu(rsday)?|next\s+thu(rsday)?/i.test(text)) {
    recurrence = 'weekly';
    const daysAhead = (4 - scheduledAt.getDay() + 7) % 7 || 7;
    scheduledAt.setDate(scheduledAt.getDate() + daysAhead);
  } else if (/every\s+fri(day)?|next\s+fri(day)?/i.test(text)) {
    recurrence = 'weekly';
    const daysAhead = (5 - scheduledAt.getDay() + 7) % 7 || 7;
    scheduledAt.setDate(scheduledAt.getDate() + daysAhead);
  } else if (/every\s+sat(urday)?|next\s+sat(urday)?/i.test(text)) {
    recurrence = 'weekly';
    const daysAhead = (6 - scheduledAt.getDay() + 7) % 7 || 7;
    scheduledAt.setDate(scheduledAt.getDate() + daysAhead);
  } else if (/every\s+sun(day)?|next\s+sun(day)?/i.test(text)) {
    recurrence = 'weekly';
    const daysAhead = (0 - scheduledAt.getDay() + 7) % 7 || 7;
    scheduledAt.setDate(scheduledAt.getDate() + daysAhead);
  }

  if (!relativeMatch && !timeMatch) {
    if (/tomorrow morning/i.test(text)) scheduledAt.setHours(9, 0, 0, 0);
    else if (/tomorrow (?:afternoon|in the afternoon)/i.test(text)) scheduledAt.setHours(15, 0, 0, 0);
    else if (/tomorrow (?:evening|tonight|at night)/i.test(text)) scheduledAt.setHours(18, 0, 0, 0);
    else if (/morning/i.test(text)) scheduledAt.setHours(9, 0, 0, 0);
    else if (/afternoon/i.test(text)) scheduledAt.setHours(15, 0, 0, 0);
    else if (/evening|tonight/i.test(text)) scheduledAt.setHours(18, 0, 0, 0);
  }

  const beforeMatch = text.match(/(\d+)\s+days?\s+before/i);
  if (beforeMatch) {
    ambiguities.push('A reference date was not found. Review the date before saving.');
    confidence = Math.min(confidence, 0.45);
  }

  const cleanTitle = text
    .replace(/^remind\s+(?:me\s+)?(?:to\s+)?/i, '')
    .replace(/\bat\s+\d{1,2}(?::\d{2})?\s*(?:am|pm)\b/gi, '')
    .replace(/\bin\s+\d{1,3}\s*(?:minutes?|mins?|hours?|hrs?|days?)\b/gi, '')
    .replace(/\b(?:tomorrow|today|tonight|this morning|this afternoon|this evening)\b/gi, '')
    .replace(/\bevery\s+(?:day|week|month|year|weekday|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi, '')
    .replace(/\bevery\s+(?:mon|tue|wed|thu|fri|sat|sun)\b/gi, '')
    .replace(/\b(?:daily|weekly|monthly|yearly|annually)\b/gi, '')
    .replace(/\b(?:morning|afternoon|evening)\b/gi, '')
    .replace(/\b\d+\s+days?\s+before\b/gi, '')
    .replace(/\s+/g, ' ')
    .replace(/^to\s+/i, '')
    .trim();

  if (!relativeMatch && !timeMatch) ambiguities.push('No exact time was detected; the default is 9:00 AM.');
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
