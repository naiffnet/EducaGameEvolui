import type { BossFight } from '../../types';
import { collection } from '../collection';
import { KEYS } from '../storage';
import { INITIAL_BOSS_FIGHTS } from '../seedData';

const fights = collection<BossFight>(KEYS.BOSS_FIGHTS, { fallback: INITIAL_BOSS_FIGHTS });

export const bossFightsRepository = {
  getBossFights: (): BossFight[] => fights.list(),
  saveBossFight: (boss: BossFight) => fights.upsert(boss),

  dealDamageToBoss(bossId: string, damage: number): BossFight | null {
    const fights = bossFightsRepository.getBossFights();
    const boss = fights.find(b => b.id === bossId);
    if (!boss || boss.status === 'VICTORIOUS') return null;

    boss.currentHp = Math.max(0, boss.currentHp - damage);
    if (boss.currentHp === 0) {
      boss.status = 'VICTORIOUS';
    }
    bossFightsRepository.saveBossFight(boss);
    return boss;
  },

  deleteBossFight: (id: string) => fights.remove(id),
};
