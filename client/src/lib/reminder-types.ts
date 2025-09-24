export interface Reminder {
  id: string;
  name: string;
  time: string; // HH:MM format
  notes?: string;
  photo?: string; // base64 encoded image
  repeat: 'none' | 'daily';
  enabled: boolean;
  snoozedUntil?: Date;
  createdAt: Date;
}

export interface ReminderAlert {
  reminder: Reminder;
  triggeredAt: Date;
}

export type SoundSettings = {
  volume: number;
  isMuted: boolean;
};
