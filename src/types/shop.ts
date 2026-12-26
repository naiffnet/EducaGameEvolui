import type { OutfitSlot, RpgClass } from './hero';

export interface SkillNode {
  id: string;
  className: RpgClass;
  title: string;
  description: string;
  requiredLevel: number;
  iconName: string;
  category: 'PASSIVE' | 'ACTIVE' | 'ULTIMATE';
  /** Ideia de estudo ligada ao símbolo; nunca um bônus */
  effect: string;
}

type ItemRarity = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';

export interface InventoryItem {
  id: string;
  name: string;
  category: 'avatar' | 'title' | 'outfit';
  /** Só para roupas e objetos: onde o herói usa */
  slot?: OutfitSlot;
  description: string;
  cost: number;
  iconName: string;
  rarity: ItemRarity;
  value?: string; // ex: avatar symbol or title text
}

/** Ferramenta de estudo: ligada a uma habilidade da BNCC. Acende quando o aluno responde às perguntas dela */
export interface StudyTool {
  id: string;
  skillId: string;
  /** Ausente = apagada (recém-comprada ou recebida numa troca) */
  litAt?: string;
}

export interface UserInventory {
  coins: number;
  ownedItemIds: string[];
  equippedTitle?: string;
  equippedAvatar?: string;
  unlockedSkillIds: string[];
  tools?: StudyTool[];
  /** Chefões cuja recompensa em moedas já entrou (o servidor confere) */
  claimedBossIds?: string[];
}

export const RARITY_LABELS: Record<ItemRarity, string> = {
  COMMON: 'Comum',
  RARE: 'Raro',
  EPIC: 'Épico',
  LEGENDARY: 'Lendário',
};
