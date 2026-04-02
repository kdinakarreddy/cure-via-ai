import { useState, useEffect, useRef } from 'react';
import { Building2, MapPin, Phone, Star, ExternalLink, Loader2, Stethoscope } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';

interface Hospital {
  id: string;
  name: string;
  address: string;
  city: string;
  hospital_type: string;
  phone: string | null;
  emergency_contact: string | null;
  website: string | null;
  rating: number | null;
  specializations: string[];
}

interface HospitalSuggestionsProps {
  symptoms: string;
  visible: boolean;
}

const SYMPTOM_TO_SPECIALIZATION: Record<string, string[]> = {
  // Cardiology
  'chest pain': ['Cardiology', 'Emergency Medicine'],
  'heart': ['Cardiology'],
  'palpitation': ['Cardiology'],
  'blood pressure': ['Cardiology', 'General Medicine'],
  'hypertension': ['Cardiology'],
  // Neurology
  'headache': ['Neurology', 'General Medicine'],
  'migraine': ['Neurology'],
  'dizziness': ['Neurology', 'ENT'],
  'seizure': ['Neurology', 'Emergency Medicine'],
  'numbness': ['Neurology'],
  'tingling': ['Neurology'],
  // Gastroenterology
  'stomach': ['Gastroenterology', 'General Medicine'],
  'nausea': ['Gastroenterology', 'General Medicine'],
  'vomiting': ['Gastroenterology', 'General Medicine'],
  'diarrhea': ['Gastroenterology'],
  'constipation': ['Gastroenterology'],
  'abdomen': ['Gastroenterology', 'General Surgery'],
  'abdominal': ['Gastroenterology', 'General Surgery'],
  'acid reflux': ['Gastroenterology'],
  'bloating': ['Gastroenterology'],
  // Pulmonology
  'breathing': ['Pulmonology', 'Emergency Medicine'],
  'cough': ['Pulmonology', 'General Medicine'],
  'asthma': ['Pulmonology'],
  'wheezing': ['Pulmonology'],
  'shortness of breath': ['Pulmonology', 'Cardiology'],
  // Orthopedics
  'bone': ['Orthopedics'],
  'joint': ['Orthopedics', 'Rheumatology'],
  'fracture': ['Orthopedics', 'Emergency Medicine'],
  'back pain': ['Orthopedics', 'Neurology'],
  'knee': ['Orthopedics'],
  'shoulder': ['Orthopedics'],
  'sprain': ['Orthopedics'],
  // Dermatology
  'skin': ['Dermatology'],
  'rash': ['Dermatology'],
  'acne': ['Dermatology'],
  'itching': ['Dermatology'],
  'eczema': ['Dermatology'],
  // ENT
  'ear': ['ENT'],
  'throat': ['ENT', 'General Medicine'],
  'sore throat': ['ENT', 'General Medicine'],
  'nose': ['ENT'],
  'sinus': ['ENT'],
  'tonsil': ['ENT'],
  // Ophthalmology
  'eye': ['Ophthalmology'],
  'vision': ['Ophthalmology'],
  'blurry': ['Ophthalmology'],
  // Endocrinology
  'diabetes': ['Endocrinology'],
  'thyroid': ['Endocrinology'],
  'hormone': ['Endocrinology', 'Gynecology'],
  // Psychiatry
  'anxiety': ['Psychiatry'],
  'depression': ['Psychiatry'],
  'stress': ['Psychiatry', 'General Medicine'],
  'insomnia': ['Psychiatry', 'Neurology'],
  'sleep': ['Psychiatry', 'Pulmonology'],
  // Urology
  'urinary': ['Urology'],
  'kidney stone': ['Urology', 'Nephrology'],
  'bladder': ['Urology'],
  // Nephrology
  'kidney': ['Nephrology'],
  // Gynecology
  'menstrual': ['Gynecology'],
  'period': ['Gynecology'],
  'pregnancy': ['Gynecology'],
  // Pediatrics
  'child': ['Pediatrics'],
  'baby': ['Pediatrics'],
  'infant': ['Pediatrics'],
  // General
  'fever': ['General Medicine'],
  'cold': ['General Medicine', 'ENT'],
  'flu': ['General Medicine'],
  'fatigue': ['General Medicine', 'Endocrinology'],
  'weight loss': ['General Medicine', 'Endocrinology'],
  'infection': ['General Medicine'],
  'allergy': ['General Medicine', 'Dermatology', 'Pulmonology'],
  'swelling': ['General Medicine', 'Orthopedics'],
  'bleeding': ['Emergency Medicine', 'General Surgery'],
  'injury': ['Emergency Medicine', 'Orthopedics'],
  'accident': ['Emergency Medicine'],
  'emergency': ['Emergency Medicine'],
  'burn': ['Emergency Medicine', 'Dermatology'],
  'cancer': ['Oncology'],
  'tumor': ['Oncology', 'General Surgery'],
  'lump': ['Oncology', 'General Surgery'],
};

function matchSpecializations(text: string): string[] {
  const lower = text.toLowerCase();
  const matched = new Set<string>();

  for (const [keyword, specs] of Object.entries(SYMPTOM_TO_SPECIALIZATION)) {
    if (lower.includes(keyword)) {
      specs.forEach(s => matched.add(s));
    }
  }

  if (matched.size === 0) {
    matched.add('General Medicine');
  }

  return Array.from(matched);
}

export function HospitalSuggestions({ symptoms, visible }: HospitalSuggestionsProps) {
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [matchedSpecs, setMatchedSpecs] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();

  const fetchSuggestions = async () => {
    if (isOpen && hospitals.length > 0) {
      setIsOpen(false);
      return;
    }

    setIsLoading(true);
    setIsOpen(true);

    try {
      const specs = matchSpecializations(symptoms);
      setMatchedSpecs(specs);

      // Fetch specialization IDs
      const { data: specData, error: specError } = await supabase
        .from('specializations')
        .select('id, name')
        .in('name', specs);

      if (specError) throw specError;
      if (!specData || specData.length === 0) {
        setHospitals([]);
        return;
      }

      const specIds = specData.map(s => s.id);

      // Fetch hospital IDs that have these specializations
      const { data: hsData, error: hsError } = await supabase
        .from('hospital_specializations')
        .select('hospital_id, specialization_id')
        .in('specialization_id', specIds);

      if (hsError) throw hsError;

      const hospitalIds = [...new Set((hsData || []).map(h => h.hospital_id))];

      if (hospitalIds.length === 0) {
        setHospitals([]);
        return;
      }

      // Fetch hospitals
      const { data: hospitalData, error: hError } = await supabase
        .from('hospitals')
        .select('id, name, address, city, hospital_type, phone, emergency_contact, website, rating')
        .in('id', hospitalIds)
        .eq('is_active', true)
        .order('rating', { ascending: false })
        .limit(6);

      if (hError) throw hError;

      // Map specializations to hospitals
      const specMap = new Map(specData.map(s => [s.id, s.name]));
      const result: Hospital[] = (hospitalData || []).map(h => ({
        ...h,
        specializations: (hsData || [])
          .filter(hs => hs.hospital_id === h.id)
          .map(hs => specMap.get(hs.specialization_id))
          .filter(Boolean) as string[],
      }));

      setHospitals(result);
    } catch (error: any) {
      console.error('Error fetching hospital suggestions:', error);
      toast({ title: 'Error', description: 'Failed to fetch hospital suggestions.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  if (!visible) return null;

  return (
    <div className="mt-2">
      <Button
        variant="outline"
        size="sm"
        onClick={fetchSuggestions}
        disabled={isLoading}
        className="gap-2 border-primary/30 hover:bg-primary/10 text-primary"
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Building2 className="w-4 h-4" />
        )}
        {isOpen && hospitals.length > 0 ? 'Hide Suggestions' : 'Hospital Suggestion'}
      </Button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            {matchedSpecs.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3 mb-2">
                <Stethoscope className="w-4 h-4 text-muted-foreground" />
                {matchedSpecs.map(spec => (
                  <Badge key={spec} variant="secondary" className="text-xs">
                    {spec}
                  </Badge>
                ))}
              </div>
            )}

            {hospitals.length === 0 && !isLoading ? (
              <p className="text-sm text-muted-foreground mt-3">No matching hospitals found for these symptoms.</p>
            ) : (
              <div className="grid gap-2 mt-3">
                {hospitals.map((hospital, idx) => (
                  <motion.div
                    key={hospital.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                  >
                    <Card className="p-3 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-sm truncate">{hospital.name}</h4>
                            <Badge variant={hospital.hospital_type === 'Government' ? 'default' : 'outline'} className="text-[10px] shrink-0">
                              {hospital.hospital_type}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                            <MapPin className="w-3 h-3 shrink-0" />
                            <span className="truncate">{hospital.address}, {hospital.city}</span>
                          </p>
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {hospital.specializations.slice(0, 3).map(s => (
                              <Badge key={s} variant="secondary" className="text-[10px] px-1.5 py-0">
                                {s}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          {hospital.rating && (
                            <div className="flex items-center gap-1">
                              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                              <span className="text-xs font-medium">{Number(hospital.rating).toFixed(1)}</span>
                            </div>
                          )}
                          <div className="flex gap-1">
                            {hospital.phone && (
                              <a href={`tel:${hospital.phone}`} title="Call">
                                <Button variant="ghost" size="icon" className="h-6 w-6">
                                  <Phone className="w-3 h-3" />
                                </Button>
                              </a>
                            )}
                            {hospital.website && (
                              <a href={hospital.website} target="_blank" rel="noopener noreferrer" title="Website">
                                <Button variant="ghost" size="icon" className="h-6 w-6">
                                  <ExternalLink className="w-3 h-3" />
                                </Button>
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
