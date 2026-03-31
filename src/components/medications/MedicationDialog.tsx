import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Medication } from './MedicationList';

interface MedicationDialogProps {
  open: boolean;
  medication: Medication | null;
  onClose: (refresh: boolean) => void;
}

export const MedicationDialog = ({ open, medication, onClose }: MedicationDialogProps) => {
  const [formData, setFormData] = useState({
    drug_name: '',
    dosage: '',
    frequency: '',
    start_date: '',
    end_date: '',
  });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (medication) {
      setFormData({
        drug_name: medication.drug_name,
        dosage: medication.dosage,
        frequency: medication.frequency,
        start_date: medication.start_date,
        end_date: medication.end_date || '',
      });
    } else {
      setFormData({
        drug_name: '',
        dosage: '',
        frequency: '',
        start_date: new Date().toISOString().split('T')[0],
        end_date: '',
      });
    }
  }, [medication, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const payload = {
        ...formData,
        user_id: user.id,
        end_date: formData.end_date || null,
      };

      if (medication) {
        const { error } = await supabase
          .from('medications')
          .update(payload)
          .eq('id', medication.id);
        if (error) throw error;
      } else {
        const { data: insertedMed, error } = await supabase
          .from('medications')
          .insert([payload])
          .select()
          .single();
        
        if (error) throw error;

        // Create default notification preferences for new medication
        // Parse frequency to determine reminder times
        const frequency = formData.frequency.toLowerCase();
        const reminderTimes: string[] = [];

        if (frequency.includes('daily') || frequency.includes('once')) {
          reminderTimes.push('09:00:00'); // 9 AM daily
        } else if (frequency.includes('twice')) {
          reminderTimes.push('09:00:00', '21:00:00'); // 9 AM and 9 PM
        } else if (frequency.includes('three') || frequency.includes('3')) {
          reminderTimes.push('08:00:00', '14:00:00', '20:00:00'); // 8 AM, 2 PM, 8 PM
        } else {
          reminderTimes.push('09:00:00'); // Default to 9 AM
        }

        // Insert notification preferences
        const preferences = reminderTimes.map(time => ({
          user_id: user.id,
          notification_type: 'medication',
          scheduled_time: time,
          enabled: true,
        }));

        const { error: prefError } = await supabase
          .from('notification_preferences')
          .insert(preferences);

        if (prefError) {
          console.error('Error creating notification preferences:', prefError);
          // Don't throw error, medication is already created
        }
      }

      toast({
        title: 'Success',
        description: `Medication ${medication ? 'updated' : 'added'} successfully`,
      });
      onClose(true);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose(false)}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{medication ? 'Edit' : 'Add'} Medication</DialogTitle>
          <DialogDescription>
            {medication ? 'Update medication details' : 'Add a new medication to your list'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="drug_name">Medication Name *</Label>
              <Input
                id="drug_name"
                value={formData.drug_name}
                onChange={(e) => setFormData({ ...formData, drug_name: e.target.value })}
                placeholder="e.g., Aspirin"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dosage">Dosage *</Label>
              <Input
                id="dosage"
                value={formData.dosage}
                onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
                placeholder="e.g., 500mg"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="frequency">Frequency *</Label>
              <Input
                id="frequency"
                value={formData.frequency}
                onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                placeholder="e.g., Once daily"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start_date">Start Date *</Label>
                <Input
                  id="start_date"
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end_date">End Date (Optional)</Label>
                <Input
                  id="end_date"
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onClose(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : medication ? 'Update' : 'Add'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
