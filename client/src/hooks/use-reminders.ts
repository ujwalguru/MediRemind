import { useState, useEffect } from 'react';
import { Reminder, ReminderAlert } from '@/lib/reminder-types';
import { reminderStorage } from '@/lib/storage';

export function useReminders() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [activeAlert, setActiveAlert] = useState<ReminderAlert | null>(null);

  // Load reminders on mount
  useEffect(() => {
    setReminders(reminderStorage.getReminders());
  }, []);

  // Save reminders whenever they change
  useEffect(() => {
    if (reminders.length > 0 || reminderStorage.getReminders().length > 0) {
      reminderStorage.saveReminders(reminders);
    }
  }, [reminders]);

  // Check for triggered reminders every second
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      
      for (const reminder of reminders) {
        if (!reminder.enabled) continue;
        
        // Check if snoozed
        if (reminder.snoozedUntil && now < reminder.snoozedUntil) continue;
        
        // Check if time matches
        if (reminder.time === currentTime) {
          // Avoid duplicate alerts within the same minute
          if (activeAlert?.reminder.id === reminder.id) continue;
          
          setActiveAlert({
            reminder,
            triggeredAt: now,
          });
          break;
        }
      }
    };

    const interval = setInterval(checkReminders, 1000);
    return () => clearInterval(interval);
  }, [reminders, activeAlert]);

  const addReminder = (reminderData: Omit<Reminder, 'id' | 'createdAt'>) => {
    const newReminder: Reminder = {
      ...reminderData,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    };
    
    setReminders(prev => [...prev, newReminder]);
  };

  const updateReminder = (id: string, updates: Partial<Reminder>) => {
    setReminders(prev => 
      prev.map(reminder => 
        reminder.id === id ? { ...reminder, ...updates } : reminder
      )
    );
  };

  const deleteReminder = (id: string) => {
    setReminders(prev => prev.filter(reminder => reminder.id !== id));
  };

  const snoozeReminder = (id: string, minutes: number = 5) => {
    const snoozedUntil = new Date();
    snoozedUntil.setMinutes(snoozedUntil.getMinutes() + minutes);
    
    updateReminder(id, { snoozedUntil });
    
    // If this is the active alert, dismiss it
    if (activeAlert?.reminder.id === id) {
      setActiveAlert(null);
    }
  };

  const toggleReminder = (id: string) => {
    const reminder = reminders.find(r => r.id === id);
    if (reminder) {
      updateReminder(id, { enabled: !reminder.enabled });
    }
  };

  const dismissAlert = () => {
    setActiveAlert(null);
  };

  const clearAllReminders = () => {
    setReminders([]);
  };

  const importReminders = (jsonData: string) => {
    const result = reminderStorage.importData(jsonData);
    if (result.success) {
      setReminders(reminderStorage.getReminders());
    }
    return result;
  };

  const exportReminders = () => {
    return reminderStorage.exportData();
  };

  return {
    reminders,
    activeAlert,
    addReminder,
    updateReminder,
    deleteReminder,
    snoozeReminder,
    toggleReminder,
    dismissAlert,
    clearAllReminders,
    importReminders,
    exportReminders,
  };
}
