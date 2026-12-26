import { Flame } from 'lucide-react';
import type { RpgCharacter } from '../types';
import { getRhythm } from '../engine/StudyRhythm';

/** Meta de estudo da semana: dias estudados e, quando houver, as semanas já cumpridas */
export function RhythmIndicator({ hero, size = 'sm' }: { hero: RpgCharacter; size?: 'sm' | 'md' }) {
  const { days, goal, reached, weeks } = getRhythm(hero);
  return (
    <span
      className={`inline-row gap-6 nowrap extrabold ${size === 'sm' ? 'fs-xs' : 'fs-md'}`}
      title={`Meta da semana: estudar em ${goal} dias. Descansar faz parte: nada se perde.`}
      style={{
        padding: size === 'sm' ? '4px 10px' : '6px 14px', borderRadius: 'var(--radius-full)',
        background: reached ? 'var(--accent-glow)' : 'var(--bg-tertiary)', color: 'var(--text-primary)',
        border: `1px solid ${reached ? 'var(--accent)' : 'var(--border)'}`,
      }}
    >
      <Flame size={size === 'sm' ? 16 : 20} className="text-accent" aria-hidden="true" />
      {reached ? 'Meta da semana cumprida' : `${days} de ${goal} dias na semana`}
      {weeks > 0 && <span className="text-soft">· {weeks} {weeks === 1 ? 'semana' : 'semanas'}</span>}
    </span>
  );
}
