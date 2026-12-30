import { useState } from 'react';
import { Coins } from 'lucide-react';
import { db } from '../../db/database';
import { RARITY_LABELS, type InventoryItem, type OutfitSlot } from '../../types';
import { getHeroTier, resolveHeroSpec } from '../../engine/HeroCatalog';
import { HeroFigure, ItemImage, SymbolImage } from '../HeroFigure';
import type { ShopPanelProps } from './index';

type Group = OutfitSlot | 'extra';
const GROUPS: Record<Group, string> = { head: 'Cabeça', cape: 'Capas', hand: 'Na mão', colors: 'Cores', extra: 'Títulos e símbolos' };
const groupOf = (item: InventoryItem): Group => item.slot ?? 'extra';

/** Roupas, objetos, títulos e símbolos: o item em uso aparece ao lado do herói */
export function WardrobePanel({ user, onChange }: ShopPanelProps) {
  const [group, setGroup] = useState<Group>('head');
  const inventory = db.getUserInventory(user.id);
  const hero = user.rpgCharacter!;
  const spec = resolveHeroSpec(hero.heroSpecId, hero.selectedClass);
  const look = hero.appearance ?? { skinTone: 1, hairColor: hero.gender === 'FEMALE' ? 2 : 1 };

  const isWorn = (item: InventoryItem) =>
    item.slot ? look.outfit?.[item.slot] === item.id : (item.category === 'title' ? inventory.equippedTitle : inventory.equippedAvatar) === item.value;

  const buy = (item: InventoryItem) => {
    if (db.buyItem(user.id, item.id)) onChange(`"${item.name}" agora é seu. Toque em Usar para mostrar no herói.`);
  };
  const toggle = (item: InventoryItem) => {
    const worn = isWorn(item);
    if (item.slot) db.wearItem(user.id, item.slot, worn ? undefined : item.id);
    else db.saveUserInventory(user.id, { ...inventory, [item.category === 'title' ? 'equippedTitle' : 'equippedAvatar']: worn ? undefined : item.value });
    onChange(worn ? `"${item.name}" foi guardado.` : `Seu herói está usando "${item.name}".`);
  };

  return (
    <section aria-label="Guarda-roupa">
      <div role="group" aria-label="Tipo de item" className="flex wrap gap-8 mb-16">
        {(Object.keys(GROUPS) as Group[]).map(id => <button key={id} type="button" aria-pressed={id === group} className={`btn btn-sm ${id === group ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setGroup(id)}>{GROUPS[id]}</button>)}
      </div>
      <ul className="shop-grid">
        {db.getInventoryItems().filter(i => groupOf(i) === group).map(item => {
          const owned = inventory.ownedItemIds.includes(item.id);
          const worn = owned && isWorn(item);
          const missing = item.cost - inventory.coins;
          return (
            <li key={item.id} className={`card p-16 stack gap-10${worn ? ' shop-worn' : ''}`}>
              {item.slot && spec && (
                <div className="flex wrap items-center justify-center gap-8">
                  <ItemImage id={item.id} size={96} />
                  {worn && <HeroFigure spec={spec} tier={getHeroTier(hero.level)} gender={hero.gender} size={80} ariaLabel={`Seu herói com ${item.name}`} appearance={look} />}
                </div>
              )}
              {item.category === 'avatar' && item.value && <span className="text-center"><SymbolImage kind="shop" symbol={item.value} size={96} /></span>}
              <div className="flex-1">
                <strong className="block fs-lg text-main">{item.name}</strong>
                <span className="block fs-md text-soft">{item.description}</span>
                <span className="fs-sm text-soft">{RARITY_LABELS[item.rarity]}</span>
              </div>
              {owned
                ? <button type="button" aria-pressed={worn} className={`btn w-full ${worn ? 'btn-secondary' : 'btn-primary'}`} onClick={() => toggle(item)}>{worn ? 'Guardar' : 'Usar'}</button>
                : <button type="button" className="btn btn-primary w-full row justify-center gap-6" disabled={missing > 0} onClick={() => buy(item)}><Coins size={15} /> {missing > 0 ? `Faltam ${missing} moedas` : `Comprar por ${item.cost}`}</button>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
