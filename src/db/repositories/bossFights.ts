import type { BossFight } from '../../types';
import { collection } from '../collection';
import { KEYS } from '../storage';

const fights = collection<BossFight>(KEYS.BOSS_FIGHTS);

export const bossFightsRepository = {
  getBossFights: (): BossFight[] => fights.list(),
  saveBossFight: (boss: BossFight) => fights.upsert(boss),
  deleteBossFight: (id: string) => fights.remove(id),
};
