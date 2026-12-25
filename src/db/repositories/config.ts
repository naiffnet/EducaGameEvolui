import type { SystemConfig } from '../../types';
import { KEYS, readJson, writeJson } from '../storage';
import { INITIAL_CONFIG } from '../seedData';

export const configRepository = {
  getConfig: (): SystemConfig => readJson(KEYS.CONFIG, INITIAL_CONFIG),
  saveConfig: (config: SystemConfig) => writeJson(KEYS.CONFIG, config),
};
