import { Users, Palette, Code, TestTube, Rocket } from 'lucide-react';

const teamMembers = [
  { icon: Palette, label: 'Design', color: 'from-violet-500 to-purple-600', delay: 0 },
  { icon: Code, label: 'Develop', color: 'from-cyan-400 to-teal-500', delay: 1 },
  { icon: TestTube, label: 'Test', color: 'from-amber-400 to-orange-500', delay: 2 },
  { icon: Rocket, label: 'Deploy', color: 'from-rose-400 to-pink-600', delay: 3 },
];

const TeamworkAnimation = () => {
  return (
    <div className="h-48 overflow-hidden relative flex items-center justify-center bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5">
      {/* Animated grid background */}
      <div className="absolute inset-0 teamwork-grid opacity-30" />

      {/* Pulsing rings */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-40 h-40 rounded-full border border-primary/10 teamwork-ring-1" />
        <div className="absolute w-56 h-56 rounded-full border border-secondary/8 teamwork-ring-2" />
        <div className="absolute w-72 h-72 rounded-full border border-accent/5 teamwork-ring-3" />
      </div>

      {/* Connecting lines that pulse */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 200">
        <line x1="130" y1="60" x2="200" y2="100" className="teamwork-line" strokeDasharray="4 4" />
        <line x1="270" y1="60" x2="200" y2="100" className="teamwork-line" strokeDasharray="4 4" />
        <line x1="130" y1="140" x2="200" y2="100" className="teamwork-line" strokeDasharray="4 4" />
        <line x1="270" y1="140" x2="200" y2="100" className="teamwork-line" strokeDasharray="4 4" />
        {/* Cross connections */}
        <line x1="130" y1="60" x2="270" y2="60" className="teamwork-line-cross" strokeDasharray="2 6" />
        <line x1="130" y1="140" x2="270" y2="140" className="teamwork-line-cross" strokeDasharray="2 6" />
        <line x1="130" y1="60" x2="130" y2="140" className="teamwork-line-cross" strokeDasharray="2 6" />
        <line x1="270" y1="60" x2="270" y2="140" className="teamwork-line-cross" strokeDasharray="2 6" />
      </svg>

      {/* Floating particles */}
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          className="absolute w-1.5 h-1.5 rounded-full bg-primary/30 teamwork-particle"
          style={{
            left: `${20 + i * 12}%`,
            top: `${30 + (i % 3) * 20}%`,
            animationDelay: `${i * 0.8}s`,
          }}
        />
      ))}

      {/* Central hub */}
      <div className="relative z-10 flex items-center justify-center">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg teamwork-center-pulse">
          <Users className="w-8 h-8 text-primary-foreground" />
        </div>
        {/* Glow effect */}
        <div className="absolute w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary opacity-40 blur-lg teamwork-glow" />
      </div>

      {/* Orbiting team nodes */}
      {teamMembers.map((member, index) => {
        const positions = [
          { x: -70, y: -40 },   // top-left
          { x: 70, y: -40 },    // top-right
          { x: -70, y: 40 },    // bottom-left
          { x: 70, y: 40 },     // bottom-right
        ];
        const pos = positions[index];

        return (
          <div
            key={member.label}
            className="absolute z-10 flex flex-col items-center gap-1 teamwork-node"
            style={{
              left: `calc(50% + ${pos.x}px)`,
              top: `calc(50% + ${pos.y}px)`,
              transform: 'translate(-50%, -50%)',
              animationDelay: `${member.delay * 0.3}s`,
            }}
          >
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${member.color} flex items-center justify-center shadow-md teamwork-icon-float`}
              style={{ animationDelay: `${member.delay * 0.5}s` }}
            >
              <member.icon className="w-5 h-5 text-white" />
            </div>
            <span className="text-[10px] font-bold tracking-wider uppercase text-muted-foreground teamwork-label"
              style={{ animationDelay: `${member.delay * 0.3}s` }}
            >
              {member.label}
            </span>
          </div>
        );
      })}

      {/* Data flow dots traveling along lines */}
      {[0, 1, 2, 3].map((i) => (
        <div
          key={`dot-${i}`}
          className="absolute w-2 h-2 rounded-full bg-secondary shadow-[0_0_6px_hsl(var(--secondary))] teamwork-data-dot"
          style={{
            animationDelay: `${i * 1.2}s`,
            left: '50%',
            top: '50%',
          }}
        />
      ))}
    </div>
  );
};

export default TeamworkAnimation;
