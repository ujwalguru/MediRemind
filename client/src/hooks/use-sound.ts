import { useState, useEffect, useRef } from 'react';
import { SoundSettings } from '@/lib/reminder-types';
import { reminderStorage } from '@/lib/storage';

export function useSound() {
  const [soundSettings, setSoundSettings] = useState<SoundSettings>({ volume: 50, isMuted: false });
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Load sound settings on mount
  useEffect(() => {
    setSoundSettings(reminderStorage.getSoundSettings());
    
    // Create audio element
    audioRef.current = new Audio('https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg');
    audioRef.current.preload = 'auto';
    
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Save settings when they change
  useEffect(() => {
    reminderStorage.saveSoundSettings(soundSettings);
    
    // Update audio volume
    if (audioRef.current) {
      audioRef.current.volume = soundSettings.isMuted ? 0 : soundSettings.volume / 100;
    }
  }, [soundSettings]);

  const updateVolume = (volume: number) => {
    setSoundSettings(prev => ({ ...prev, volume }));
  };

  const toggleMute = () => {
    setSoundSettings(prev => ({ ...prev, isMuted: !prev.isMuted }));
  };

  const playAlarm = async () => {
    if (!audioRef.current || soundSettings.isMuted) return;
    
    try {
      audioRef.current.currentTime = 0;
      await audioRef.current.play();
    } catch (error) {
      console.error('Failed to play alarm sound:', error);
    }
  };

  const stopAlarm = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const testSound = async () => {
    await playAlarm();
    // Stop after 2 seconds for test
    setTimeout(stopAlarm, 2000);
  };

  return {
    soundSettings,
    updateVolume,
    toggleMute,
    playAlarm,
    stopAlarm,
    testSound,
  };
}
