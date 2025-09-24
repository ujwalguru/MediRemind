import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Clock, Check, AlarmClockOff } from 'lucide-react';
import { ReminderAlert } from '@/lib/reminder-types';
import { useSound } from '@/hooks/use-sound';
import { useNotifications } from '@/hooks/use-notifications';
import { useEffect } from 'react';

interface ReminderAlertModalProps {
  alert: ReminderAlert | null;
  onSnooze: (id: string) => void;
  onDismiss: () => void;
}

export function ReminderAlertModal({ alert, onSnooze, onDismiss }: ReminderAlertModalProps) {
  const { playAlarm, stopAlarm } = useSound();
  const { showNotification, permission } = useNotifications();

  useEffect(() => {
    if (alert) {
      // Play alarm sound
      playAlarm();

      // Show browser notification if permission granted
      if (permission === 'granted') {
        showNotification(
          `Time for ${alert.reminder.name}`,
          {
            body: alert.reminder.notes || 'Medicine reminder',
            icon: alert.reminder.photo || undefined,
            tag: `reminder-${alert.reminder.id}`,
          }
        ).then((notification) => {
          if (notification) {
            notification.onclick = () => {
              notification.close();
              window.focus();
            };
          }
        });
      }
    } else {
      // Stop alarm when modal closes
      stopAlarm();
    }

    return () => {
      stopAlarm();
    };
  }, [alert, playAlarm, stopAlarm, showNotification, permission]);

  if (!alert) return null;

  const handleSnooze = () => {
    onSnooze(alert.reminder.id);
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  return (
    <Dialog open={true} onOpenChange={onDismiss}>
      <DialogContent className="sm:max-w-md" data-testid="modal-reminder-alert">
        <div className="text-center p-6">
          <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center overflow-hidden border-4 border-primary glow-animation">
            {alert.reminder.photo ? (
              <img
                src={alert.reminder.photo}
                alt={alert.reminder.name}
                className="w-full h-full object-cover"
                data-testid="img-alert-medicine-photo"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                <span className="text-primary text-2xl font-bold">
                  {alert.reminder.name.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>
          
          <h2 
            className="text-2xl font-bold text-card-foreground mb-2"
            data-testid="text-alert-medicine-name"
          >
            {alert.reminder.name}
          </h2>
          
          <p 
            className="text-lg text-primary font-semibold mb-4"
            data-testid="text-alert-time"
          >
            Time to take your medicine! ({formatTime(alert.reminder.time)})
          </p>
          
          {alert.reminder.notes && (
            <p 
              className="text-muted-foreground mb-6"
              data-testid="text-alert-notes"
            >
              {alert.reminder.notes}
            </p>
          )}
          
          <div className="flex gap-3">
            <Button
              onClick={handleSnooze}
              className="flex-1 bg-chart-4 text-white hover:bg-chart-4/80"
              data-testid="button-snooze-alert"
            >
              <AlarmClockOff className="w-4 h-4 mr-2" />
              AlarmClockOff (5 min)
            </Button>
            
            <Button
              onClick={onDismiss}
              className="flex-1"
              data-testid="button-dismiss-alert"
            >
              <Check className="w-4 h-4 mr-2" />
              Dismiss
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
