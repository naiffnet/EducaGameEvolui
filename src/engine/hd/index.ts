import { DEFAULT_ART_AGE } from '../ArtAge';
import { NEUTRAL_POSE, spriteKey, type SpriteOptions } from '../PixelHeroSprite';
import { dressSpec } from '../Wardrobe';
import { AGE_ART, drawElementalMage, type HdHeroOptions } from './elementalMage';
import { HD_H, HD_W, type HdImage } from './PixelForge';

/** Heróis que já têm desenho em alta definição. Os outros continuam na grade de 64×76 */
const HD_HEROES: Record<string, (o: HdHeroOptions) => HdImage> = {
  MAGO_ELEMENTAL: drawElementalMage,
};

export const hasHdArt = (specId: string) => specId in HD_HEROES;

/** Tamanho da grade em cada faixa de idade */
export function hdSize({ age = DEFAULT_ART_AGE }: Pick<SpriteOptions, 'age'>) {
  return { w: Math.round(HD_W * AGE_ART[age].scale), h: Math.round(HD_H * AGE_ART[age].scale) };
}

/** Quadrado do chapéu aos ombros, com o rosto no meio, em partes da largura da imagem (para o retrato redondo) */
export function hdPortrait({ age = DEFAULT_ART_AGE }: Pick<SpriteOptions, 'age'>) {
  const { tall, heads } = AGE_ART[age], head = tall / heads, size = head * 3.3, face = 316 - tall + head / 2;
  return { x: (135 - size / 2) / HD_W, y: (face - size * 0.52) / HD_W, size: size / HD_W };
}

const cache = new Map<string, HdImage>();
let cached = 0;
/** Pontos guardados: cabem as animações de um herói na definição maior */
const CACHE_LIMIT = 12_000_000;

/** Quadro do herói em alta definição, ou null quando ele ainda não tem esse desenho */
export function buildHdHero(opts: SpriteOptions): HdImage | null {
  const draw = HD_HEROES[opts.spec.id];
  if (!draw) return null;
  // As faíscas só têm 4 fases: quadros iguais usam a mesma imagem
  const frame = opts.frame === undefined ? undefined : opts.tier < 3 ? 0 : opts.frame % 4;
  const key = spriteKey({ ...opts, frame });
  const hit = cache.get(key);
  if (hit) return hit;
  const female = opts.gender === 'FEMALE';
  const image = draw({
    spec: dressSpec(opts.spec, opts.outfit), tier: opts.tier, female, pose: opts.pose ?? NEUTRAL_POSE, frame, age: opts.age ?? DEFAULT_ART_AGE,
    skinTone: opts.skinTone ?? 1, hairColor: opts.hairColor ?? (female ? 2 : 1),
  });
  cached += image.w * image.h;
  if (cached > CACHE_LIMIT) { cache.clear(); cached = image.w * image.h; }
  cache.set(key, image);
  return image;
}

/** Reduz a imagem pela média de blocos de `step` × `step` pontos: a miniatura fica limpa, sem granulado */
export function shrink({ w, h, data }: HdImage, step: number): HdImage {
  if (step <= 1) return { w, h, data };
  const W = Math.ceil(w / step), H = Math.ceil(h / step), out = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let j = y * step; j < Math.min(h, (y + 1) * step); j++) for (let i = x * step; i < Math.min(w, (x + 1) * step); i++) {
      const k = (j * w + i) * 4, alpha = data[k + 3];
      r += data[k] * alpha; g += data[k + 1] * alpha; b += data[k + 2] * alpha; a += alpha;
    }
    if (a) out.set([r / a, g / a, b / a, a / (step * step)], (y * W + x) * 4);
  }
  return { w: W, h: H, data: out };
}
