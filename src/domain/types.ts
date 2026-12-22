export type ReminderStatus = 'scheduled' | 'completed' | 'snoozed' | 'auto_handled';

export type Reminder = {
  id: string;
  title: string;
  spokenText: string;
  category: string;
  scheduledAt: string;
  recurrence: 'once' | 'daily' | 'weekdays' | 'weekly' | 'monthly' | 'yearly';
  deliveryMode: 'speak' | 'notification' | 'visual';
  status: ReminderStatus;
  createdAt: string;
};

export type ParsedReminder = {
  title: string;
  spokenText: string;
  scheduledAt: Date;
  recurrence: Reminder['recurrence'];
  confidence: number;
  ambiguities: string[];
};
