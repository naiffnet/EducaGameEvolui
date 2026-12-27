import { describe, it, expect } from 'vitest';
import { ART_AGES, artAgeFor } from '../src/engine/ArtAge';
import { HERO_SPECS } from '../src/engine/HeroCatalog';
import { ANIMATIONS, NEUTRAL_POSE, poseFor, type HeroAnim, type SpriteOptions } from '../src/engine/HeroAnimation';
import { buildHdHero, hdSize, shrink } from '../src/engine/hd';
import { heroGridSize } from '../src/engine/heroImage';
import { MASTER_ORDERS } from '../src/engine/MasterCatalog';
import { SHOP_ITEMS } from '../src/engine/ShopCatalog';

const mage = HERO_SPECS.find(s => s.id === 'MAGO_ELEMENTAL')!;
const draw = (o: Partial<SpriteOptions> = {}) => buildHdHero({ spec: mage, tier: 3, age: 2, ...o });
const everyone = [...HERO_SPECS, ...MASTER_ORDERS];
const same = (a: ReturnType<typeof draw>, b: ReturnType<typeof draw>) => a.w === b.w && Buffer.from(a.data.buffer).equals(Buffer.from(b.data.buffer));
const allDifferent = (images: ReturnType<typeof draw>[]) => images.every((a, i) => images.every((b, j) => i === j || !same(a, b)));

describe('desenho do herói por idade da turma', () => {
  it('a faixa vem do ano escolar; sem turma, a do meio do Fundamental', () => {
    expect((['EF1', 'EF3', 'EF4', 'EF6', 'EF7', 'EF9', 'EM1', 'EM3'] as const).map(artAgeFor)).toEqual([1, 1, 2, 2, 3, 3, 4, 4]);
    expect(artAgeFor(null)).toBe(2);
  });

  it('a definição cresce com a idade', () => {
    const widths = ART_AGES.map(a => hdSize({ age: a.id }).w);
    expect(widths).toEqual([...widths].sort((a, b) => a - b));
    expect(new Set(widths).size).toBe(4);
    for (const { id } of ART_AGES) { const { w, h } = hdSize({ age: id }), image = draw({ age: id }); expect([image.w, image.h]).toEqual([w, h]); }
  });

  it('cada herói e cada Mestre tem um desenho só dele, que muda a cada evolução', () => {
    const seen = everyone.map(spec => Buffer.from(draw({ spec }).data.buffer).toString('base64'));
    expect(new Set(seen).size).toBe(everyone.length);
    for (const spec of HERO_SPECS) for (const age of [1, 3] as const) expect(allDifferent(([1, 2, 3, 4] as const).map(tier => draw({ spec, age, tier }))), `${spec.id} faixa ${age}`).toBe(true);
  });

  it('a miniatura é reduzida pela média, sem perder o tamanho certo', () => {
    const grid = heroGridSize(4, 104), small = shrink(draw({ age: 4 }), grid.step);
    expect(grid.step).toBe(4);
    expect([small.w, small.h]).toEqual([grid.w, grid.h]);
    expect(small.data.some((v, i) => i % 4 === 3 && v === 255)).toBe(true);
    expect(heroGridSize(1, 300).step).toBe(1);
  });

  it.each(ART_AGES.map(a => a.id))('faixa %i: evoluções, gênero, pele e cabelo mudam o desenho', age => {
    expect(allDifferent(([1, 2, 3, 4] as const).map(tier => draw({ age, tier })))).toBe(true);
    expect(allDifferent([draw({ age }), draw({ age, gender: 'FEMALE' }), draw({ age, skinTone: 5 }), draw({ age, hairColor: 5 })])).toBe(true);
  });

  it('cada roupa e objeto da loja aparece, na menor e na maior definição', () => {
    const wear = SHOP_ITEMS.filter(i => 'slot' in i && i.slot);
    expect(wear.length).toBeGreaterThan(8);
    for (const age of [1, 4] as const) {
      for (const spec of age === 1 ? HERO_SPECS : [mage]) for (const item of wear.filter(i => !(i.id === 'wear-hand-spyglass' && spec.look.item === 'spyglass'))) expect(same(draw({ spec, age, tier: 1 }), draw({ spec, age, tier: 1, outfit: { [(item as { slot: string }).slot]: item.id } })), `${spec.id} ${item.id} faixa ${age}`).toBe(false);
    }
  });

  it.each(ART_AGES.map(a => a.id))('faixa %i: nada do corpo encosta na borda em nenhuma pose', age => {
    const poses = new Map((Object.keys(ANIMATIONS) as HeroAnim[]).flatMap(anim =>
      Array.from({ length: ANIMATIONS[anim].frames }, (_, f) => poseFor(anim, f)).map(p => [JSON.stringify(p), p] as const)));
    for (const spec of everyone) for (const [key, pose] of age === 1 ? [...poses, ['parado', NEUTRAL_POSE] as const] : [['parado', NEUTRAL_POSE] as const, ['pulo', poseFor('celebrate', 4)] as const]) {
      const { w, h, data } = draw({ spec, age, tier: 4, gender: 'FEMALE', pose });
      const solid = (x: number, y: number) => data[(y * w + x) * 4 + 3] === 255;
      let edge = 0;
      for (let x = 0; x < w; x++) edge += +solid(x, 0) + +solid(x, h - 1);
      for (let y = 0; y < h; y++) edge += +solid(0, y) + +solid(w - 1, y);
      expect(edge, `${spec.id} ${key}`).toBe(0);
    }
  }, 30000);

  it('as animações mudam o desenho entre quadros', () => {
    for (const anim of ['walk', 'celebrate', 'skill'] as const) {
      const frames = Array.from({ length: ANIMATIONS[anim].frames }, (_, f) => Buffer.from(draw({ tier: 2, pose: poseFor(anim, f), frame: f }).data.buffer).toString('base64'));
      expect(new Set(frames).size, anim).toBeGreaterThan(2);
    }
  });
});
