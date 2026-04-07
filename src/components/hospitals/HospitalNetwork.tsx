import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { APIProvider, Map, AdvancedMarker, InfoWindow } from '@vis.gl/react-google-maps';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Building2, Phone, Globe, MapPin, Star, Search, Filter, 
  Heart, Brain, Stethoscope, Siren, ChevronDown, ChevronUp, ExternalLink,
  List, Map as MapIcon, MessageSquare, Navigation, LocateFixed
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { HospitalReviews } from './HospitalReviews';

interface Specialization {
  id: string;
  name: string;
  description: string;
  icon_name: string;
}

interface Hospital {
  id: string;
  name: string;
  city: string;
  state: string;
  address: string;
  hospital_type: 'Private' | 'Government';
  website: string | null;
  phone: string | null;
  emergency_contact: string | null;
  rating: number | null;
  latitude: number | null;
  longitude: number | null;
  specializations?: Specialization[];
}

const HYDERABAD_CENTER = { lat: 17.385, lng: 78.4867 };

interface HospitalNetworkProps {
  initialSearch?: string;
}

// Map common symptom keywords to specialization names
const SYMPTOM_SPECIALIZATION_MAP: Record<string, string[]> = {
  'headache': ['Neurology', 'General Medicine'],
  'dizzy': ['Neurology', 'ENT'],
  'dizziness': ['Neurology', 'ENT'],
  'heart': ['Cardiology'],
  'chest pain': ['Cardiology', 'Emergency Medicine'],
  'breathing': ['Pulmonology', 'Emergency Medicine'],
  'cough': ['Pulmonology', 'General Medicine'],
  'stomach': ['Gastroenterology', 'General Medicine'],
  'skin': ['Dermatology'],
  'rash': ['Dermatology'],
  'bone': ['Orthopedics'],
  'back pain': ['Orthopedics', 'Neurology'],
  'joint': ['Orthopedics', 'Rheumatology'],
  'eye': ['Ophthalmology'],
  'vision': ['Ophthalmology'],
  'ear': ['ENT'],
  'throat': ['ENT', 'General Medicine'],
  'fever': ['General Medicine', 'Internal Medicine'],
  'anxiety': ['Psychiatry', 'Neurology'],
  'stress': ['Psychiatry'],
  'depression': ['Psychiatry'],
  'sleep': ['Neurology', 'Psychiatry'],
  'pregnancy': ['Obstetrics & Gynecology', 'Gynecology'],
  'kidney': ['Nephrology', 'Urology'],
  'urinary': ['Urology', 'Nephrology'],
  'diabetes': ['Endocrinology', 'General Medicine'],
  'thyroid': ['Endocrinology'],
  'cancer': ['Oncology'],
  'blood': ['Hematology', 'General Medicine'],
  'child': ['Pediatrics'],
  'teeth': ['Dental'],
  'dental': ['Dental'],
  'fracture': ['Orthopedics', 'Emergency Medicine'],
};

function getSpecializationsFromSymptoms(symptoms: string): string[] {
  const lower = symptoms.toLowerCase();
  const matched = new Set<string>();
  for (const [keyword, specs] of Object.entries(SYMPTOM_SPECIALIZATION_MAP)) {
    if (lower.includes(keyword)) {
      specs.forEach(s => matched.add(s));
    }
  }
  return Array.from(matched);
}

export const HospitalNetwork = ({ initialSearch }: HospitalNetworkProps) => {
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [specializations, setSpecializations] = useState<Specialization[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedSpecialization, setSelectedSpecialization] = useState<string>('all');
  const [expandedHospital, setExpandedHospital] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(6);
  const [activeTab, setActiveTab] = useState('list');
  const [selectedMarker, setSelectedMarker] = useState<Hospital | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [symptomSpecializations, setSymptomSpecializations] = useState<string[]>([]);

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        () => console.log('Location access denied')
      );
    }
  };

  const getDirectionsUrl = (hospital: Hospital) => {
    const dest = `${hospital.latitude},${hospital.longitude}`;
    const origin = userLocation ? `${userLocation.lat},${userLocation.lng}` : '';
    return origin
      ? `https://www.google.com/maps/dir/${origin}/${dest}`
      : `https://www.google.com/maps/dir/?api=1&destination=${dest}`;
  };

  // When initialSearch (symptoms) is provided, extract matching specializations
  useEffect(() => {
    const matched = initialSearch ? getSpecializationsFromSymptoms(initialSearch) : [];
    setSymptomSpecializations(matched);
    setSearchQuery('');
    setVisibleCount(6);
  }, [initialSearch]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const { data: specData } = await supabase
        .from('specializations')
        .select('*')
        .order('name');
      
      if (specData) setSpecializations(specData);

      const { data: hospitalData } = await supabase
        .from('hospitals')
        .select(`
          *,
          hospital_specializations (
            specialization_id,
            is_primary,
            specializations (
              id,
              name,
              description,
              icon_name
            )
          )
        `)
        .eq('is_active', true)
        .order('rating', { ascending: false });

      if (hospitalData) {
        const formattedHospitals = hospitalData.map((h: any) => {
          const specs = h.hospital_specializations?.map((hs: any) => hs.specializations).filter(Boolean) || [];
          // Deduplicate specializations by id
          const uniqueSpecs = specs.filter((spec: Specialization, index: number, self: Specialization[]) => 
            index === self.findIndex((s) => s.id === spec.id)
          );
          return { ...h, specializations: uniqueSpecs };
        });
        setHospitals(formattedHospitals);
      }
    } catch (error) {
      console.error('Error fetching hospital data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredHospitals = (() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();
    const hasTextSearch = normalizedSearch.length > 0;

    let results = hospitals.filter(hospital => {
      const matchesType = selectedType === 'all' || hospital.hospital_type === selectedType;
      const matchesSpecialization = selectedSpecialization === 'all' || 
        hospital.specializations?.some(s => s.id === selectedSpecialization);

      // When symptom-based filtering is active, match by specialization names
      if (symptomSpecializations.length > 0 && !hasTextSearch) {
        const matchesSymptom = hospital.specializations?.some(s => {
          const specName = s.name.toLowerCase();
          return symptomSpecializations.some(ss => 
            specName.includes(ss.toLowerCase()) || ss.toLowerCase().includes(specName)
          );
        });
        return matchesSymptom && matchesType && matchesSpecialization;
      }

      const matchesSearch = !hasTextSearch || 
        hospital.name.toLowerCase().includes(normalizedSearch) ||
        hospital.address.toLowerCase().includes(normalizedSearch);

      return matchesSearch && matchesType && matchesSpecialization;
    });

    // If symptom filter yields no results, fall back to all hospitals (with type/spec filters)
    if (symptomSpecializations.length > 0 && results.length === 0 && !hasTextSearch) {
      results = hospitals.filter(hospital => {
        const matchesType = selectedType === 'all' || hospital.hospital_type === selectedType;
        const matchesSpecialization = selectedSpecialization === 'all' || 
          hospital.specializations?.some(s => s.id === selectedSpecialization);
        return matchesType && matchesSpecialization;
      });
    }

    // Sort symptom-matched hospitals: those matching more specializations first
    if (symptomSpecializations.length > 0) {
      results.sort((a, b) => {
        const aCount = a.specializations?.filter(s => 
          symptomSpecializations.some(ss => s.name.toLowerCase().includes(ss.toLowerCase()))
        ).length || 0;
        const bCount = b.specializations?.filter(s => 
          symptomSpecializations.some(ss => s.name.toLowerCase().includes(ss.toLowerCase()))
        ).length || 0;
        return bCount - aCount;
      });
    }

    return results;
  })();

  const hospitalsWithLocation = filteredHospitals.filter(h => h.latitude && h.longitude);
  const displayedHospitals = filteredHospitals.slice(0, visibleCount);

  const renderStars = (rating: number | null) => {
    if (!rating) return null;
    return (
      <div className="flex items-center gap-1">
        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
        <span className="text-sm font-medium">{rating.toFixed(1)}</span>
      </div>
    );
  };

  const HospitalCard = ({ hospital, index }: { hospital: Hospital; index: number }) => (
    <motion.div
      key={hospital.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card 
        className={`cursor-pointer transition-all duration-300 hover:shadow-lg border-l-4 ${
          hospital.hospital_type === 'Government' 
            ? 'border-l-blue-500' 
            : 'border-l-green-500'
        }`}
        onClick={() => setExpandedHospital(expandedHospital === hospital.id ? null : hospital.id)}
      >
        <CardContent className="p-4">
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-semibold text-sm line-clamp-2 flex-1 pr-2">{hospital.name}</h3>
            {renderStars(hospital.rating)}
          </div>
          
          <div className="flex items-center gap-2 mb-2">
            <Badge variant={hospital.hospital_type === 'Government' ? 'secondary' : 'default'} className="text-xs">
              {hospital.hospital_type}
            </Badge>
            <span className="text-xs text-muted-foreground">{hospital.city}</span>
          </div>

          <div className="flex items-start gap-2 text-xs text-muted-foreground mb-3">
            <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0" />
            <span className="line-clamp-2">{hospital.address}</span>
          </div>

          {hospital.specializations && hospital.specializations.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {hospital.specializations.slice(0, 3).map((spec) => (
                <Badge key={spec.id} variant="outline" className="text-xs py-0">
                  {spec.name}
                </Badge>
              ))}
              {hospital.specializations.length > 3 && (
                <Badge variant="outline" className="text-xs py-0">
                  +{hospital.specializations.length - 3}
                </Badge>
              )}
            </div>
          )}

          <AnimatePresence>
            {expandedHospital === hospital.id && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="pt-3 border-t space-y-3">
                  {hospital.phone && (
                    <a 
                      href={`tel:${hospital.phone.replace(/\s/g, '')}`} 
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button variant="outline" size="sm" className="w-full justify-start gap-2">
                        <Phone className="w-4 h-4 text-primary" />
                        <span className="flex-1 text-left">{hospital.phone}</span>
                        <span className="text-xs text-muted-foreground">Tap to call</span>
                      </Button>
                    </a>
                  )}
                  {hospital.emergency_contact && hospital.emergency_contact !== hospital.phone && (
                    <a 
                      href={`tel:${hospital.emergency_contact.replace(/\s/g, '')}`} 
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button variant="destructive" size="sm" className="w-full justify-start gap-2">
                        <Siren className="w-4 h-4" />
                        <span className="flex-1 text-left">Emergency: {hospital.emergency_contact}</span>
                        <span className="text-xs opacity-80">Tap to call</span>
                      </Button>
                    </a>
                  )}
                  {hospital.website && (
                    <a 
                      href={hospital.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-primary hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Globe className="w-4 h-4" />
                      Visit Website
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  
                  {hospital.specializations && hospital.specializations.length > 3 && (
                    <div className="pt-2">
                      <p className="text-xs text-muted-foreground mb-1">All Specializations:</p>
                      <div className="flex flex-wrap gap-1">
                        {hospital.specializations.map((spec) => (
                          <Badge key={spec.id} variant="outline" className="text-xs py-0">
                            {spec.name}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Reviews Button */}
                  <div className="pt-3 border-t">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <MessageSquare className="w-4 h-4" />
                          View Reviews
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle className="flex items-center gap-2">
                            <Building2 className="w-5 h-5 text-primary" />
                            {hospital.name} - Reviews
                          </DialogTitle>
                        </DialogHeader>
                        <HospitalReviews hospitalId={hospital.id} hospitalName={hospital.name} />
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex justify-center mt-2">
            {expandedHospital === hospital.id ? (
              <ChevronUp className="w-4 h-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );

  if (isLoading) {
    return (
      <Card className="card-shadow">
        <CardHeader>
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-48 rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="card-shadow">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="w-6 h-6 text-primary" />
          Hospital Network - Hyderabad
        </CardTitle>
        <CardDescription>
          Access to {hospitals.length} top hospitals and healthcare facilities in Hyderabad, Telangana
        </CardDescription>
        {symptomSpecializations.length > 0 && (
          <div className="mt-2 p-3 rounded-lg bg-primary/10 border border-primary/20">
            <p className="text-sm font-medium text-primary mb-1">
              🏥 Showing hospitals matching your symptoms
            </p>
            <div className="flex flex-wrap gap-1">
              {symptomSpecializations.map((spec) => (
                <Badge key={spec} variant="secondary" className="text-xs">
                  {spec}
                </Badge>
              ))}
            </div>
            <button 
              onClick={() => { setSymptomSpecializations([]); setSearchQuery(''); }}
              className="text-xs text-muted-foreground hover:text-foreground mt-1 underline"
            >
              Clear symptom filter
            </button>
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search hospitals..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={selectedType} onValueChange={setSelectedType}>
            <SelectTrigger className="w-full sm:w-40">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Hospital Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="Private">Private</SelectItem>
              <SelectItem value="Government">Government</SelectItem>
            </SelectContent>
          </Select>
          <Select value={selectedSpecialization} onValueChange={setSelectedSpecialization}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Specialization" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Specializations</SelectItem>
              {specializations.map((spec) => (
                <SelectItem key={spec.id} value={spec.id}>
                  {spec.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-primary/10 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-primary">{hospitals.length}</p>
            <p className="text-sm text-muted-foreground">Total Hospitals</p>
          </div>
          <div className="bg-green-500/10 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-green-600">{hospitals.filter(h => h.hospital_type === 'Private').length}</p>
            <p className="text-sm text-muted-foreground">Private</p>
          </div>
          <div className="bg-blue-500/10 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-blue-600">{hospitals.filter(h => h.hospital_type === 'Government').length}</p>
            <p className="text-sm text-muted-foreground">Government</p>
          </div>
          <div className="bg-yellow-500/10 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-yellow-600">{specializations.length}</p>
            <p className="text-sm text-muted-foreground">Specializations</p>
          </div>
        </div>

        {/* View Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full max-w-xs grid-cols-2">
            <TabsTrigger value="list" className="flex items-center gap-2">
              <List className="w-4 h-4" />
              List View
            </TabsTrigger>
            <TabsTrigger value="map" className="flex items-center gap-2">
              <MapIcon className="w-4 h-4" />
              Map View
            </TabsTrigger>
          </TabsList>

          <TabsContent value="list" className="mt-4">
            {filteredHospitals.length === 0 ? (
              <div className="text-center py-12">
                <Building2 className="w-12 h-12 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-lg font-medium text-muted-foreground">No hospitals found</p>
                <p className="text-sm text-muted-foreground/60 mt-1">
                  {symptomSpecializations.length > 0
                    ? 'No hospitals match the detected specializations. Try clearing the symptom filter.'
                    : 'Try adjusting your search or filters.'}
                </p>
                {symptomSpecializations.length > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={() => { setSymptomSpecializations([]); setSearchQuery(''); }}
                  >
                    Clear symptom filter
                  </Button>
                )}
              </div>
            ) : (
              <>
                {/* Hospital Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <AnimatePresence>
                    {displayedHospitals.map((hospital, index) => (
                      <HospitalCard key={hospital.id} hospital={hospital} index={index} />
                    ))}
                  </AnimatePresence>
                </div>

                {/* Load More / Show Less */}
                {filteredHospitals.length > 6 && (
                  <div className="flex justify-center gap-4 mt-6">
                    {visibleCount < filteredHospitals.length && (
                      <Button 
                        variant="outline" 
                        onClick={() => setVisibleCount(prev => prev + 6)}
                      >
                        Load More ({filteredHospitals.length - visibleCount} remaining)
                      </Button>
                    )}
                    {visibleCount > 6 && (
                      <Button 
                        variant="ghost" 
                        onClick={() => setVisibleCount(6)}
                      >
                        Show Less
                      </Button>
                    )}
                  </div>
                )}
              </>
            )}
          </TabsContent>

          <TabsContent value="map" className="mt-4">
            {/* Locate Me button */}
            <div className="flex justify-end mb-2">
              <Button
                variant="outline"
                size="sm"
                onClick={getUserLocation}
                className="flex items-center gap-2"
              >
                <LocateFixed className="w-4 h-4" />
                {userLocation ? 'Location Set' : 'Use My Location'}
              </Button>
            </div>
            <div className="h-[500px] rounded-lg overflow-hidden border">
              <APIProvider apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''}>
                <Map
                  defaultCenter={HYDERABAD_CENTER}
                  defaultZoom={12}
                  mapId="hospital-network-map"
                  gestureHandling="greedy"
                  disableDefaultUI={false}
                >
                  {/* User location marker */}
                  {userLocation && (
                    <AdvancedMarker position={userLocation}>
                      <div className="w-5 h-5 rounded-full bg-primary border-2 border-primary-foreground shadow-lg animate-pulse" />
                    </AdvancedMarker>
                  )}

                  {hospitalsWithLocation.map((hospital) => (
                    <AdvancedMarker
                      key={hospital.id}
                      position={{ lat: hospital.latitude!, lng: hospital.longitude! }}
                      onClick={() => setSelectedMarker(hospital)}
                    >
                      <div className="cursor-pointer">
                        <div 
                          className="w-8 h-8 rounded-full flex items-center justify-center shadow-lg border-2"
                          style={{
                            backgroundColor: hospital.hospital_type === 'Government' ? '#3b82f6' : '#22c55e',
                            borderColor: hospital.hospital_type === 'Government' ? '#1e40af' : '#15803d'
                          }}
                        >
                          <Building2 className="w-4 h-4 text-white" />
                        </div>
                      </div>
                    </AdvancedMarker>
                  ))}

                  {selectedMarker && selectedMarker.latitude && selectedMarker.longitude && (
                    <InfoWindow
                      position={{ lat: selectedMarker.latitude, lng: selectedMarker.longitude }}
                      onCloseClick={() => setSelectedMarker(null)}
                    >
                      <div className="max-w-[300px] min-w-[240px]">
                        {/* Hospital Image */}
                        <div 
                          className="w-full h-28 rounded-t-lg bg-cover bg-center relative overflow-hidden"
                          style={{
                            backgroundImage: `url(https://maps.googleapis.com/maps/api/streetview?size=400x200&location=${selectedMarker.latitude},${selectedMarker.longitude}&key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''})`,
                            backgroundColor: selectedMarker.hospital_type === 'Government' ? '#3b82f6' : '#22c55e',
                          }}
                        >
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                          <div className="absolute bottom-2 left-2 right-2">
                            <h3 className="font-bold text-sm text-white leading-tight drop-shadow-lg">
                              {selectedMarker.name}
                            </h3>
                          </div>
                        </div>

                        <div className="p-3 space-y-2">
                          {/* Type & Rating */}
                          <div className="flex items-center gap-2">
                            <Badge 
                              variant={selectedMarker.hospital_type === 'Government' ? 'secondary' : 'default'} 
                              className="text-xs"
                            >
                              {selectedMarker.hospital_type}
                            </Badge>
                            {selectedMarker.rating && (
                              <div className="flex items-center gap-1">
                                <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                                <span className="text-xs font-semibold text-gray-800">{selectedMarker.rating.toFixed(1)}</span>
                              </div>
                            )}
                          </div>

                          {/* Address */}
                          <div className="flex items-start gap-1.5">
                            <MapPin className="w-3 h-3 mt-0.5 text-gray-500 flex-shrink-0" />
                            <p className="text-xs text-gray-700 leading-relaxed">{selectedMarker.address}</p>
                          </div>

                          {/* Specializations */}
                          {selectedMarker.specializations && selectedMarker.specializations.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {selectedMarker.specializations.slice(0, 4).map((spec) => (
                                <span key={spec.id} className="text-[10px] bg-gray-100 text-gray-700 px-1.5 py-0.5 rounded font-medium">
                                  {spec.name}
                                </span>
                              ))}
                              {selectedMarker.specializations.length > 4 && (
                                <span className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">
                                  +{selectedMarker.specializations.length - 4}
                                </span>
                              )}
                            </div>
                          )}

                          {/* Action Buttons */}
                          <div className="flex flex-wrap gap-1.5 pt-1 border-t border-gray-100">
                            <a
                              href={getDirectionsUrl(selectedMarker)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-blue-600 text-white rounded-md text-xs font-medium hover:bg-blue-700 transition-colors"
                            >
                              <Navigation className="w-3 h-3" />
                              Directions
                            </a>
                            {selectedMarker.phone && (
                              <a 
                                href={`tel:${selectedMarker.phone.replace(/\s/g, '')}`}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-green-600 text-white rounded-md text-xs font-medium hover:bg-green-700 transition-colors"
                              >
                                <Phone className="w-3 h-3" />
                                Call
                              </a>
                            )}
                            {selectedMarker.website && (
                              <a 
                                href={selectedMarker.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-gray-200 text-gray-700 rounded-md text-xs font-medium hover:bg-gray-300 transition-colors"
                              >
                                <Globe className="w-3 h-3" />
                                Website
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </InfoWindow>
                  )}
                </Map>
              </APIProvider>
            </div>

            {/* Map Legend */}
            <div className="flex items-center justify-center gap-6 mt-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-green-500" />
                <span>Private Hospital</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-blue-500" />
                <span>Government Hospital</span>
              </div>
              {userLocation && (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-primary animate-pulse" />
                  <span>Your Location</span>
                </div>
              )}
            </div>

            {/* Hospital List below map */}
            <div className="mt-6 space-y-2">
              <h3 className="font-semibold text-sm text-muted-foreground">
                {filteredHospitals.length} hospitals found
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-60 overflow-y-auto">
                {filteredHospitals.map((hospital) => (
                  <div 
                    key={hospital.id}
                    className={`p-3 rounded-lg cursor-pointer transition-colors ${
                      selectedMarker?.id === hospital.id 
                        ? 'bg-primary/20 border border-primary' 
                        : 'bg-muted/50 hover:bg-muted'
                    }`}
                    onClick={() => {
                      if (hospital.latitude && hospital.longitude) {
                        setSelectedMarker(hospital);
                      }
                    }}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-sm">{hospital.name}</p>
                        <p className="text-xs text-muted-foreground">{hospital.address}</p>
                      </div>
                       <div className="flex items-center gap-2 ml-2 flex-shrink-0">
                         {hospital.latitude && hospital.longitude && (
                           <a
                             href={getDirectionsUrl(hospital)}
                             target="_blank"
                             rel="noopener noreferrer"
                             onClick={(e) => e.stopPropagation()}
                             className="p-1.5 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                             title="Get Directions"
                           >
                             <Navigation className="w-3 h-3" />
                           </a>
                         )}
                         <Badge 
                           variant={hospital.hospital_type === 'Government' ? 'secondary' : 'default'} 
                           className="text-xs"
                         >
                           {hospital.hospital_type}
                         </Badge>
                       </div>
                     </div>
                   </div>
                 ))}
               </div>
             </div>
           </TabsContent>
        </Tabs>

        {filteredHospitals.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Building2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No hospitals found matching your criteria</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
