import { buildHeroSprite, spriteKey, SPRITE_W, SPRITE_H, type SpriteOptions } from './PixelHeroSprite';
import { buildHdHero, hasHdArt, hdPortrait, hdSize, shrink } from './hd';

const screenRatio = () => (typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1);

export interface HeroGrid { w: number; h: number; /** Pontos do desenho em cada ponto da imagem */ step: number }

/** Tamanho da imagem do herói. A de alta definição depende da idade da turma e do espaço na tela (`shown`) */
export function heroGridSize(specId: string, age: SpriteOptions['age'], shown = Infinity): HeroGrid {
  if (!hasHdArt(specId)) return { w: SPRITE_W, h: SPRITE_H, step: 1 };
  const { w, h } = hdSize({ age }), step = Math.max(1, Math.floor(w / (shown * screenRatio())));
  return { w: Math.ceil(w / step), h: Math.ceil(h / step), step };
}

/** Recorte de retrato, em pontos da grade: da cabeça até a cintura. `top` é a posição dele no retrato de 120 */
export function heroPortrait(specId: string, age: SpriteOptions['age'], { w }: HeroGrid) {
  if (!hasHdArt(specId)) return { x: 2, y: 12, size: 60, top: 8 };
  const p = hdPortrait({ age });
  return { x: w * p.x, y: w * p.y, size: w * p.size, top: 4 };
}

/** Pinta um quadro do herói num canvas do tamanho da grade dele (somente navegador). */
export function paintHero(canvas: HTMLCanvasElement, opts: SpriteOptions, step = 1) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const hd = buildHdHero(opts);
  if (hd) { const { data, w, h } = shrink(hd, step); ctx.putImageData(new ImageData(data, w, h), 0, 0); return; }
  ctx.clearRect(0, 0, SPRITE_W, SPRITE_H);
  for (const r of buildHeroSprite(opts)) {
    ctx.fillStyle = r.c;
    ctx.fillRect(r.x, r.y, r.w, 1);
  }
}

const imageCache = new Map<string, string>();

/** Imagem (data URL PNG) de um quadro parado do herói, com cache. Fora do navegador devolve ''. */
export function heroImageUrl(opts: SpriteOptions, grid = heroGridSize(opts.spec.id, opts.age)): string {
  const key = `${spriteKey(opts)}|${grid.step}`;
  const hit = imageCache.get(key);
  if (hit) return hit;
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = grid.w;
  canvas.height = grid.h;
  paintHero(canvas, opts, grid.step);
  const url = canvas.toDataURL('image/png');
  if (imageCache.size > 300) imageCache.clear();
  imageCache.set(key, url);
  return url;
}

/** Pontos nítidos quando a imagem é ampliada; suave quando a grade é maior que o espaço na tela */
export function pixelRendering(grid: number, shown: number): 'pixelated' | 'auto' {
  return shown * screenRatio() >= grid * 1.5 || grid === SPRITE_W ? 'pixelated' : 'auto';
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}
