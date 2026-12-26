import type { SkillNode, InventoryItem, UserInventory } from '../../types';
import { KEYS, readJson, readJsonOr, writeJson } from '../storage';
import { INITIAL_SKILL_NODES, INITIAL_INVENTORY_ITEMS, RETIRED_ITEMS } from '../seeds/shop';

type Inventories = Record<string, UserInventory>;

/** Tira do inventário os itens que saíram da loja e devolve as moedas. Sem nada a tirar, devolve o mesmo inventário */
function withoutRetiredItems(inventory: UserInventory): UserInventory {
  const retired = inventory.ownedItemIds.filter(id => id in RETIRED_ITEMS);
  if (!retired.length) return inventory;
  return {
    ...inventory,
    coins: inventory.coins + retired.reduce((sum, id) => sum + RETIRED_ITEMS[id], 0),
    ownedItemIds: inventory.ownedItemIds.filter(id => !(id in RETIRED_ITEMS)),
  };
}

/** Loja, inventário e árvore de habilidades do herói */
export const shopRepository = {
  getSkillNodes: (): SkillNode[] => INITIAL_SKILL_NODES,
  getInventoryItems: (): InventoryItem[] => INITIAL_INVENTORY_ITEMS,

  getUserInventory: (userId: string): UserInventory =>
    withoutRetiredItems(readJsonOr<Inventories>(KEYS.USER_INVENTORIES, {})[userId]
    ?? { coins: 120, ownedItemIds: [], unlockedSkillIds: ['skill-warrior-1', 'skill-mage-1', 'skill-queen-1', 'skill-pirate-1'] }),

  saveUserInventory(userId: string, inventory: UserInventory) {
    try {
      writeJson(KEYS.USER_INVENTORIES, { ...readJson<Inventories>(KEYS.USER_INVENTORIES, {}), [userId]: inventory });
    } catch { /* inventário ilegível ou navegador sem espaço: mantém o que está salvo */ }
  },
};
