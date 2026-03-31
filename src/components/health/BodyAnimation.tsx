import { motion } from 'framer-motion';
import { Heart, Activity, Zap } from 'lucide-react';

export type BodyRegion = 'head' | 'chest' | 'stomach' | 'left_arm' | 'right_arm' | 'left_leg' | 'right_leg' | 'back' | 'throat' | 'full';

interface BodyAnimationProps {
  gender: 'male' | 'female' | null;
  highSeverityCount?: number;
  affectedRegions?: BodyRegion[];
}

// Keyword → body region mapping
const SYMPTOM_BODY_MAP: Record<string, BodyRegion[]> = {
  headache: ['head'],
  migraine: ['head'],
  'head pain': ['head'],
  dizzy: ['head'],
  dizziness: ['head'],
  concussion: ['head'],
  'blurry vision': ['head'],
  'eye pain': ['head'],
  'ear pain': ['head'],
  earache: ['head'],
  toothache: ['head'],
  'jaw pain': ['head'],
  'sore throat': ['throat'],
  throat: ['throat'],
  cough: ['throat', 'chest'],
  'chest pain': ['chest'],
  'heart pain': ['chest'],
  heartburn: ['chest'],
  palpitation: ['chest'],
  'breathing difficulty': ['chest'],
  'shortness of breath': ['chest'],
  asthma: ['chest'],
  'stomach ache': ['stomach'],
  'stomach pain': ['stomach'],
  nausea: ['stomach'],
  vomiting: ['stomach'],
  diarrhea: ['stomach'],
  indigestion: ['stomach'],
  bloating: ['stomach'],
  cramps: ['stomach'],
  'abdominal pain': ['stomach'],
  'arm pain': ['left_arm', 'right_arm'],
  'shoulder pain': ['left_arm', 'right_arm'],
  'wrist pain': ['left_arm', 'right_arm'],
  'hand pain': ['left_arm', 'right_arm'],
  'leg pain': ['left_leg', 'right_leg'],
  'knee pain': ['left_leg', 'right_leg'],
  'ankle pain': ['left_leg', 'right_leg'],
  'foot pain': ['left_leg', 'right_leg'],
  'back pain': ['back'],
  backache: ['back'],
  'spine pain': ['back'],
  fever: ['full'],
  cold: ['head', 'throat', 'chest'],
  flu: ['head', 'throat', 'chest', 'full'],
  fatigue: ['full'],
  weakness: ['full'],
  'body ache': ['full'],
  'body pain': ['full'],
  allergy: ['head', 'chest'],
  rash: ['full'],
  'skin irritation': ['full'],
};

export function extractAffectedRegions(symptoms: string[]): BodyRegion[] {
  const regions = new Set<BodyRegion>();
  const combined = symptoms.join(' ').toLowerCase();

  for (const [keyword, bodyRegions] of Object.entries(SYMPTOM_BODY_MAP)) {
    if (combined.includes(keyword)) {
      bodyRegions.forEach(r => regions.add(r));
    }
  }

  return Array.from(regions);
}

const regionPulse = {
  animate: {
    opacity: [0.25, 0.7, 0.25],
    scale: [1, 1.08, 1],
  },
  transition: { duration: 1.4, repeat: Infinity, ease: 'easeInOut' as const },
};

const severeRegionPulse = {
  animate: {
    opacity: [0.3, 0.85, 0.3],
    scale: [1, 1.12, 1],
  },
  transition: { duration: 0.9, repeat: Infinity, ease: 'easeInOut' as const },
};

export const BodyAnimation = ({ gender, highSeverityCount = 0, affectedRegions = [] }: BodyAnimationProps) => {
  const isMale = gender !== 'female';
  const skinColor = 'hsl(var(--primary))';
  const accentColor = highSeverityCount > 0 ? 'hsl(var(--destructive))' : 'hsl(var(--secondary))';
  const alertColor = 'hsl(var(--destructive))';
  const warnColor = 'hsl(39, 100%, 50%)';

  const isAffected = (region: BodyRegion) => affectedRegions.includes(region) || affectedRegions.includes('full');
  const pulse = highSeverityCount > 0 ? severeRegionPulse : regionPulse;

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-gradient-to-b from-primary/5 to-secondary/5 rounded-t-lg">
      {/* Background radial pulse */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <div
          className="w-32 h-32 rounded-full blur-3xl opacity-20"
          style={{ background: `radial-gradient(circle, ${accentColor}, transparent)` }}
        />
      </motion.div>

      <svg viewBox="0 0 200 320" className="w-auto h-[85%] max-h-full relative z-10" fill="none" overflow="hidden">

        {/* ===== HEAD REGION ===== */}
        {isAffected('head') && (
          <>
            <motion.circle
              cx="100" cy="42" r="28"
              fill={alertColor} opacity={0}
              {...pulse}
              style={{ transformOrigin: '100px 42px' }}
            />
            {/* Pain waves */}
            {[32, 38, 44].map((r, i) => (
              <motion.circle
                key={`head-wave-${i}`}
                cx="100" cy="42" r={r}
                fill="none" stroke={alertColor} strokeWidth="0.8"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: [0, 0.5, 0], scale: [0.8, 1.2, 1.5] }}
                transition={{ duration: 2, repeat: Infinity, delay: i * 0.4 }}
                style={{ transformOrigin: '100px 42px' }}
              />
            ))}
            {/* Lightning bolt for headache */}
            <motion.path
              d="M108 26 L104 36 L110 36 L104 48"
              stroke={warnColor} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"
              animate={{ opacity: [0, 1, 0], pathLength: [0, 1, 1] }}
              transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 0.5 }}
            />
          </>
        )}

        {/* Head shape */}
        <motion.circle
          cx="100" cy="42" r="22"
          fill={skinColor} opacity={isAffected('head') ? 0.25 : 0.15}
          stroke={isAffected('head') ? alertColor : skinColor} strokeWidth="2"
          animate={isAffected('head') ? { opacity: [0.15, 0.3, 0.15] } : { scale: [1, 1.02, 1] }}
          transition={{ duration: isAffected('head') ? 1 : 1.5, repeat: Infinity }}
          style={{ transformOrigin: '100px 42px' }}
        />
        {/* Face */}
        <circle cx="92" cy="38" r="2" fill={skinColor} opacity={0.4} />
        <circle cx="108" cy="38" r="2" fill={skinColor} opacity={0.4} />
        <path d="M94 48 Q100 53 106 48" stroke={skinColor} strokeWidth="1.5" fill="none" opacity={0.3} />

        {/* Hair */}
        {isMale ? (
          <path d="M78 38 Q80 18 100 16 Q120 18 122 38" stroke={skinColor} strokeWidth="2.5" fill="none" opacity={0.25} />
        ) : (
          <>
            <path d="M76 42 Q74 18 100 14 Q126 18 124 42" stroke={skinColor} strokeWidth="2.5" fill="none" opacity={0.25} />
            <motion.path
              d="M76 42 Q72 65 70 85" stroke={skinColor} strokeWidth="2" fill="none" opacity={0.2}
              animate={{ d: ['M76 42 Q72 65 70 85', 'M76 42 Q70 65 68 85', 'M76 42 Q72 65 70 85'] }}
              transition={{ duration: 3, repeat: Infinity }}
            />
            <motion.path
              d="M124 42 Q128 65 130 85" stroke={skinColor} strokeWidth="2" fill="none" opacity={0.2}
              animate={{ d: ['M124 42 Q128 65 130 85', 'M124 42 Q130 65 132 85', 'M124 42 Q128 65 130 85'] }}
              transition={{ duration: 3, repeat: Infinity }}
            />
          </>
        )}

        {/* ===== THROAT REGION ===== */}
        {isAffected('throat') && (
          <>
            <motion.ellipse
              cx="100" cy="72" rx="12" ry="8"
              fill={alertColor} opacity={0}
              animate={{ opacity: [0.1, 0.4, 0.1] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            />
            {/* Irritation lines */}
            {[-6, 0, 6].map((offset, i) => (
              <motion.line
                key={`throat-${i}`}
                x1={90 + offset} y1="68" x2={92 + offset} y2="76"
                stroke={alertColor} strokeWidth="1.5"
                animate={{ opacity: [0, 0.7, 0], x1: [90 + offset, 88 + offset, 90 + offset] }}
                transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
              />
            ))}
          </>
        )}

        {/* Neck */}
        <line x1="100" y1="64" x2="100" y2="78"
          stroke={isAffected('throat') ? alertColor : skinColor}
          strokeWidth="2" opacity={isAffected('throat') ? 0.5 : 0.3}
        />

        {/* ===== CHEST REGION ===== */}
        {isAffected('chest') && (
          <>
            <motion.ellipse
              cx="100" cy="110" rx="30" ry="22"
              fill={alertColor} opacity={0}
              animate={{ opacity: [0.05, 0.2, 0.05], scale: [1, 1.05, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              style={{ transformOrigin: '100px 110px' }}
            />
          </>
        )}

        {/* Torso */}
        {isMale ? (
          <motion.path
            d="M72 80 L68 170 L100 175 L132 170 L128 80 Z"
            fill={skinColor} opacity={0.08}
            stroke={isAffected('chest') || isAffected('stomach') ? alertColor : skinColor}
            strokeWidth="2" strokeOpacity={isAffected('chest') || isAffected('stomach') ? 0.5 : 0.3}
            animate={{ opacity: [0.08, 0.12, 0.08] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        ) : (
          <motion.path
            d="M76 80 L70 110 L66 170 L100 175 L134 170 L130 110 L124 80 Z"
            fill={skinColor} opacity={0.08}
            stroke={isAffected('chest') || isAffected('stomach') ? alertColor : skinColor}
            strokeWidth="2" strokeOpacity={isAffected('chest') || isAffected('stomach') ? 0.5 : 0.3}
            animate={{ opacity: [0.08, 0.12, 0.08] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        )}

        {/* Heart zone */}
        <motion.circle
          cx="100" cy="110" r="12"
          fill="none"
          stroke={isAffected('chest') ? alertColor : accentColor}
          strokeWidth="1.5" opacity={0.4}
          animate={{ r: [12, 15, 12], opacity: [0.4, 0.7, 0.4] }}
          transition={{ duration: isAffected('chest') ? 0.7 : 1, repeat: Infinity }}
        />
        <motion.circle
          cx="100" cy="110" r="6"
          fill={isAffected('chest') ? alertColor : accentColor} opacity={0.3}
          animate={{ r: [6, 8, 6], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: isAffected('chest') ? 0.7 : 1, repeat: Infinity }}
        />

        {/* ECG line */}
        <motion.path
          d="M70 110 L85 110 L88 100 L92 120 L96 105 L100 115 L104 108 L108 110 L130 110"
          stroke={isAffected('chest') ? alertColor : accentColor}
          strokeWidth="1.5" fill="none" opacity={0.5}
          strokeDasharray="120"
          animate={{ strokeDashoffset: [120, 0, -120] }}
          transition={{ duration: isAffected('chest') ? 1.5 : 2.5, repeat: Infinity, ease: 'linear' }}
        />

        {/* ===== STOMACH REGION ===== */}
        {isAffected('stomach') && (
          <>
            <motion.ellipse
              cx="100" cy="150" rx="22" ry="16"
              fill={alertColor} opacity={0}
              animate={{ opacity: [0.05, 0.25, 0.05], ry: [16, 18, 16] }}
              transition={{ duration: 1.3, repeat: Infinity }}
            />
            {/* Discomfort spiral */}
            <motion.path
              d="M92 145 Q100 140 108 145 Q112 150 108 155 Q100 160 92 155 Q88 150 92 145"
              stroke={warnColor} strokeWidth="1" fill="none"
              animate={{ opacity: [0, 0.6, 0], rotate: [0, 360] }}
              transition={{ duration: 3, repeat: Infinity }}
              style={{ transformOrigin: '100px 150px' }}
            />
          </>
        )}

        {/* ===== BACK REGION ===== */}
        {isAffected('back') && (
          <>
            {/* Spine highlight */}
            <motion.path
              d="M100 78 L100 170"
              stroke={alertColor} strokeWidth="3" strokeLinecap="round"
              strokeDasharray="6 4"
              animate={{ opacity: [0.2, 0.6, 0.2] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            {/* Pain radiating from spine */}
            {[95, 115, 135, 155].map((y, i) => (
              <motion.circle
                key={`back-${i}`}
                cx="100" cy={y} r="4"
                fill={alertColor} opacity={0}
                animate={{ opacity: [0, 0.4, 0], r: [4, 10, 4] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3 }}
              />
            ))}
          </>
        )}

        {/* ===== LEFT ARM ===== */}
        {isAffected('left_arm') && (
          <motion.ellipse
            cx={isMale ? 50 : 54} cy="130" rx="12" ry="20"
            fill={alertColor} opacity={0}
            animate={{ opacity: [0.05, 0.25, 0.05] }}
            transition={{ duration: 1.3, repeat: Infinity }}
          />
        )}
        <motion.path
          d={isMale ? "M72 82 L48 130 L42 165" : "M76 82 L52 128 L48 158"}
          stroke={isAffected('left_arm') ? alertColor : skinColor}
          strokeWidth="2" fill="none"
          opacity={isAffected('left_arm') ? 0.5 : 0.3}
          strokeLinecap="round"
          animate={{ d: isMale
            ? ['M72 82 L48 130 L42 165', 'M72 82 L46 128 L40 163', 'M72 82 L48 130 L42 165']
            : ['M76 82 L52 128 L48 158', 'M76 82 L50 126 L46 156', 'M76 82 L52 128 L48 158']
          }}
          transition={{ duration: 4, repeat: Infinity }}
        />

        {/* ===== RIGHT ARM ===== */}
        {isAffected('right_arm') && (
          <motion.ellipse
            cx={isMale ? 150 : 146} cy="130" rx="12" ry="20"
            fill={alertColor} opacity={0}
            animate={{ opacity: [0.05, 0.25, 0.05] }}
            transition={{ duration: 1.3, repeat: Infinity, delay: 0.3 }}
          />
        )}
        <motion.path
          d={isMale ? "M128 82 L152 130 L158 165" : "M124 82 L148 128 L152 158"}
          stroke={isAffected('right_arm') ? alertColor : skinColor}
          strokeWidth="2" fill="none"
          opacity={isAffected('right_arm') ? 0.5 : 0.3}
          strokeLinecap="round"
          animate={{ d: isMale
            ? ['M128 82 L152 130 L158 165', 'M128 82 L154 128 L160 163', 'M128 82 L152 130 L158 165']
            : ['M124 82 L148 128 L152 158', 'M124 82 L150 126 L154 156', 'M124 82 L148 128 L152 158']
          }}
          transition={{ duration: 4, repeat: Infinity }}
        />

        {/* ===== LEFT LEG ===== */}
        {isAffected('left_leg') && (
          <motion.ellipse
            cx="75" cy="255" rx="12" ry="30"
            fill={alertColor} opacity={0}
            animate={{ opacity: [0.05, 0.2, 0.05] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        )}
        <motion.path
          d="M82 170 L75 240 L70 295"
          stroke={isAffected('left_leg') ? alertColor : skinColor}
          strokeWidth="2.5" fill="none"
          opacity={isAffected('left_leg') ? 0.5 : 0.3}
          strokeLinecap="round"
          animate={{ d: ['M82 170 L75 240 L70 295', 'M82 170 L74 238 L69 293', 'M82 170 L75 240 L70 295'] }}
          transition={{ duration: 5, repeat: Infinity }}
        />

        {/* ===== RIGHT LEG ===== */}
        {isAffected('right_leg') && (
          <motion.ellipse
            cx="125" cy="255" rx="12" ry="30"
            fill={alertColor} opacity={0}
            animate={{ opacity: [0.05, 0.2, 0.05] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
          />
        )}
        <motion.path
          d="M118 170 L125 240 L130 295"
          stroke={isAffected('right_leg') ? alertColor : skinColor}
          strokeWidth="2.5" fill="none"
          opacity={isAffected('right_leg') ? 0.5 : 0.3}
          strokeLinecap="round"
          animate={{ d: ['M118 170 L125 240 L130 295', 'M118 170 L126 238 L131 293', 'M118 170 L125 240 L130 295'] }}
          transition={{ duration: 5, repeat: Infinity }}
        />

        {/* Feet */}
        <path d="M70 295 L58 298 L56 302" stroke={skinColor} strokeWidth="2" fill="none" opacity={0.25} strokeLinecap="round" />
        <path d="M130 295 L142 298 L144 302" stroke={skinColor} strokeWidth="2" fill="none" opacity={0.25} strokeLinecap="round" />

        {/* ===== FULL BODY (fever/fatigue) ===== */}
        {isAffected('full') && !isAffected('head') && !isAffected('chest') && (
          <motion.rect
            x="40" y="15" width="120" height="295" rx="20"
            fill={alertColor} opacity={0}
            animate={{ opacity: [0.02, 0.1, 0.02] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        )}

        {/* Scan line */}
        <motion.line
          x1="40" x2="160" strokeWidth="1"
          stroke={affectedRegions.length > 0 ? alertColor : accentColor} opacity={0.2}
          animate={{ y1: [20, 300, 20], y2: [20, 300, 20] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
        />
      </svg>

      {/* Floating icons */}
      <motion.div
        className="absolute top-4 left-3"
        animate={{ y: [0, -4, 0], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <Heart className="w-4 h-4 text-destructive" />
      </motion.div>
      <motion.div
        className="absolute top-4 right-3"
        animate={{ y: [0, -3, 0], opacity: [0.5, 0.9, 0.5] }}
        transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}
      >
        <Activity className="w-4 h-4 text-primary" />
      </motion.div>
      <motion.div
        className="absolute bottom-4 right-4"
        animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        <Zap className="w-3.5 h-3.5 text-secondary" />
      </motion.div>

      {/* Affected region labels */}
      {affectedRegions.length > 0 && (
        <motion.div
          className="absolute bottom-2 left-2 right-2 flex flex-wrap gap-1 justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {affectedRegions.filter(r => r !== 'full').slice(0, 3).map(region => (
            <span
              key={region}
              className="text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-destructive/15 text-destructive"
            >
              {region.replace('_', ' ')}
            </span>
          ))}
        </motion.div>
      )}

      {/* Gender label */}
      {affectedRegions.length === 0 && (
        <div className="absolute bottom-2 left-3 text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-widest">
          {isMale ? 'Male' : 'Female'}
        </div>
      )}
    </div>
  );
};
