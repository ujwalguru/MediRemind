import { Reminder, SoundSettings } from './reminder-types';

const REMINDERS_KEY = 'medicine-reminders';
const SOUND_SETTINGS_KEY = 'medicine-reminder-sound-settings';

export const reminderStorage = {
  getReminders(): Reminder[] {
    try {
      const stored = localStorage.getItem(REMINDERS_KEY);
      if (!stored) return [];
      
      const reminders = JSON.parse(stored);
      return reminders.map((r: any) => ({
        ...r,
        createdAt: new Date(r.createdAt),
        snoozedUntil: r.snoozedUntil ? new Date(r.snoozedUntil) : undefined,
      }));
    } catch (error) {
      console.error('Error loading reminders:', error);
      return [];
    }
  },

  saveReminders(reminders: Reminder[]): void {
    try {
      localStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders));
    } catch (error) {
      console.error('Error saving reminders:', error);
      throw new Error('Failed to save reminders. Storage may be full.');
    }
  },

  getSoundSettings(): SoundSettings {
    try {
      const stored = localStorage.getItem(SOUND_SETTINGS_KEY);
      if (!stored) return { volume: 50, isMuted: false };
      return JSON.parse(stored);
    } catch (error) {
      console.error('Error loading sound settings:', error);
      return { volume: 50, isMuted: false };
    }
  },

  saveSoundSettings(settings: SoundSettings): void {
    try {
      localStorage.setItem(SOUND_SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error('Error saving sound settings:', error);
    }
  },

  exportData(): string {
    const reminders = this.getReminders();
    const soundSettings = this.getSoundSettings();
    
    return JSON.stringify({
      reminders,
      soundSettings,
      exportedAt: new Date().toISOString(),
    }, null, 2);
  },

  importData(jsonData: string): { success: boolean; message: string } {
    try {
      const data = JSON.parse(jsonData);
      
      if (!data.reminders || !Array.isArray(data.reminders)) {
        return { success: false, message: 'Invalid backup format: missing reminders array' };
      }

      // Validate reminder structure
      for (const reminder of data.reminders) {
        if (!reminder.id || !reminder.name || !reminder.time) {
          return { success: false, message: 'Invalid backup format: malformed reminder data' };
        }
      }

      this.saveReminders(data.reminders);
      
      if (data.soundSettings) {
        this.saveSoundSettings(data.soundSettings);
      }

      return { success: true, message: 'Data imported successfully' };
    } catch (error) {
      return { success: false, message: 'Failed to parse backup file' };
    }
  },
};
