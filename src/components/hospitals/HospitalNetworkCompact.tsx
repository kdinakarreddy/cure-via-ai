import { useState, useEffect } from 'react';
import { Building2, MapPin, Star } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { HospitalNetwork } from './HospitalNetwork';
import { supabase } from '@/integrations/supabase/client';
import hospitalGraphic from '@/assets/hospital-graphic.jpg';

interface HospitalNetworkCompactProps {
  initialSearch?: string;
  autoOpen?: boolean;
}

export const HospitalNetworkCompact = ({ initialSearch, autoOpen }: HospitalNetworkCompactProps) => {
  const [hospitalCount, setHospitalCount] = useState(0);
  const [avgRating, setAvgRating] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (autoOpen) {
      setIsOpen(true);
    }
  }, [autoOpen]);

  useEffect(() => {
    loadHospitalStats();
  }, []);

  const loadHospitalStats = async () => {
    try {
      const { data, error } = await supabase
        .from('hospitals')
        .select('rating')
        .eq('is_active', true);

      if (error) throw error;

      if (data) {
        setHospitalCount(data.length);
        const ratings = data.filter(h => h.rating).map(h => h.rating as number);
        if (ratings.length > 0) {
          setAvgRating(ratings.reduce((a, b) => a + b, 0) / ratings.length);
        }
      }
    } catch (error) {
      console.error('Error loading hospital stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Card 
        onClick={() => setIsOpen(true)}
        className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-2 overflow-hidden border-0 bg-gradient-to-br from-card to-card/80 cursor-pointer"
      >
        <div className="h-48 overflow-hidden bg-[#f8f6f0] relative">
          <img 
            src={hospitalGraphic} 
            alt="Hospital Network" 
            className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500" 
          />
          {avgRating > 0 && (
            <div className="absolute top-3 right-3 bg-accent text-accent-foreground px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
              <Star className="w-3 h-3 fill-current" />
              {avgRating.toFixed(1)} avg
            </div>
          )}
        </div>
        <CardContent className="p-5 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Building2 className="w-5 h-5 text-primary" />
            <h3 className="font-bold text-lg">Hospital Network</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-3">
            {isLoading 
              ? 'Loading...' 
              : `${hospitalCount} hospitals · Hyderabad, Telangana`}
          </p>
          <div className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-full font-semibold text-sm group-hover:shadow-lg transition-shadow">
            <MapPin className="w-4 h-4" />
            Explore Hospitals
          </div>
        </CardContent>
      </Card>
      
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto p-0 border-0 bg-transparent">
          <HospitalNetwork initialSearch={initialSearch} />
        </DialogContent>
      </Dialog>
    </>
  );
};
