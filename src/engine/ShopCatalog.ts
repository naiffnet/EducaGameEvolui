import type { InventoryItem, UserInventory } from '../types';

/**
 * Loja de Recompensas: preços e conferência das compras. Usado no app e no servidor. Nenhum item dá XP,
 * nota, atributo ou prazo, não há sorteio e nada custa dinheiro de verdade.
 */
export const SHOP_ITEMS: InventoryItem[] = [
  { id: 'wear-head-stars', name: 'Chapéu Estrelado', category: 'outfit', slot: 'head', description: 'Azul da noite, com uma estrela na ponta.', cost: 80, iconName: 'Shirt', rarity: 'RARE' },
  { id: 'wear-head-crown', name: 'Coroa do Saber', category: 'outfit', slot: 'head', description: 'Dourada, com pedras azuis.', cost: 140, iconName: 'Shirt', rarity: 'EPIC' },
  { id: 'wear-head-leaves', name: 'Coroa de Folhas', category: 'outfit', slot: 'head', description: 'Feita com folhas do bosque do reino.', cost: 50, iconName: 'Shirt', rarity: 'COMMON' },
  { id: 'wear-head-goggles', name: 'Óculos de Inventor', category: 'outfit', slot: 'head', description: 'De latão, para quem gosta de criar.', cost: 50, iconName: 'Shirt', rarity: 'COMMON' },
  { id: 'wear-cape-ruby', name: 'Capa Rubi', category: 'outfit', slot: 'cape', description: 'Vermelha e comprida.', cost: 70, iconName: 'Shirt', rarity: 'COMMON' },
  { id: 'wear-cape-forest', name: 'Capa da Floresta', category: 'outfit', slot: 'cape', description: 'Verde como o bosque.', cost: 70, iconName: 'Shirt', rarity: 'COMMON' },
  { id: 'wear-cape-dawn', name: 'Capa da Aurora', category: 'outfit', slot: 'cape', description: 'Roxa como o amanhecer.', cost: 90, iconName: 'Shirt', rarity: 'RARE' },
  { id: 'wear-hand-sword', name: 'Espada de Luz', category: 'outfit', slot: 'hand', description: 'De cristal, só para enfeitar: a força do herói é o que ele sabe.', cost: 160, iconName: 'Shirt', rarity: 'EPIC' },
  { id: 'wear-hand-staff', name: 'Cajado de Cristal', category: 'outfit', slot: 'hand', description: 'Com uma pedra lilás que brilha.', cost: 110, iconName: 'Shirt', rarity: 'RARE' },
  { id: 'wear-hand-spyglass', name: 'Luneta do Navegante', category: 'outfit', slot: 'hand', description: 'Para enxergar longe.', cost: 60, iconName: 'Shirt', rarity: 'COMMON' },
  { id: 'wear-hand-banner', name: 'Estandarte da Turma', category: 'outfit', slot: 'hand', description: 'Uma bandeira azul para representar o grupo.', cost: 60, iconName: 'Shirt', rarity: 'COMMON' },
  { id: 'wear-colors-sky', name: 'Traje do Céu', category: 'outfit', slot: 'colors', description: 'Muda as cores da roupa para azul e dourado.', cost: 60, iconName: 'Shirt', rarity: 'COMMON' },
  { id: 'wear-colors-sunset', name: 'Traje do Pôr do Sol', category: 'outfit', slot: 'colors', description: 'Muda as cores da roupa para laranja e roxo.', cost: 60, iconName: 'Shirt', rarity: 'COMMON' },
  { id: 'item-title-1', name: 'Título: Mestre dos Códigos', category: 'title', description: 'Mostra "Mestre dos Códigos" junto do seu herói.', cost: 100, iconName: 'Sparkles', rarity: 'RARE', value: 'Mestre dos Códigos' },
  { id: 'item-title-2', name: 'Título: Guardião do Saber', category: 'title', description: 'Mostra "Guardião do Saber" junto do seu herói.', cost: 250, iconName: 'Crown', rarity: 'LEGENDARY', value: 'Guardião do Saber' },
  { id: 'item-avatar-1', name: 'Símbolo: Dragão Lendário', category: 'avatar', description: 'Um dragão ao lado do nome do seu herói.', cost: 150, iconName: 'Zap', rarity: 'EPIC', value: '🐉' },
  { id: 'item-avatar-2', name: 'Símbolo: Fênix Estelar', category: 'avatar', description: 'Uma fênix ao lado do nome do seu herói.', cost: 200, iconName: 'Flame', rarity: 'LEGENDARY', value: '🦅' },
];

/** Itens que saíram da loja: quem comprou recebe as moedas de volta */
export const RETIRED_ITEMS: Record<string, number> = { 'item-boost-1': 80 };

export const STARTING_COINS = 120;
export const TOOL_COST = 40;

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

/**
 * O aluno só muda o próprio inventário comprando pelo preço da loja, recebendo a moeda de um chefão
 * vencido ou devolvendo um item retirado. O resto (missão aprovada, troca) vem da equipe.
 */
export function isFairInventoryChange(before: UserInventory | undefined, after: UserInventory, bossPrize: (bossId: string) => number): boolean {
  const had = new Set(before?.ownedItemIds ?? []);
  const has = after.ownedItemIds ?? [];
  const gone = [...had].filter(id => !has.includes(id));
  if (new Set(has).size !== has.length || gone.some(id => !(id in RETIRED_ITEMS))) return false;

  const tools = new Map((after.tools ?? []).map(t => [t.id, t]));
  const oldTools = before?.tools ?? [];
  if (tools.size !== (after.tools ?? []).length || oldTools.some(t => tools.get(t.id)?.skillId !== t.skillId)) return false;

  const claimed = new Set(before?.claimedBossIds ?? []);
  const prizes = [...new Set(after.claimedBossIds ?? [])].filter(id => !claimed.has(id)).map(bossPrize);
  const prices = has.filter(id => !had.has(id)).map(id => SHOP_ITEMS.find(i => i.id === id)?.cost ?? Infinity);
  const balance = (before?.coins ?? STARTING_COINS) + sum(gone.map(id => RETIRED_ITEMS[id])) + sum(prizes)
    - sum(prices) - (tools.size - oldTools.length) * TOOL_COST;
  return Number.isFinite(after.coins) && after.coins >= 0 && after.coins <= balance;
}
