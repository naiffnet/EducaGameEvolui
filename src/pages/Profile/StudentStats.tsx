import type React from 'react';
import type { User, RpgCharacter } from '../../types';
import { getRhythm } from '../../engine/StudyRhythm';
import { Trophy, Zap, Flame } from 'lucide-react';

interface StatChipProps {
  icon: React.ReactNode;
  tone: 'primary' | 'accent' | 'success';
  label: string;
  children: React.ReactNode;
}

function StatChip({ icon, tone, label, children }: StatChipProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '10px 16px',
        borderRadius: 'var(--radius-md)',
        backgroundColor: 'var(--bg-primary)',
        border: '1px solid var(--border)',
        flex: '1 1 200px',
      }}
    >
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: 'var(--radius-sm)',
          backgroundColor: `var(--${tone}-glow)`,
          color: `var(--${tone})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 800,
        }}
      >
        {icon}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          {label}
        </span>
        <span className="fs-lg extrabold text-main">
          {children}
        </span>
      </div>
    </div>
  );
}

/** XP, sequência de dias e medalhas */
export function StudentStats({ user, hero, nextLevelXp }: { user: User; hero: RpgCharacter; nextLevelXp: number }) {
  const rhythm = getRhythm(hero);
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px',
        paddingTop: '20px',
        borderTop: '1px solid var(--border)',
        position: 'relative',
        zIndex: 1,
      }}
    >
      <StatChip icon={<Zap size={18} />} tone="primary" label="Experiência">
        {hero.xp} <span className="fs-xs text-faint semibold">/ {nextLevelXp} XP</span>
      </StatChip>
      <StatChip icon={<Flame size={18} />} tone="accent" label="Meta da Semana">
        {rhythm.days} de {rhythm.goal} dias de estudo
      </StatChip>
      <StatChip icon={<Trophy size={18} />} tone="success" label="Conquistas">
        {user.unlockedBadges.length} Medalhas Obtidas
      </StatChip>
    </div>
  );
}
