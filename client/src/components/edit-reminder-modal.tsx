import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Edit, Save, X } from 'lucide-react';
import { Reminder } from '@/lib/reminder-types';
import { useToast } from '@/hooks/use-toast';

interface EditReminderModalProps {
  reminder: Reminder | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (id: string, updates: Partial<Reminder>) => void;
}

export function EditReminderModal({ reminder, isOpen, onClose, onUpdate }: EditReminderModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    time: '',
    notes: '',
    photo: '',
    repeat: 'none' as 'none' | 'daily',
  });
  const { toast } = useToast();

  useEffect(() => {
    if (reminder) {
      setFormData({
        name: reminder.name,
        time: reminder.time,
        notes: reminder.notes || '',
        photo: reminder.photo || '',
        repeat: reminder.repeat,
      });
    }
  }, [reminder]);

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setFormData(prev => ({ ...prev, photo: result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    
    if (!reminder) return;
    
    if (!formData.name.trim() || !formData.time) {
      toast({
        title: "Validation Error",
        description: "Please fill in medicine name and time.",
        variant: "destructive",
      });
      return;
    }

    onUpdate(reminder.id, {
      name: formData.name.trim(),
      time: formData.time,
      notes: formData.notes.trim(),
      photo: formData.photo,
      repeat: formData.repeat,
    });

    onClose();
    
    toast({
      title: "Success",
      description: "Reminder updated successfully!",
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg" data-testid="modal-edit-reminder">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit className="w-5 h-5 text-primary" />
            Edit Reminder
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="editMedicineName">
              Medicine Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="editMedicineName"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              required
              data-testid="input-edit-medicine-name"
            />
          </div>

          <div>
            <Label htmlFor="editReminderTime">
              Reminder Time <span className="text-destructive">*</span>
            </Label>
            <Input
              id="editReminderTime"
              type="time"
              value={formData.time}
              onChange={(e) => setFormData(prev => ({ ...prev, time: e.target.value }))}
              required
              data-testid="input-edit-reminder-time"
            />
          </div>

          <div>
            <Label htmlFor="editNotes">Notes (Optional)</Label>
            <Textarea
              id="editNotes"
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              rows={3}
              data-testid="textarea-edit-notes"
            />
          </div>

          <div>
            <Label htmlFor="editMedicinePhoto">Update Photo (Optional)</Label>
            <Input
              id="editMedicinePhoto"
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handlePhotoChange}
              data-testid="input-edit-medicine-photo"
            />
            {formData.photo && (
              <div className="mt-2 w-16 h-16 rounded-full overflow-hidden border-2 border-border">
                <img
                  src={formData.photo}
                  alt="Current photo"
                  className="w-full h-full object-cover"
                  data-testid="img-edit-photo-preview"
                />
              </div>
            )}
          </div>

          <div>
            <Label htmlFor="editRepeatOption">Repeat</Label>
            <Select
              value={formData.repeat}
              onValueChange={(value: 'none' | 'daily') => 
                setFormData(prev => ({ ...prev, repeat: value }))
              }
            >
              <SelectTrigger data-testid="select-edit-repeat-option">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                <SelectItem value="daily">Daily</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              className="flex-1"
              data-testid="button-cancel-edit"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              data-testid="button-update-reminder"
            >
              <Save className="w-4 h-4 mr-2" />
              Update
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
