import { useEffect, useState } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MapPin, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
interface Place {
  name: string;
  address: string;
  location: {
    lat: number;
    lng: number;
  };
}
export const NearestCareMap = ({
  userId
}: {
  userId: string;
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  const [userAddress, setUserAddress] = useState<string>('');
  const {
    toast
  } = useToast();
  const fetchUserLocationAndPlaces = async () => {
    setIsLoading(true);
    try {
      // Fetch user's address from profiles table
      const {
        data: profile,
        error: profileError
      } = await supabase.from('profiles').select('location_city').eq('id', userId).single();
      if (profileError) throw profileError;
      if (!profile?.location_city) {
        toast({
          title: 'Address Not Found',
          description: 'Please update your address in your profile first.',
          variant: 'destructive'
        });
        setIsLoading(false);
        return;
      }
      setUserAddress(profile.location_city);

      // Use secure backend proxy for geocoding
      const {
        data: geocodeData,
        error: geocodeError
      } = await supabase.functions.invoke('google-maps-proxy', {
        body: {
          type: 'geocode',
          address: profile.location_city
        }
      });
      if (geocodeError) throw geocodeError;
      if (geocodeData.status !== 'OK' || !geocodeData.results[0]) {
        throw new Error('Unable to find location for your address');
      }
      const location = geocodeData.results[0].geometry.location;
      setUserLocation(location);

      // Use secure backend proxy for places search (hospitals)
      const {
        data: placesData,
        error: placesError
      } = await supabase.functions.invoke('google-maps-proxy', {
        body: {
          type: 'places',
          latitude: location.lat,
          longitude: location.lng,
          placeType: 'hospital'
        }
      });
      if (placesError) throw placesError;
      if (placesData.status !== 'OK') {
        throw new Error('Unable to find nearby healthcare facilities');
      }

      // Get top 3 results
      const topPlaces: Place[] = placesData.results.slice(0, 3).map((place: any) => ({
        name: place.name,
        address: place.vicinity,
        location: place.geometry.location
      }));
      setPlaces(topPlaces);
    } catch (error: any) {
      console.error('Error fetching location:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to find nearby healthcare facilities',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };
  return <Card className="card-shadow">
      <CardHeader>
        
        
      </CardHeader>
      <CardContent className="space-y-4">
        {!userLocation ? <div className="text-center py-8">
            
            
            
          </div> : <>
            <div className="text-sm text-muted-foreground mb-2">
              Showing results near: {userAddress}
            </div>
            <div className="h-[400px] rounded-lg overflow-hidden">
              <APIProvider apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''}>
                <Map defaultCenter={userLocation} defaultZoom={13} mapId="nearest-care-map">
                  {/* User location marker */}
                  <AdvancedMarker position={userLocation}>
                    <Pin background="#2563eb" glyphColor="#ffffff" borderColor="#1e40af" />
                  </AdvancedMarker>
                  
                  {/* Healthcare facility markers */}
                  {places.map((place, idx) => <AdvancedMarker key={idx} position={place.location}>
                      <Pin background="#dc2626" glyphColor="#ffffff" borderColor="#991b1b" />
                    </AdvancedMarker>)}
                </Map>
              </APIProvider>
            </div>
            
            {/* List of places */}
            <div className="space-y-2 mt-4">
              <h3 className="font-semibold">Top 3 Nearest Facilities:</h3>
              {places.map((place, idx) => <div key={idx} className="p-3 bg-muted/50 rounded-lg">
                  <p className="font-medium">{place.name}</p>
                  <p className="text-sm text-muted-foreground">{place.address}</p>
                </div>)}
            </div>
            
            <Button variant="outline" onClick={fetchUserLocationAndPlaces} className="w-full">
              Search Again
            </Button>
          </>}
      </CardContent>
    </Card>;
};