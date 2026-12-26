import { ellipse, type Box, type Shape } from './shapes';

/**
 * Motor de pixel art em alta definição.
 *
 * Cada forma recebe volume (a distância até a borda vira relevo) e luz, e o resultado é reduzido a poucos
 * tons por cor. A mesma figura pode ser desenhada em grades diferentes: muda a definição, não o herói.
 */

export type Rgb = [number, number, number];
/** Cinco tons de uma cor, do mais escuro ao mais claro */
export type Ramp = Rgb[];

export interface HdImage { w: number; h: number; data: Uint8ClampedArray<ArrayBuffer> }

export interface Definition {
  /** Pontos da grade por unidade lógica */
  scale: number;
  tones: number;
  /** Força do pontilhado (0 = nenhum) */
  dither: number;
  /** Tom das linhas internas */
  line: number;
  /** A luz da pedra bate na roupa */
  rim: boolean;
}

/** Área lógica do desenho; tem a mesma proporção da grade antiga (64×76) e folga para o pulo */
export const HD_W = 286;
export const HD_H = 340;
const OFF_X = 27;
const OFF_Y = 10;

const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]].map(r => r.map(v => (v + 0.5) / 16 - 0.5));
const NEAR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const OUTLINE: Rgb = [11, 8, 22];

export const rgb = (hex: string): Rgb => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
export const mix = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** Tons a partir de uma cor do catálogo: `cloth` para tecido, `metal` para brilho, `glow` para luz */
export function rampOf(hex: string, kind: 'cloth' | 'metal' | 'glow' = 'cloth'): Ramp {
  const c = rgb(hex), white: Rgb = [255, 255, 255], dark: Rgb = c[0] > c[2] ? [38, 8, 8] : [6, 8, 40];
  if (kind === 'metal') return [mix(c, dark, 0.78), mix(c, dark, 0.42), mix(c, dark, 0.14), c, mix(c, white, 0.65)];
  if (kind === 'glow') return [mix(c, dark, 0.72), mix(c, dark, 0.38), c, mix(c, white, 0.5), mix(c, white, 0.94)];
  return [mix(c, dark, 0.8), mix(c, dark, 0.45), c, mix(c, white, 0.27), mix(c, white, 0.64)];
}

export interface FillOptions {
  /** Tom de base (0 escuro, 1 claro) */
  t?: number;
  /** Largura do relevo na borda */
  r?: number;
  /** Contraste entre luz e sombra */
  c?: number;
  noLine?: boolean;
}

export interface Finish {
  /** Pedra ou lâmina que ilumina o herói */
  light?: { x: number; y: number; color: Rgb; glow: number; ramp: Ramp };
  /** Anel de luz da 4ª evolução */
  aura?: Rgb;
  /** Clarão branco (habilidade ou evolução) */
  flash?: boolean;
}

export class PixelForge {
  readonly w: number;
  readonly h: number;
  readonly s: number;
  private readonly def: Definition;
  private readonly oy: number;
  private readonly jump: number;
  private readonly ramp: (Ramp | null)[];
  private readonly raw: (Rgb | null)[];
  private readonly tone: Float32Array;
  private readonly nx: Float32Array;
  private readonly ny: Float32Array;
  private readonly grp: Int16Array;
  private readonly mask: Uint8Array;
  private readonly dist: Float32Array;
  private readonly boxes: Box[] = [[0, 0, 0, 0]];

  /** `jump`: altura do pulo, em unidades lógicas */
  constructor(def: Definition, jump = 0) {
    this.def = def; this.s = def.scale;
    this.w = Math.round(HD_W * def.scale); this.h = Math.round(HD_H * def.scale);
    this.jump = Math.round(jump * def.scale); this.oy = OFF_Y - this.jump / def.scale;
    const n = this.w * this.h;
    this.ramp = Array<Ramp | null>(n).fill(null); this.raw = Array<Rgb | null>(n).fill(null);
    this.tone = new Float32Array(n); this.nx = new Float32Array(n); this.ny = new Float32Array(n);
    this.grp = new Int16Array(n); this.mask = new Uint8Array(n); this.dist = new Float32Array(n);
  }

  /** Medida lógica → coluna e linha da grade */
  col(x: number) { return Math.round((x + OFF_X) * this.s); }
  rowOf(y: number) { return Math.round((y + this.oy) * this.s); }
  /** Pelo menos um ponto da grade, em medida lógica */
  atLeast(v: number, points = 1) { return Math.max(v, points / this.s); }

  private toGrid([x0, y0, x1, y1]: Box): Box {
    const { s, w, h, oy } = this;
    return [Math.max(0, Math.floor((x0 + OFF_X) * s) - 1), Math.max(0, Math.floor((y0 + oy) * s) - 1),
      Math.min(w - 1, Math.ceil((x1 + OFF_X) * s) + 1), Math.min(h - 1, Math.ceil((y1 + oy) * s) + 1)];
  }

  /** Percorre os pontos da forma dentro de uma área da grade */
  private scan(shape: Shape, [x0, y0, x1, y1]: Box, hit: (i: number) => void) {
    for (let y = y0; y <= y1; y++) {
      const inside = shape.row((y + 0.5) / this.s - this.oy);
      if (!inside) continue;
      for (let x = x0; x <= x1; x++) if (inside((x + 0.5) / this.s - OFF_X)) hit(y * this.w + x);
    }
  }

  /** Pinta uma forma com volume e devolve o número dela, para luz e sombra depois */
  fill(shape: Shape, ramp: Ramp, o: FillOptions = {}): number {
    const { w, h, mask, dist } = this, box = this.toGrid(shape.box), [x0, y0, x1, y1] = box;
    const g = this.boxes.push(box) - 1;
    this.scan(shape, box, i => { mask[i] = 1; });

    const R = Math.max(1.5, (o.r ?? 9) * this.s);
    const at = (x: number, y: number) => (x < x0 || y < y0 || x > x1 || y > y1 ? 0 : dist[y * w + x]);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * w + x;
      dist[i] = mask[i] ? Math.min(at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.41, at(x + 1, y - 1) + 1.41) : 0;
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * w + x;
      if (mask[i]) dist[i] = Math.min(dist[i], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.41, at(x - 1, y + 1) + 1.41);
    }
    const height = (x: number, y: number) => { const v = R - Math.min(R, at(x, y)); return Math.sqrt(R * R - v * v); };

    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * w + x;
      if (!mask[i]) {
        // Linha interna: escurece o que já estava pintado em volta da forma
        if (this.ramp[i] && !o.noLine && NEAR.some(([a, b]) => x + a >= 0 && x + a < w && y + b >= 0 && y + b < h && mask[(y + b) * w + x + a]))
          this.tone[i] = Math.min(this.tone[i], this.def.line);
        continue;
      }
      const l = height(x - 1, y), r = height(x + 1, y), u = height(x, y - 1), d = height(x, y + 1);
      const ul = height(x - 1, y - 1), ur = height(x + 1, y - 1), dl = height(x - 1, y + 1), dr = height(x + 1, y + 1);
      const gx = (r + ur + dr - l - ul - dl) / 6, gy = (d + dl + dr - u - ul - ur) / 6, k = 1 / Math.hypot(gx, gy, 1);
      this.nx[i] = -gx * k; this.ny[i] = -gy * k;
      this.ramp[i] = ramp; this.raw[i] = null; this.grp[i] = g;
      this.tone[i] = (o.t ?? 0.5) + (gx * k * 0.62 + gy * k * 0.6 + k * 0.5 - 0.5) * (o.c ?? 0.55);
    }
    for (let y = y0; y <= y1; y++) mask.fill(0, y * w + x0, y * w + x1 + 1);
    return g;
  }

  /** Clareia (positivo) ou escurece (negativo) uma parte da forma `g` */
  tint(shape: Shape, v: number, g: number) {
    const a = this.toGrid(shape.box), b = this.boxes[g];
    this.scan(shape, [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])],
      i => { if (this.ramp[i] && this.grp[i] === g) this.tone[i] += v; });
  }

  /** Um ponto da grade com cor exata (rosto, faíscas) */
  px(x: number, y: number, c: Rgb) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.raw[y * this.w + x] = c;
  }

  /** Carimbo de pontos: cada letra é uma cor do mapa */
  stamp(rows: string[], x: number, y: number, colors: Record<string, Rgb>, flip = false) {
    rows.forEach((r, j) => [...r].forEach((ch, i) => { if (colors[ch]) this.px(x + (flip ? r.length - 1 - i : i), y + j, colors[ch]); }));
  }

  finish({ light, aura, flash }: Finish): HdImage {
    const { w, h, s, def } = this, data = new Uint8ClampedArray(w * h * 4), palettes = new Map<Ramp, Rgb[]>();
    const tones = (r: Ramp) => {
      let p = palettes.get(r);
      if (!p) {
        p = Array.from({ length: def.tones }, (_, q) => { const v = q / (def.tones - 1) * 4, a = Math.min(3, Math.floor(v)); return mix(r[a], r[a + 1], v - a); });
        palettes.set(r, p);
      }
      return p;
    };
    const put = (i: number, c: Rgb, alpha = 255) => { data[i * 4] = c[0]; data[i * 4 + 1] = c[1]; data[i * 4 + 2] = c[2]; data[i * 4 + 3] = alpha; };
    const shadow = ellipse(108, 307, Math.max(30, 60 - this.jump / s / 2), 5);

    for (let y = 0; y < h; y++) {
      const ly = (y + 0.5) / s - this.oy, inShadow = shadow.row((y + 0.5) / s - OFF_Y)!;
      for (let x = 0; x < w; x++) {
        const i = y * w + x, lx = (x + 0.5) / s - OFF_X, b = BAYER[y % 4][x % 4], r = this.ramp[i];
        if (this.raw[i]) { put(i, flash && r ? [255, 255, 255] : this.raw[i]!); continue; }
        if (r) {
          if (flash) { put(i, [255, 255, 255]); continue; }
          let c = tones(r)[Math.max(0, Math.min(def.tones - 1, Math.round(this.tone[i] * (def.tones - 1) + b * def.dither)))];
          if (light && def.rim && r !== light.ramp) {
            const dx = light.x - lx, dy = light.y - ly, D = Math.hypot(dx, dy);
            const f = Math.max(0, (this.nx[i] * dx + this.ny[i] * dy) / D) * Math.max(0, 1 - D / 150) + (def.dither ? b * 0.12 : -0.08);
            if (f > 0.24) c = mix(c, light.color, f > 0.42 ? 0.7 : 0.38);
          }
          put(i, c); continue;
        }
        if (NEAR.some(([a, k]) => x + a >= 0 && x + a < w && y + k >= 0 && y + k < h && this.ramp[(y + k) * w + x + a])) { put(i, OUTLINE); continue; }
        if (inShadow(lx)) { put(i, [0, 0, 0], 72); continue; }
        const D = light ? Math.hypot(lx - light.x, ly - light.y) / light.glow + b * 0.16 : 1;
        if (D < 1) { put(i, light!.color, D < 0.35 ? 130 : D < 0.62 ? 78 : 36); continue; }
        const ring = aura ? Math.hypot(lx - 108, (ly - 172) * 0.86) + b * 7 : 0;
        if (ring > 88 && ring < 112) put(i, aura!, ring > 101 ? 100 : 52);
      }
    }
    return { w, h, data };
  }
}
