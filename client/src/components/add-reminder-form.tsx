import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Save, Camera } from 'lucide-react';
import { Reminder } from '@/lib/reminder-types';
import { useToast } from '@/hooks/use-toast';

interface AddReminderFormProps {
  onAddReminder: (reminder: Omit<Reminder, 'id' | 'createdAt'>) => void;
}

export function AddReminderForm({ onAddReminder }: AddReminderFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    time: '',
    notes: '',
    photo: '',
    repeat: 'none' as 'none' | 'daily',
  });
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const { toast } = useToast();

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setFormData(prev => ({ ...prev, photo: result }));
        setPhotoPreview(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    
    if (!formData.name.trim() || !formData.time) {
      toast({
        title: "Validation Error",
        description: "Please fill in medicine name and time.",
        variant: "destructive",
      });
      return;
    }

    onAddReminder({
      name: formData.name.trim(),
      time: formData.time,
      notes: formData.notes.trim(),
      photo: formData.photo,
      repeat: formData.repeat,
      enabled: true,
    });

    // Reset form
    setFormData({
      name: '',
      time: '',
      notes: '',
      photo: '',
      repeat: 'none',
    });
    setPhotoPreview(null);

    toast({
      title: "Success",
      description: "Reminder added successfully!",
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="w-5 h-5 text-primary" />
          Add New Reminder
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="medicineName">
                Medicine Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="medicineName"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter medicine name"
                required
                data-testid="input-medicine-name"
              />
            </div>

            <div>
              <Label htmlFor="reminderTime">
                Reminder Time <span className="text-destructive">*</span>
              </Label>
              <Input
                id="reminderTime"
                type="time"
                value={formData.time}
                onChange={(e) => setFormData(prev => ({ ...prev, time: e.target.value }))}
                required
                data-testid="input-reminder-time"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Additional notes or instructions"
              rows={3}
              data-testid="textarea-notes"
            />
          </div>

          <div>
            <Label htmlFor="medicinePhoto">Medicine Photo (Optional)</Label>
            <div className="flex flex-col sm:flex-row gap-4">
              <Input
                id="medicinePhoto"
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePhotoChange}
                className="flex-1"
                data-testid="input-medicine-photo"
              />
              {photoPreview && (
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-border">
                  <img
                    src={photoPreview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                    data-testid="img-photo-preview"
                  />
                </div>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="repeatOption">Repeat</Label>
            <Select
              value={formData.repeat}
              onValueChange={(value: 'none' | 'daily') => 
                setFormData(prev => ({ ...prev, repeat: value }))
              }
            >
              <SelectTrigger data-testid="select-repeat-option">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                <SelectItem value="daily">Daily</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button type="submit" className="w-full" data-testid="button-save-reminder">
            <Save className="w-4 h-4 mr-2" />
            Save Reminder
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
