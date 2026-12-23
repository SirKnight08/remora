export type ReminderStatus = 'scheduled' | 'completed' | 'snoozed' | 'auto_handled';
export type QuietHoursPolicy = 'suppress' | 'defer' | 'visual';
export type MissedPolicy = 'catch_up' | 'next_window' | 'auto_handle' | 'leave_pending';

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
  timezone?: string;
  quietHoursEnabled?: boolean;
  quietHoursStart?: string;
  quietHoursEnd?: string;
  quietHoursPolicy?: QuietHoursPolicy;
  unansweredTimeoutMinutes?: number;
  missedPolicy?: MissedPolicy;
};

export type ParsedReminder = {
  title: string;
  spokenText: string;
  scheduledAt: Date;
  recurrence: Reminder['recurrence'];
  confidence: number;
  ambiguities: string[];
};
