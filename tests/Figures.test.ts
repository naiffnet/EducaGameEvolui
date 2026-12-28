import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { HERO_SPECS } from '../src/engine/HeroCatalog';
import { MASTER_ORDERS } from '../src/engine/MasterCatalog';
import { FIGURE_TONES, figureName, skinToneFor, toneOf, wornItems } from '../src/engine/Figures';
import { DRESSES } from '../src/engine/Wardrobe';

describe('figuras 3D', () => {
  it('todo herói e Mestre tem imagem nos três tons de pele, e todo item da loja tem a sua', () => {
    const names = [
      ...[...HERO_SPECS, ...MASTER_ORDERS].flatMap(s => (['MALE', 'FEMALE'] as const).flatMap(g => ([1, 2, 3] as const).map(t => figureName(s.id, g, t)))),
      ...Object.keys(DRESSES),
    ];
    expect(names.filter(n => !existsSync(`public/figuras/${n}.webp`))).toEqual([]);
  });

  it('os três tons de cada figura são imagens diferentes', () => {
    const repeated = [...HERO_SPECS, ...MASTER_ORDERS].flatMap(s => (['MALE', 'FEMALE'] as const).filter(g =>
      new Set(([1, 2, 3] as const).map(t => readFileSync(`public/figuras/${figureName(s.id, g, t)}.webp`, 'base64'))).size < 3).map(g => `${s.id}-${g}`));
    expect(repeated).toEqual([]);
  });

  it('os 6 tons do cadastro viram 3, e o tom escolhido na tela volta igual', () => {
    expect([undefined, 0, 1, 2, 3, 4, 5, 99].map(toneOf)).toEqual([1, 1, 1, 2, 2, 3, 3, 3]);
    expect(FIGURE_TONES.map((_, i) => toneOf(skinToneFor(i)) - 1)).toEqual([0, 1, 2]);
  });

  it('só os itens em uso aparecem ao lado do herói', () => {
    expect(wornItems(undefined)).toEqual([]);
    expect(wornItems({ hand: 'wear-hand-staff', head: 'wear-head-crown' })).toEqual(['wear-head-crown', 'wear-hand-staff']);
  });
});
