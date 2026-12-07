import { buildHeroSprite, spriteKey, SPRITE_W, SPRITE_H, type SpriteOptions } from './PixelHeroSprite';

/** Pinta um quadro do herói num canvas 64×76 (somente navegador). */
export function paintHero(canvas: HTMLCanvasElement, opts: SpriteOptions) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, SPRITE_W, SPRITE_H);
  for (const r of buildHeroSprite(opts)) {
    ctx.fillStyle = r.c;
    ctx.fillRect(r.x, r.y, r.w, 1);
  }
}

const imageCache = new Map<string, string>();

/** Imagem (data URL PNG) de um quadro parado do herói, com cache. Fora do navegador devolve ''. */
export function heroImageUrl(opts: SpriteOptions): string {
  const key = spriteKey(opts);
  const hit = imageCache.get(key);
  if (hit) return hit;
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = SPRITE_W;
  canvas.height = SPRITE_H;
  paintHero(canvas, opts);
  const url = canvas.toDataURL('image/png');
  if (imageCache.size > 300) imageCache.clear();
  imageCache.set(key, url);
  return url;
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}
