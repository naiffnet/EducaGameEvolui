import type { SkillNode, InventoryItem, UserInventory } from '../../types';
import { KEYS, readJson, readJsonOr, writeJson } from '../storage';
import { INITIAL_SKILL_NODES, INITIAL_INVENTORY_ITEMS } from '../seedData';

type Inventories = Record<string, UserInventory>;

/** Loja, inventário e árvore de habilidades do herói */
export const shopRepository = {
  getSkillNodes: (): SkillNode[] => readJson(KEYS.SKILL_NODES, INITIAL_SKILL_NODES),
  getInventoryItems: (): InventoryItem[] => readJson(KEYS.INVENTORY_ITEMS, INITIAL_INVENTORY_ITEMS),

  getUserInventory: (userId: string): UserInventory =>
    readJsonOr<Inventories>(KEYS.USER_INVENTORIES, {})[userId]
    ?? { coins: 120, ownedItemIds: [], unlockedSkillIds: ['skill-warrior-1', 'skill-mage-1', 'skill-queen-1', 'skill-pirate-1'] },

  saveUserInventory(userId: string, inventory: UserInventory) {
    try {
      writeJson(KEYS.USER_INVENTORIES, { ...readJson<Inventories>(KEYS.USER_INVENTORIES, {}), [userId]: inventory });
    } catch { /* inventário ilegível ou navegador sem espaço: mantém o que está salvo */ }
  },
};

export function removeUserInventory(userId: string) {
  const inventories = readJsonOr<Inventories>(KEYS.USER_INVENTORIES, {});
  delete inventories[userId];
  writeJson(KEYS.USER_INVENTORIES, inventories);
}
