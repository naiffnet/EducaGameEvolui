import { spriteKey, type SpriteOptions } from './HeroAnimation';
import { buildHdHero, hdPortrait, hdSize, shrink } from './hd';

const screenRatio = () => (typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1);

export interface HeroGrid { w: number; h: number; /** Pontos do desenho em cada ponto da imagem */ step: number }

/** Tamanho da imagem do herói: depende da idade da turma e do espaço na tela (`shown`) */
export function heroGridSize(age: SpriteOptions['age'], shown = Infinity): HeroGrid {
  const { w, h } = hdSize({ age }), step = Math.max(1, Math.floor(w / (shown * screenRatio())));
  return { w: Math.ceil(w / step), h: Math.ceil(h / step), step };
}

/** Recorte de retrato, em pontos da imagem: do chapéu aos ombros */
export function heroPortrait(age: SpriteOptions['age'], { w }: HeroGrid) {
  const p = hdPortrait({ age });
  return { x: w * p.x, y: w * p.y, size: w * p.size };
}

/** Pinta um quadro do herói num canvas do tamanho de `heroGridSize` (somente navegador). */
export function paintHero(canvas: HTMLCanvasElement, opts: SpriteOptions, step = 1) {
  const { data, w, h } = shrink(buildHdHero(opts), step);
  canvas.getContext('2d')?.putImageData(new ImageData(data, w, h), 0, 0);
}

const waiting: (() => void)[] = [];
let working = false;

function paintNext() {
  const job = waiting.shift();
  working = !!job;
  if (job) { job(); window.setTimeout(paintNext); }
}

/** Pinta um herói de cada vez, para uma tela com muitos deles não travar. Devolve como desistir. */
export function queuePaint(job: () => void): () => void {
  waiting.push(job);
  if (!working) { working = true; window.setTimeout(paintNext); }
  return () => { const i = waiting.indexOf(job); if (i >= 0) waiting.splice(i, 1); };
}

const imageCache = new Map<string, string>();

/** Imagem (data URL PNG) de um quadro parado do herói, com cache. Fora do navegador devolve ''. */
export function heroImageUrl(opts: SpriteOptions, grid = heroGridSize(opts.age)): string {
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
export const pixelRendering = (grid: number, shown: number): 'pixelated' | 'auto' => (shown * screenRatio() >= grid * 1.5 ? 'pixelated' : 'auto');

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}
