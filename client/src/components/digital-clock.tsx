import { useState, useEffect } from 'react';

export function DigitalClock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const timeString = time.toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const ampm = time.toLocaleTimeString('en-US', {
    hour12: true,
  }).slice(-2);

  return (
    <div className="flex items-center justify-center md:justify-start gap-4">
      <div 
        className="text-4xl md:text-6xl font-mono font-bold text-primary" 
        data-testid="digital-clock-time"
      >
        {timeString}
      </div>
      <div 
        className="text-xl md:text-2xl font-semibold text-muted-foreground"
        data-testid="digital-clock-ampm"
      >
        {ampm}
      </div>
    </div>
  );
}
