import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, MapPin, Stethoscope, Heart, Pill } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { CompactLoader } from '@/components/loading/CompactLoader';
export const DoctorFinder = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<string>('');
  const {
    toast
  } = useToast();
  const handleSearch = async () => {
    if (!query.trim()) {
      toast({
        title: 'Please enter your search',
        description: 'Describe what kind of doctor you need',
        variant: 'destructive'
      });
      return;
    }
    setLoading(true);
    try {
      const {
        data,
        error
      } = await supabase.functions.invoke('find-doctor', {
        body: {
          query
        }
      });
      if (error) throw error;
      setResults(data.response);
    } catch (error) {
      console.error('Error finding doctors:', error);
      toast({
        title: 'Error',
        description: 'Failed to find doctors. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="medical-bg medical-pattern rounded-lg p-1 relative overflow-hidden">
      {/* Floating medical icons */}
      <Stethoscope className="floating-icon float-animation text-secondary" size={80} style={{ top: '10%', left: '5%' }} />
      <Heart className="floating-icon float-delayed-animation text-primary" size={60} style={{ top: '60%', right: '8%' }} />
      <Pill className="floating-icon float-slow-animation text-accent" size={70} style={{ bottom: '15%', left: '15%' }} />
      <Heart className="floating-icon float-animation text-secondary" size={50} style={{ top: '30%', right: '20%' }} />
      <Stethoscope className="floating-icon float-slow-animation text-accent" size={55} style={{ bottom: '40%', right: '5%' }} />
      
      <Card className="card-shadow bg-card relative z-10">
        <CardHeader>
        <CardTitle className="flex items-center">
          <MapPin className="w-5 h-5 mr-2 text-primary" />
          Find Nearby Doctors
        </CardTitle>
        <CardDescription>
          Search for doctors and specialists in your area
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col sm:flex-row gap-4 mb-4">
          <Input
            placeholder="e.g., 'cardiologist near me' or 'general physician'"
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="flex-1"
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
          />
          <Button onClick={handleSearch} disabled={loading} className="transition-smooth">
            <Search className="w-4 h-4 mr-2" />
            {loading ? 'Searching...' : 'Search Doctors'}
          </Button>
        </div>
        {loading && (
          <div className="mt-4 flex justify-center">
            <CompactLoader message="Finding doctors..." submessage="Searching nearby specialists" />
          </div>
        )}
        {!loading && results && (
          <div className="mt-4 p-4 bg-muted/50 rounded-lg">
            <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: results }} />
          </div>
        )}
      </CardContent>
    </Card>
    </div>
  );
};