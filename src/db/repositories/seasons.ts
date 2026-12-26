import type { Season } from '../../types';
import { collection } from '../collection';
import { KEYS } from '../storage';

const seasons = collection<Season>(KEYS.SEASONS);

/** Temporadas das turmas */
export const seasonsRepository = {
  getSeasons: (): Season[] => seasons.list(),
  saveSeason: (season: Season) => seasons.upsert(season, 'start'),
  deleteSeason: (id: string) => seasons.remove(id),
};
