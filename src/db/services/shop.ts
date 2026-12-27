import type { OutfitSlot, UserInventory } from '../../types';
import { SHOP_ITEMS, TOOL_COST } from '../../engine/ShopCatalog';
import { DRESSES } from '../../engine/Wardrobe';
import { newId } from '../../lib/ids';
import { shopRepository } from '../repositories/shop';
import { usersRepository } from '../repositories/users';

const pay = (userId: string, cost: number, change: (inventory: UserInventory) => Partial<UserInventory>): boolean => {
  const inventory = shopRepository.getUserInventory(userId);
  if (inventory.coins < cost) return false;
  shopRepository.saveUserInventory(userId, { ...inventory, coins: inventory.coins - cost, ...change(inventory) });
  return true;
};

/** Compra um item da loja; false se já tem ou se faltam moedas */
export function buyItem(userId: string, itemId: string): boolean {
  const item = SHOP_ITEMS.find(i => i.id === itemId);
  if (!item || shopRepository.getUserInventory(userId).ownedItemIds.includes(itemId)) return false;
  return pay(userId, item.cost, inv => ({ ownedItemIds: [...inv.ownedItemIds, itemId] }));
}

/** Compra a ferramenta de uma habilidade; ela vem apagada. Uma por habilidade */
export function buyTool(userId: string, skillId: string): boolean {
  if (shopRepository.getUserInventory(userId).tools?.some(t => t.skillId === skillId)) return false;
  return pay(userId, TOOL_COST, inv => ({ tools: [...(inv.tools ?? []), { id: newId('tool'), skillId }] }));
}

/** Acende a ferramenta: o aluno acertou as perguntas da habilidade */
export function lightTool(userId: string, toolId: string) {
  const inventory = shopRepository.getUserInventory(userId);
  shopRepository.saveUserInventory(userId, {
    ...inventory,
    tools: inventory.tools?.map(t => (t.id === toolId ? { ...t, litAt: new Date().toISOString() } : t)),
  });
}

/** Veste um item comprado ou, sem item, esvazia o lugar. A roupa fica no herói: aparece também para a turma */
export function wearItem(userId: string, slot: OutfitSlot, itemId?: string) {
  const user = usersRepository.getUsers().find(u => u.id === userId);
  const hero = user?.rpgCharacter;
  if (!user || !hero) return;
  if (itemId && (DRESSES[itemId]?.slot !== slot || !shopRepository.getUserInventory(userId).ownedItemIds.includes(itemId))) return;
  const look = hero.appearance ?? { skinTone: 1, hairColor: hero.gender === 'FEMALE' ? 2 : 1 };
  const outfit = { ...look.outfit, [slot]: itemId };
  if (!itemId) delete outfit[slot];
  usersRepository.updateUser({ ...user, rpgCharacter: { ...hero, appearance: { ...look, outfit } } });
}
