import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PillBottle, Bell, BellOff, Database, Download, Upload } from 'lucide-react';
import { DigitalClock } from '@/components/digital-clock';
import { SoundControls } from '@/components/sound-controls';
import { AddReminderForm } from '@/components/add-reminder-form';
import { ReminderCard } from '@/components/reminder-card';
import { ReminderAlertModal } from '@/components/reminder-alert-modal';
import { EditReminderModal } from '@/components/edit-reminder-modal';
import { useReminders } from '@/hooks/use-reminders';
import { useNotifications } from '@/hooks/use-notifications';
import { useServiceWorker } from '@/hooks/use-service-worker';
import { useToast } from '@/hooks/use-toast';
import { Reminder } from '@/lib/reminder-types';

export default function MedicineReminder() {
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const { 
    reminders, 
    activeAlert, 
    addReminder, 
    updateReminder, 
    deleteReminder, 
    snoozeReminder, 
    toggleReminder, 
    dismissAlert,
    importReminders,
    exportReminders 
  } = useReminders();
  const { requestPermission, permission } = useNotifications();
  const { isRegistered, scheduleBackgroundCheck } = useServiceWorker();
  const { toast } = useToast();

  // Request notification permission on mount
  useEffect(() => {
    if (permission === 'default') {
      requestPermission().then((granted) => {
        if (granted) {
          toast({
            title: "Notifications Enabled",
            description: "You'll receive browser notifications even when the browser is closed.",
          });
        } else {
          toast({
            title: "Notifications Disabled",
            description: "You'll only see in-app alerts for reminders.",
            variant: "destructive",
          });
        }
      });
    }
  }, []);

  // Initialize service worker for background notifications
  useEffect(() => {
    if (isRegistered && permission === 'granted') {
      // Schedule background reminder checking
      scheduleBackgroundCheck();
      
      toast({
        title: "Background Notifications Ready",
        description: "You'll receive reminders even when the browser is closed.",
      });
    }
  }, [isRegistered, permission, scheduleBackgroundCheck]);

  // Listen for service worker messages
  useEffect(() => {
    const handleServiceWorkerAction = (event: CustomEvent) => {
      const { action, reminderId } = event.detail;
      
      if (action === 'snooze') {
        snoozeReminder(reminderId);
        toast({
          title: "Reminder Snoozed",
          description: "Reminder has been snoozed for 5 minutes.",
        });
      } else if (action === 'dismiss') {
        dismissAlert();
        toast({
          title: "Reminder Dismissed",
          description: "Reminder has been dismissed.",
        });
      }
    };

    window.addEventListener('sw-notification-action', handleServiceWorkerAction as EventListener);
    
    return () => {
      window.removeEventListener('sw-notification-action', handleServiceWorkerAction as EventListener);
    };
  }, [snoozeReminder, dismissAlert, toast]);

  const handleExportData = () => {
    try {
      const data = exportReminders();
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `medicine-reminders-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      URL.revokeObjectURL(url);
      
      toast({
        title: "Export Successful",
        description: "Backup file has been downloaded.",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export data. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const jsonData = e.target?.result as string;
        const result = importReminders(jsonData);
        
        toast({
          title: result.success ? "Import Successful" : "Import Failed",
          description: result.message,
          variant: result.success ? "default" : "destructive",
        });
      } catch (error) {
        toast({
          title: "Import Failed",
          description: "Failed to read the backup file.",
          variant: "destructive",
        });
      }
    };
    reader.readAsText(file);
    
    // Reset input
    event.target.value = '';
  };

  const handleEditReminder = (reminder: Reminder) => {
    setEditingReminder(reminder);
  };

  const handleUpdateReminder = (id: string, updates: Partial<Reminder>) => {
    updateReminder(id, updates);
    setEditingReminder(null);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            {/* Title and Clock */}
            <div className="text-center md:text-left">
              <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                <PillBottle className="inline w-8 h-8 text-primary mr-2" />
                Medicine Reminder
              </h1>
              <DigitalClock />
            </div>

            {/* Sound Controls */}
            <SoundControls />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Add Reminder Form */}
        <div className="mb-8">
          <AddReminderForm onAddReminder={addReminder} />
        </div>

        {/* Data Management */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5 text-primary" />
              Data Management
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                onClick={handleExportData}
                variant="secondary"
                className="flex-1"
                data-testid="button-export-data"
              >
                <Download className="w-4 h-4 mr-2" />
                Export Backup
              </Button>
              
              <Label className="flex-1">
                <Button
                  variant="outline"
                  className="w-full"
                  asChild
                  data-testid="button-import-data"
                >
                  <span>
                    <Upload className="w-4 h-4 mr-2" />
                    Import Backup
                  </span>
                </Button>
                <Input
                  type="file"
                  accept=".json"
                  onChange={handleImportData}
                  className="sr-only"
                />
              </Label>
            </div>
          </CardContent>
        </Card>

        {/* Reminders Grid */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <Bell className="w-5 h-5 text-primary" />
              Active Reminders
            </h2>
            <span 
              className="text-sm text-muted-foreground"
              data-testid="text-reminder-count"
            >
              {reminders.length} {reminders.length === 1 ? 'reminder' : 'reminders'}
            </span>
          </div>

          {reminders.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reminders.map((reminder) => (
                <ReminderCard
                  key={reminder.id}
                  reminder={reminder}
                  onSnooze={snoozeReminder}
                  onToggle={toggleReminder}
                  onEdit={handleEditReminder}
                  onDelete={deleteReminder}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12" data-testid="empty-state-reminders">
              <BellOff className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-muted-foreground mb-2">
                No reminders yet
              </h3>
              <p className="text-muted-foreground">
                Add your first medicine reminder to get started.
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Modals */}
      <ReminderAlertModal
        alert={activeAlert}
        onSnooze={snoozeReminder}
        onDismiss={dismissAlert}
      />

      <EditReminderModal
        reminder={editingReminder}
        isOpen={!!editingReminder}
        onClose={() => setEditingReminder(null)}
        onUpdate={handleUpdateReminder}
      />
    </div>
  );
}
