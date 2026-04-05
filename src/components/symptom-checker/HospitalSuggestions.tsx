import { Building2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

interface HospitalSuggestionsProps {
  symptoms: string;
  visible: boolean;
}

export function HospitalSuggestions({ symptoms, visible }: HospitalSuggestionsProps) {
  const navigate = useNavigate();

  if (!visible) return null;

  const handleClick = () => {
    const params = new URLSearchParams({ symptoms: symptoms.slice(0, 500) });
    navigate(`/dashboard?${params.toString()}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.3 }}
      className="mt-3 flex justify-start"
    >
      <button
        onClick={handleClick}
        className="inline-flex items-center gap-2 text-sm text-primary hover:text-primary/80 hover:underline transition-colors cursor-pointer bg-transparent border-none p-0"
      >
        <Building2 className="w-4 h-4" />
        Need hospital suggestions? View Hospital Network →
      </button>
    </motion.div>
  );
}
