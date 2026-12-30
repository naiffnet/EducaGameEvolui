import { useMemo } from 'react';
import type { User } from '../../../types';
import { db } from '../../../db/database';
import { hasBossReward } from '../../../engine/BossFightEngine';
import { SymbolImage } from '../../../components/HeroFigure';
import { ProgressBar } from '../../../components/ui/ProgressBar';

/** Chefão da turma em uma linha: quanto falta para vencer, ou a recompensa esperando */
export function BossLink({ user, onOpen }: { user: User; onOpen: () => void }) {
  const progress = useMemo(() => {
    const mine = db.getBossFightProgress().filter(p => p.boss.schoolClass === user.schoolClass);
    return mine.find(p => p.boss.status === 'VICTORIOUS' && !hasBossReward(user, p.boss.id)) ?? mine.find(p => p.boss.status === 'ACTIVE');
  }, [user]);
  if (!progress) return null;

  const { boss, hp } = progress;
  const won = boss.status === 'VICTORIOUS';
  return (
    <button type="button" className="adventure-link" onClick={onOpen}>
      <SymbolImage kind="boss" symbol={boss.avatarSymbol} size={72} />
      <span className="min-w-0 flex-1">
        <span className="block fs-xs bold text-soft">Chefão da turma</span>
        <span className="block fs-lg bold text-main">{boss.bossName}</span>
        {won
          ? <span className="block fs-md bold text-success mt-2">Vocês venceram! Receba sua recompensa 🎁</span>
          : (
            <>
              <ProgressBar percent={Math.round((hp / boss.maxHp) * 100)} height={8} color="var(--danger)" style={{ margin: '6px 0 4px' }} />
              <span className="block fs-xs text-soft">{hp} de {boss.maxHp} de vida</span>
            </>
          )}
      </span>
    </button>
  );
}
