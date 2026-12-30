import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { HERO_SPECS } from '../src/engine/HeroCatalog';
import { MASTER_ORDERS } from '../src/engine/MasterCatalog';
import { FIGURE_TONES, figureName, skinToneFor, toneOf, wornItems } from '../src/engine/Figures';
import { ART_AGES } from '../src/engine/ArtAge';
import { DRESSES } from '../src/engine/Wardrobe';
import { GUILD_EMBLEMS } from '../src/engine/Guilds';
import { SHOP_ITEMS } from '../src/engine/ShopCatalog';
import { SUBJECTS } from '../src/engine/SkillMasteryEngine';
import { BOSS_LOOKS, SEASON_IMAGE, STONE_IMAGE, relicImage, symbolImage, toolImage } from '../src/engine/SymbolArt';
import type { Subject } from '../src/types';

describe('figuras 3D', () => {
  it('todo herói e Mestre tem imagem nos três tons de pele, e todo item da loja tem a sua', () => {
    const names = [
      ...[...HERO_SPECS, ...MASTER_ORDERS].flatMap(s => (['MALE', 'FEMALE'] as const).flatMap(g => ([1, 2, 3] as const).map(t => figureName(s.id, g, t)))),
      ...HERO_SPECS.flatMap(s => (['MALE', 'FEMALE'] as const).flatMap(g => ([1, 2, 3] as const).flatMap(t => ART_AGES.map(a => figureName(s.id, g, t, a.id))))),
      ...Object.keys(DRESSES),
    ];
    expect(names.filter(n => !existsSync(`public/figuras/${n}.webp`))).toEqual([]);
  });

  it('todo chefão, guilda, símbolo, ferramenta e relíquia tem imagem', () => {
    const symbols = [
      ...BOSS_LOOKS.map(b => symbolImage('boss', b.symbol)),
      ...GUILD_EMBLEMS.map(e => symbolImage('guild', e)),
      ...SHOP_ITEMS.filter(i => i.category === 'avatar').map(i => symbolImage('shop', i.value!)),
    ];
    const objects = (Object.keys(SUBJECTS) as Subject[]).flatMap(s => [toolImage(s), relicImage(s)]);
    expect([...symbols, ...objects, STONE_IMAGE, SEASON_IMAGE].filter(n => !n || !existsSync(`public/figuras/${n}.webp`))).toEqual([]);
  });

  it('os três tons de cada figura são imagens diferentes', () => {
    const repeated = [...HERO_SPECS, ...MASTER_ORDERS].flatMap(s => (['MALE', 'FEMALE'] as const).flatMap(g => ART_AGES.map(a => a.id).filter(age =>
      new Set(([1, 2, 3] as const).map(t => readFileSync(`public/figuras/${figureName(s.id, g, t, age)}.webp`, 'base64'))).size < 3).map(age => figureName(s.id, g, 1, age))));
    expect(repeated).toEqual([]);
  });

  it('o herói cresce em quatro idades, conforme a turma; o Mestre é o mesmo para todos', () => {
    expect(ART_AGES.map(a => figureName('POETA', 'MALE', 2, a.id))).toEqual(['POETA-MALE-2', 'POETA-MALE-PRE-2', 'POETA-MALE-ADOLESCENTE-2', 'POETA-MALE-JOVEM-2']);
    expect(figureName('MASTER_ERAS', 'FEMALE', 1, 4)).toBe('MASTER_ERAS-FEMALE-1');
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
