import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, Edit, Pill } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { MedicationDialog } from './MedicationDialog';
import { SkeletonMedicationList } from '@/components/ui/skeleton-components';
export interface Medication {
  id: string;
  drug_name: string;
  dosage: string;
  frequency: string;
  start_date: string;
  end_date: string | null;
  next_alert_time: string | null;
}
export const MedicationList = () => {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMed, setEditingMed] = useState<Medication | null>(null);
  const { toast } = useToast();
  useEffect(() => {
    fetchMedications(true);
  }, []);
  const fetchMedications = async (isInitial = false) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        if (isInitial) setIsInitialLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from('medications')
        .select('*')
        .order('start_date', { ascending: false });
      if (error) throw error;
      setMedications(data || []);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      if (isInitial) setIsInitialLoading(false);
    }
  };
  const deleteMedication = async (id: string) => {
    try {
      const {
        error
      } = await supabase.from('medications').delete().eq('id', id);
      if (error) throw error;
      toast({
        title: 'Success',
        description: 'Medication deleted successfully'
      });
      fetchMedications();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      });
    }
  };
  const handleEdit = (med: Medication) => {
    setEditingMed(med);
    setDialogOpen(true);
  };
  const handleAdd = () => {
    setEditingMed(null);
    setDialogOpen(true);
  };
  const handleDialogClose = (refresh: boolean) => {
    setDialogOpen(false);
    setEditingMed(null);
    if (refresh) fetchMedications(false);
  };

  if (isInitialLoading) {
    return <SkeletonMedicationList />;
  }
  return <>
      <Card className="card-shadow">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center">
              <Pill className="w-5 h-5 mr-2 text-accent" />
              My Current Medications
            </span>
            <Button onClick={handleAdd} size="sm" className="font-bold rounded-md bg-primary text-primary-foreground text-sm">
              <Plus className="w-4 h-4 mr-2" />
              Add Medication
            </Button>
          </CardTitle>
          <CardDescription>
            Track your medications and dosage schedules
          </CardDescription>
        </CardHeader>
        <CardContent>
          {medications.length === 0 ? <div className="text-center py-8">
              <Pill className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
              <p className="text-muted-foreground mb-4">No medications added yet</p>
              <Button onClick={handleAdd} variant="outline">
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Medication
              </Button>
            </div> : <div className="space-y-3">
              {medications.map(med => <div key={med.id} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors">
                  <div className="flex-1">
                    <h4 className="font-semibold">{med.drug_name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {med.dosage} • {med.frequency}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Started: {new Date(med.start_date).toLocaleDateString()}
                      {med.end_date && ` • Ends: ${new Date(med.end_date).toLocaleDateString()}`}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={() => handleEdit(med)} size="sm" variant="ghost">
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button onClick={() => deleteMedication(med.id)} size="sm" variant="ghost" className="text-destructive hover:text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>)}
            </div>}
        </CardContent>
      </Card>

      <MedicationDialog open={dialogOpen} medication={editingMed} onClose={handleDialogClose} />
    </>;
};