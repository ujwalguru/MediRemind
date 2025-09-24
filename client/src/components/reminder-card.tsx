import { Clock, Play, Pause, Edit, Trash2, AlarmClockOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Reminder } from '@/lib/reminder-types';

interface ReminderCardProps {
  reminder: Reminder;
  onSnooze: (id: string) => void;
  onToggle: (id: string) => void;
  onEdit: (reminder: Reminder) => void;
  onDelete: (id: string) => void;
}

export function ReminderCard({ reminder, onSnooze, onToggle, onEdit, onDelete }: ReminderCardProps) {
  const isDisabled = !reminder.enabled;
  const isSnoozed = reminder.snoozedUntil && new Date() < reminder.snoozedUntil;
  
  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const formatSnoozedTime = (date: Date) => {
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHour = hours % 12 || 12;
    const paddedMinutes = minutes.toString().padStart(2, '0');
    return `${displayHour}:${paddedMinutes} ${ampm}`;
  };

  const getDisplayTime = () => {
    if (isSnoozed && reminder.snoozedUntil) {
      return formatSnoozedTime(reminder.snoozedUntil);
    }
    return formatTime(reminder.time);
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this reminder?')) {
      onDelete(reminder.id);
    }
  };

  return (
    <Card 
      className={`reminder-card transition-all duration-200 hover:shadow-md hover:-translate-y-1 ${
        isDisabled ? 'opacity-60' : ''
      }`}
      data-testid={`card-reminder-${reminder.id}`}
    >
      <CardContent className="p-6">
        <div className="flex items-start gap-4 mb-4">
          {/* Circular Photo */}
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center overflow-hidden border-2 border-border shrink-0">
            {reminder.photo ? (
              <img
                src={reminder.photo}
                alt={reminder.name}
                className="w-full h-full object-cover"
                data-testid={`img-reminder-photo-${reminder.id}`}
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                <span className="text-primary text-lg font-semibold">
                  {reminder.name.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>
          
          <div className="flex-1 min-w-0">
            <h3 
              className="font-semibold text-card-foreground text-lg truncate"
              data-testid={`text-reminder-name-${reminder.id}`}
            >
              {reminder.name}
            </h3>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4 text-primary" />
                <span 
                  className="text-primary font-medium"
                  data-testid={`text-reminder-time-${reminder.id}`}
                >
                  {getDisplayTime()}
                </span>
              </div>
              
              {reminder.repeat === 'daily' && (
                <Badge variant="secondary" className="bg-chart-2 text-white">
                  Daily
                </Badge>
              )}
              
              {isSnoozed && (
                <Badge variant="secondary" className="bg-chart-4 text-white">
                  Snoozed
                </Badge>
              )}
            </div>
          </div>
        </div>
        
        {reminder.notes && (
          <p 
            className="text-muted-foreground text-sm mb-4"
            data-testid={`text-reminder-notes-${reminder.id}`}
          >
            {reminder.notes}
          </p>
        )}
        
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => onSnooze(reminder.id)}
            size="sm"
            variant="secondary"
            className="bg-chart-4 text-white hover:bg-chart-4/80"
            data-testid={`button-snooze-${reminder.id}`}
          >
            <AlarmClockOff className="w-3 h-3 mr-1" />
            AlarmClockOff
          </Button>
          
          <Button
            onClick={() => onToggle(reminder.id)}
            size="sm"
            variant="secondary"
            className="bg-chart-2 text-white hover:bg-chart-2/80"
            data-testid={`button-toggle-${reminder.id}`}
          >
            {isDisabled ? (
              <>
                <Play className="w-3 h-3 mr-1" />
                Enable
              </>
            ) : (
              <>
                <Pause className="w-3 h-3 mr-1" />
                Disable
              </>
            )}
          </Button>
          
          <Button
            onClick={() => onEdit(reminder)}
            size="sm"
            data-testid={`button-edit-${reminder.id}`}
          >
            <Edit className="w-3 h-3 mr-1" />
            Edit
          </Button>
          
          <Button
            onClick={handleDelete}
            size="sm"
            variant="destructive"
            data-testid={`button-delete-${reminder.id}`}
          >
            <Trash2 className="w-3 h-3 mr-1" />
            Delete
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
