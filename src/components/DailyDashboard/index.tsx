import type React from 'react';
import type { RpgCharacter, SchoolYear } from '../../types';
import { Zap } from 'lucide-react';
import { RhythmIndicator } from '../RhythmIndicator';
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
    <div className="evolution-card p-24">
      {/* Header */}
      <div className="flex justify-between items-start wrap gap-8 mb-24">
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '800', margin: '0 0 4px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Zap size={20} className="text-accent" /> Progresso Diário
          </h3>
          <p className="fs-sm text-soft m-0">
            Atividade de hoje — {new Date().toLocaleDateString('pt-BR')}
          </p>
        </div>
        <RhythmIndicator hero={character} />
      </div>

      <XpToday character={character} schoolYear={schoolYear} />
      <DailyTasks character={character} onCompleteTask={onCompleteTask} />
      <LevelUpProgress character={character} />
      <TodayMilestones character={character} />
    </div>
  );
};
