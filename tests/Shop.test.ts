import { beforeEach, describe, expect, it, vi } from 'vitest';

// O banco lê o localStorage ao ser importado: precisa existir antes. Sempre no modo local.
vi.hoisted(() => {
  const data = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => { data.set(k, String(v)); },
    removeItem: (k: string) => { data.delete(k); },
    clear: () => data.clear(),
  });
  vi.stubEnv('VITE_API_URL', '');
});

import { db } from '../src/db/database';
import { HERO_SPECS } from '../src/engine/HeroCatalog';
import { buildHeroGrid } from '../src/engine/PixelHeroSprite';
import { SHOP_ITEMS, isFairInventoryChange } from '../src/engine/ShopCatalog';
import { DRESSES } from '../src/engine/Wardrobe';
import type { UserInventory } from '../src/types';
import { makeStudent } from './fixtures';

const STUDENT = 'aluna-da-loja';

describe('Loja e árvore de habilidades', () => {
  beforeEach(() => localStorage.clear());

  it('quem comprou o Frasco de XP Duplo recebe as moedas de volta, uma única vez', () => {
    db.saveUserInventory(STUDENT, { coins: 40, ownedItemIds: ['item-title-1', 'item-boost-1'], unlockedSkillIds: [] });
    const first = db.getUserInventory(STUDENT);
    expect(first).toMatchObject({ coins: 120, ownedItemIds: ['item-title-1'] });
    db.saveUserInventory(STUDENT, first);
    expect(db.getUserInventory(STUDENT).coins).toBe(120);
  });

  it('uma cópia antiga do catálogo salva no navegador não traz o frasco de volta', () => {
    localStorage.setItem('lms_inventory_items', JSON.stringify([{ id: 'item-boost-1' }]));
    expect(db.getInventoryItems().some(i => i.id === 'item-boost-1')).toBe(false);
  });

  it('nada na loja nem na árvore promete XP, moedas, dano ou prazo', () => {
    const texts = [...db.getInventoryItems(), ...db.getSkillNodes()].map(i => JSON.stringify([('name' in i ? i.name : i.title), i.description, 'effect' in i ? i.effect : '']));
    for (const text of texts) expect(text).not.toMatch(/\+\d|x2|2x|\bXP\b|moedas|dano|tolerância|bônus/i);
  });
});

describe('Guarda-roupa e ferramentas', () => {
  beforeEach(() => {
    localStorage.clear();
    db.resetDB();
    db.addUser(makeStudent({ id: STUDENT, schoolClass: '9º Ano A' }));
  });
  const outfit = () => db.getUsers().find(u => u.id === STUDENT)?.rpgCharacter?.appearance?.outfit;

  it('só veste o que comprou, e guardar devolve o herói como era', () => {
    db.wearItem(STUDENT, 'head', 'wear-head-leaves');
    expect(outfit()).toBeUndefined();
    expect(db.buyItem(STUDENT, 'wear-head-leaves')).toBe(true);
    expect(db.buyItem(STUDENT, 'wear-head-leaves')).toBe(false);
    expect(db.buyItem(STUDENT, 'wear-hand-sword')).toBe(false);
    expect(db.getUserInventory(STUDENT).coins).toBe(70);
    db.wearItem(STUDENT, 'head', 'wear-head-leaves');
    expect(outfit()).toEqual({ head: 'wear-head-leaves' });
    db.wearItem(STUDENT, 'head');
    expect(outfit()).toEqual({});
  });

  it('toda roupa da loja tem desenho no lugar certo e muda o herói', () => {
    const clothes = SHOP_ITEMS.filter(i => i.category === 'outfit');
    expect(clothes.map(i => i.id).sort()).toEqual(Object.keys(DRESSES).sort());
    const plain = JSON.stringify(buildHeroGrid({ spec: HERO_SPECS[0], tier: 2 }));
    for (const item of clothes) {
      expect(DRESSES[item.id].slot).toBe(item.slot);
      expect(JSON.stringify(buildHeroGrid({ spec: HERO_SPECS[0], tier: 2, outfit: { [item.slot!]: item.id } })), item.name).not.toBe(plain);
    }
  });

  it('a ferramenta vem apagada, é uma por habilidade e acende', () => {
    expect(db.buyTool(STUDENT, 'sk-ef9-matematica-1')).toBe(true);
    expect(db.buyTool(STUDENT, 'sk-ef9-matematica-1')).toBe(false);
    const [tool] = db.getUserInventory(STUDENT).tools!;
    expect(tool.litAt).toBeUndefined();
    db.lightTool(STUDENT, tool.id);
    expect(db.getUserInventory(STUDENT)).toMatchObject({ coins: 80, tools: [{ skillId: 'sk-ef9-matematica-1', litAt: expect.any(String) }] });
  });

  it('o servidor recusa moeda inventada, item sem pagar e item desconhecido', () => {
    const inv = (coins: number, extra: Partial<UserInventory> = {}): UserInventory => ({ coins, ownedItemIds: [], unlockedSkillIds: [], ...extra });
    const fair = (before: UserInventory | undefined, after: UserInventory) => isFairInventoryChange(before, after, id => (id === 'vencido' ? 50 : 0));
    expect(fair(undefined, inv(120))).toBe(true);
    expect(fair(undefined, inv(121))).toBe(false);
    expect(fair(inv(100), inv(50, { ownedItemIds: ['wear-head-leaves'] }))).toBe(true);
    expect(fair(inv(100), inv(100, { ownedItemIds: ['wear-head-leaves'] }))).toBe(false);
    expect(fair(inv(100), inv(100, { ownedItemIds: ['inventado'] }))).toBe(false);
    expect(fair(inv(100), inv(60, { tools: [{ id: 't', skillId: 's' }] }))).toBe(true);
    expect(fair(inv(60, { tools: [{ id: 't', skillId: 's' }] }), inv(60, { tools: [{ id: 't', skillId: 'outra' }] }))).toBe(false);
    expect(fair(inv(10), inv(60, { claimedBossIds: ['vencido'] }))).toBe(true);
    expect(fair(inv(60, { claimedBossIds: ['vencido'] }), inv(110, { claimedBossIds: ['vencido'] }))).toBe(false);
    expect(fair(inv(0, { ownedItemIds: ['item-boost-1'] }), inv(80))).toBe(true);
  });
});
