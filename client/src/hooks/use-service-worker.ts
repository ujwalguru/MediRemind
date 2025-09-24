import { useState, useEffect } from 'react';

export function useServiceWorker() {
  const [isSupported, setIsSupported] = useState(false);
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const [isRegistered, setIsRegistered] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      setIsSupported(true);
      registerServiceWorker();
    }
  }, []);

  const registerServiceWorker = async () => {
    try {
      const reg = await navigator.serviceWorker.register('/sw.js', {
        scope: '/'
      });

      setRegistration(reg);
      setIsRegistered(true);

      console.log('Service Worker registered successfully:', reg.scope);

      // Listen for messages from service worker
      navigator.serviceWorker.addEventListener('message', handleServiceWorkerMessage);

      // Check for updates
      reg.addEventListener('updatefound', () => {
        const newWorker = reg.installing;
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              console.log('New service worker version available');
            }
          });
        }
      });

    } catch (error) {
      console.error('Service Worker registration failed:', error);
    }
  };

  const handleServiceWorkerMessage = (event: MessageEvent) => {
    console.log('Message from Service Worker:', event.data);
    
    if (event.data?.type === 'CHECK_REMINDERS_REQUEST') {
      // Service worker is requesting reminder check
      // This will be handled by the main reminder system
      window.dispatchEvent(new CustomEvent('sw-check-reminders'));
    } else if (event.data?.type === 'NOTIFICATION_ACTION') {
      // Handle notification actions from service worker
      const { action, reminderId } = event.data;
      window.dispatchEvent(new CustomEvent('sw-notification-action', {
        detail: { action, reminderId }
      }));
    }
  };

  const sendMessageToServiceWorker = (message: any) => {
    if (registration && registration.active) {
      registration.active.postMessage(message);
    }
  };

  const scheduleBackgroundCheck = () => {
    sendMessageToServiceWorker({
      type: 'SCHEDULE_REMINDER_CHECK'
    });
  };

  const playBackgroundSound = (volume: number, isMuted: boolean) => {
    sendMessageToServiceWorker({
      type: 'PLAY_NOTIFICATION_SOUND',
      volume,
      isMuted
    });
  };

  return {
    isSupported,
    isRegistered,
    registration,
    scheduleBackgroundCheck,
    playBackgroundSound,
    sendMessageToServiceWorker
  };
}