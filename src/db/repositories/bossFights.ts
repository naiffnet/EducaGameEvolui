import type { BossFight } from '../../types';
import { collection } from '../collection';
import { KEYS } from '../storage';
import { INITIAL_BOSS_FIGHTS } from '../seedData';

const fights = collection<BossFight>(KEYS.BOSS_FIGHTS, { fallback: INITIAL_BOSS_FIGHTS });

export const bossFightsRepository = {
  getBossFights: (): BossFight[] => fights.list(),
  saveBossFight: (boss: BossFight) => fights.upsert(boss),
  deleteBossFight: (id: string) => fights.remove(id),
};
