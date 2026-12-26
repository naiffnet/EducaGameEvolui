import type React from 'react';
import { ManualHeader } from './ManualHeader';
import { ClassExplorer } from './ClassExplorer';
import { RewardRules } from './RewardRules';
import { Faq } from './Faq';

export const GamificationManual: React.FC = () => {
  return (
    <div style={{ maxWidth: 1150, margin: '0 auto', textAlign: 'left' }} role="region" aria-label="Manual de Gamificação Pedagógica">
      <ManualHeader />
      <ClassExplorer />
      <RewardRules />
      <Faq />
    </div>
  );
};
