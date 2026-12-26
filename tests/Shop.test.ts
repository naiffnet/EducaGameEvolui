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
