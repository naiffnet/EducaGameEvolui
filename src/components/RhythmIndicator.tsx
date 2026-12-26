import type { ReactNode } from 'react';
import { CalendarCheck, CalendarDays, type LucideIcon } from 'lucide-react';
import type { RpgCharacter } from '../types';
import { useSystem } from '../context/SystemContext';
import { describeStudyGoal, getRhythm } from '../engine/StudyRhythm';

const TODAY = { done: 'Meta de hoje cumprida', pending: 'Meta de hoje: 1 atividade', free: 'Hoje é dia livre' };

type Size = 'sm' | 'md';

function GoalPill({ icon: Icon, done, size, children }: { icon: LucideIcon; done: boolean; size: Size; children: ReactNode }) {
  return (
    <span
      className={`inline-row gap-6 nowrap extrabold ${size === 'sm' ? 'fs-xs' : 'fs-md'}`}
      style={{
        padding: size === 'sm' ? '4px 10px' : '6px 14px', borderRadius: 'var(--radius-full)',
        background: done ? 'var(--accent-glow)' : 'var(--bg-tertiary)', color: 'var(--text-primary)',
        border: `1px solid ${done ? 'var(--accent)' : 'var(--border)'}`,
      }}
    >
      <Icon size={size === 'sm' ? 16 : 20} className="text-accent" aria-hidden="true" />
      {children}
    </span>
  );
}

/** Meta de estudo da escola (diária, semanal ou as duas) e o andamento do aluno */
export function RhythmIndicator({ hero, size = 'sm' }: { hero: RpgCharacter; size?: Size }) {
  const { config } = useSystem();
  const { today, weekly, days, goal, reached, weeks } = getRhythm(hero, config.studyGoal);
  return (
    <span className="inline-row wrap gap-6" title={`Meta de estudo: ${describeStudyGoal(config.studyGoal)}. Descansar faz parte: nada se perde.`}>
      {today && <GoalPill icon={CalendarCheck} done={today === 'done'} size={size}>{TODAY[today]}</GoalPill>}
      {weekly && (
        <GoalPill icon={CalendarDays} done={reached} size={size}>
          {reached ? 'Meta da semana cumprida' : `${days} de ${goal} dias na semana`}
          {weeks > 0 && <span className="text-soft">· {weeks} {weeks === 1 ? 'semana' : 'semanas'}</span>}
        </GoalPill>
      )}
    </span>
  );
}
