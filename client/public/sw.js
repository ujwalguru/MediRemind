// Medicine Reminder Service Worker
// Handles background notifications and sound alerts

const CACHE_NAME = 'medicine-reminder-v1';
const ALARM_SOUND_URL = 'https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg';

// Cache essential resources on install
self.addEventListener('install', (event) => {
  console.log('Service Worker installing...');
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll([
        '/',
        '/manifest.json',
        ALARM_SOUND_URL
      ]);
    })
  );
  self.skipWaiting();
});

// Activate and claim clients
self.addEventListener('activate', (event) => {
  console.log('Service Worker activating...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Handle background sync for reminders
self.addEventListener('sync', (event) => {
  console.log('Background sync triggered:', event.tag);
  
  if (event.tag === 'check-reminders') {
    event.waitUntil(checkRemindersInBackground());
  }
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('Notification clicked:', event.notification.tag);
  
  event.notification.close();
  
  // Focus or open the app
  event.waitUntil(
    clients.matchAll().then((clientList) => {
      for (const client of clientList) {
        if (client.url === self.registration.scope && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow('/');
      }
    })
  );
});

// Handle messages from main thread
self.addEventListener('message', (event) => {
  console.log('Service Worker received message:', event.data);
  
  if (event.data && event.data.type === 'SCHEDULE_REMINDER_CHECK') {
    scheduleReminderCheck();
  } else if (event.data && event.data.type === 'PLAY_NOTIFICATION_SOUND') {
    playNotificationSound(event.data.volume, event.data.isMuted);
  }
});

// Schedule periodic reminder checking
function scheduleReminderCheck() {
  // Use setTimeout for immediate checking, and register sync for background
  setTimeout(() => {
    checkRemindersInBackground();
  }, 1000);
  
  // Register background sync
  if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
    navigator.serviceWorker.ready.then((registration) => {
      return registration.sync.register('check-reminders');
    });
  }
}

// Check reminders in background
async function checkRemindersInBackground() {
  try {
    // Get reminders from IndexedDB or send message to main thread
    const clients = await self.clients.matchAll();
    
    if (clients.length > 0) {
      // If main app is open, delegate to it
      clients[0].postMessage({ type: 'CHECK_REMINDERS_REQUEST' });
      return;
    }
    
    // If no clients, check reminders ourselves
    const reminders = await getRemindersFromStorage();
    const soundSettings = await getSoundSettingsFromStorage();
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    for (const reminder of reminders) {
      if (!reminder.enabled) continue;
      
      // Check if snoozed
      if (reminder.snoozedUntil && now < new Date(reminder.snoozedUntil)) continue;
      
      // Check if time matches
      if (reminder.time === currentTime) {
        await showBackgroundNotification(reminder, soundSettings);
        break; // Only show one notification at a time
      }
    }
    
    // Schedule next check
    setTimeout(() => checkRemindersInBackground(), 60000); // Check every minute in background
    
  } catch (error) {
    console.error('Error checking reminders in background:', error);
  }
}

// Show notification with sound in background
async function showBackgroundNotification(reminder, soundSettings) {
  try {
    // Play sound if not muted
    if (!soundSettings.isMuted) {
      await playNotificationSound(soundSettings.volume, false);
    }
    
    // Show persistent notification
    const options = {
      body: reminder.notes || 'Time to take your medicine!',
      icon: reminder.photo || '/favicon.ico',
      badge: '/favicon.ico',
      tag: `reminder-${reminder.id}`,
      requireInteraction: true, // Keep notification until user interacts
      silent: false, // Allow system sound
      vibrate: [200, 100, 200], // Vibration pattern for mobile
      actions: [
        {
          action: 'snooze',
          title: 'Snooze 5 min',
          icon: '/favicon.ico'
        },
        {
          action: 'dismiss',
          title: 'Dismiss',
          icon: '/favicon.ico'
        }
      ],
      data: {
        reminderId: reminder.id,
        reminderName: reminder.name,
        originalTime: reminder.time
      }
    };
    
    await self.registration.showNotification(
      `Time for ${reminder.name}`,
      options
    );
    
  } catch (error) {
    console.error('Error showing background notification:', error);
  }
}

// Play notification sound
async function playNotificationSound(volume = 50, isMuted = false) {
  if (isMuted) return;
  
  try {
    // Try to play cached sound
    const cache = await caches.open(CACHE_NAME);
    const soundResponse = await cache.match(ALARM_SOUND_URL);
    
    if (soundResponse) {
      const soundBlob = await soundResponse.blob();
      const audio = new Audio(URL.createObjectURL(soundBlob));
      audio.volume = volume / 100;
      await audio.play();
      
      // Stop after 5 seconds
      setTimeout(() => {
        audio.pause();
        audio.currentTime = 0;
      }, 5000);
    }
  } catch (error) {
    console.log('Could not play sound in background:', error);
    // Fallback to system notification sound
  }
}

// Get reminders from localStorage via clients or direct access
async function getRemindersFromStorage() {
  try {
    // Try to get from localStorage if available
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem('medicine-reminders');
      if (stored) {
        const reminders = JSON.parse(stored);
        return reminders.map((r) => ({
          ...r,
          createdAt: new Date(r.createdAt),
          snoozedUntil: r.snoozedUntil ? new Date(r.snoozedUntil) : undefined,
        }));
      }
    }
    return [];
  } catch (error) {
    console.error('Error getting reminders from storage:', error);
    return [];
  }
}

// Get sound settings from localStorage
async function getSoundSettingsFromStorage() {
  try {
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem('medicine-reminder-sound-settings');
      if (stored) {
        return JSON.parse(stored);
      }
    }
    return { volume: 50, isMuted: false };
  } catch (error) {
    console.error('Error getting sound settings from storage:', error);
    return { volume: 50, isMuted: false };
  }
}

// Handle notification action clicks (snooze/dismiss)
self.addEventListener('notificationaction', (event) => {
  const { action, notification } = event;
  const { reminderId } = notification.data;
  
  console.log('Notification action clicked:', action, reminderId);
  
  event.notification.close();
  
  event.waitUntil(
    (async () => {
      if (action === 'snooze') {
        await handleSnoozeAction(reminderId);
      } else if (action === 'dismiss') {
        await handleDismissAction(reminderId);
      }
      
      // Try to communicate with main app if open
      const clients = await self.clients.matchAll();
      if (clients.length > 0) {
        clients[0].postMessage({
          type: 'NOTIFICATION_ACTION',
          action,
          reminderId
        });
      }
    })()
  );
});

// Handle snooze action in background
async function handleSnoozeAction(reminderId) {
  try {
    const reminders = await getRemindersFromStorage();
    const reminderIndex = reminders.findIndex(r => r.id === reminderId);
    
    if (reminderIndex !== -1) {
      const snoozedUntil = new Date();
      snoozedUntil.setMinutes(snoozedUntil.getMinutes() + 5);
      
      reminders[reminderIndex].snoozedUntil = snoozedUntil;
      
      // Save back to storage
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('medicine-reminders', JSON.stringify(reminders));
      }
    }
  } catch (error) {
    console.error('Error handling snooze action:', error);
  }
}

// Handle dismiss action in background
async function handleDismissAction(reminderId) {
  // For dismiss, we just close the notification
  // The reminder remains active for future occurrences
  console.log('Dismissed reminder:', reminderId);
}

// Start background checking when service worker loads
console.log('Service Worker loaded, starting background reminder checking...');
scheduleReminderCheck();