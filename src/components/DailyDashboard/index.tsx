import type React from 'react';
import type { RpgCharacter, SchoolYear } from '../../types';
import { Zap } from 'lucide-react';
import { StreakBadge } from './StreakBadge';
import { XpToday } from './XpToday';
import { DailyTasks } from './DailyTasks';
import { LevelUpProgress } from './LevelUpProgress';
import { TodayMilestones } from './TodayMilestones';

interface DailyDashboardProps {
  character: RpgCharacter;
  onCompleteTask?: (taskId: string) => void;
  /** Ano escolar do aluno: mostra o teto anual do XP que não vem de habilidades */
  schoolYear?: SchoolYear | null;
}

export const DailyDashboard: React.FC<DailyDashboardProps> = ({ character, onCompleteTask, schoolYear }) => {
  return (
    <div className="evolution-card" style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '800', margin: '0 0 4px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Zap size={20} style={{ color: 'var(--accent)' }} /> Progresso Diário
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>
            Atividade de hoje — {new Date().toLocaleDateString('pt-BR')}
          </p>
        </div>
        <StreakBadge character={character} />
      </div>

      <XpToday character={character} schoolYear={schoolYear} />
      <DailyTasks character={character} onCompleteTask={onCompleteTask} />
      <LevelUpProgress character={character} />
      <TodayMilestones character={character} />
    </div>
  );
};
