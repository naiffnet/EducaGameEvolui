import type { RpgClass } from './hero';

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
  category: 'avatar' | 'title';
  description: string;
  cost: number;
  iconName: string;
  rarity: ItemRarity;
  value?: string; // ex: avatar symbol or title text
}

export interface UserInventory {
  coins: number;
  ownedItemIds: string[];
  equippedTitle?: string;
  equippedAvatar?: string;
  unlockedSkillIds: string[];
}

export const RARITY_LABELS: Record<ItemRarity, string> = {
  COMMON: 'Comum',
  RARE: 'Raro',
  EPIC: 'Épico',
  LEGENDARY: 'Lendário',
};
