import type { HeroAppearance, RpgGender } from '../types';
import type { ArtAge } from './ArtAge';
import type { SpriteSpec, Headgear, HeldItem, Companion, Particle, BodyStyle } from './HeroCatalog';
import { SKIN_TONES, HAIR_COLORS } from './HeroCatalog';
import { dressSpec } from './Wardrobe';

/**
 * Gerador procedural de heróis em pixel art HD (64×64), animado por quadros.
 *
 * O herói é montado em camadas (costas → pernas → tronco → braços e objetos → cabeça → chapéu → companheiro)
 * a partir de uma POSE (posição das mãos, pernas, pulo, piscada, sorriso). Cada animação é uma sequência de
 * poses a 8 quadros por segundo (`poseFor`). Depois do desenho vêm sombreamento e contorno automáticos.
 *
 * Cada evolução (tier 1–4) acrescenta detalhes: acabamento, capa, brilho no objeto, companheiro,
 * asas/auréola, aura e partículas. Nenhum herói nasce com arma (ambiente escolar);
 * a Espada de Luz é um enfeite de cristal da loja.
 */

/** Largura e altura da grade. A altura tem folga em cima (TOP) para chapéus altos e pulos. */
export const SPRITE_W = 64;
export const SPRITE_H = 76;
const TOP = 12;
export const ANIM_FPS = 8;

const OUTLINE = '#1a1423';
const EYE = '#1a1423';
const WHITE = '#ffffff';
const WOOD = '#8b5a2b';
const PARCHMENT = '#f1e3b8';
const GOLD = '#fcc419';
const BLUSH = '#f4a3b4';

export type HeroAnim = 'idle' | 'walk' | 'skill' | 'celebrate' | 'evolve';
type HandPose = 'down' | 'up' | 'fwd' | 'back' | 'hold' | 'raise';

export interface HeroPose {
  /** Balanço vertical (respiração / passo), em pixels */
  bob: number;
  /** Altura do pulo, em pixels */
  jump: number;
  /** Fase da passada: -1, 0 ou 1 */
  leg: number;
  armL: HandPose;
  armR: HandPose;
  blink: boolean;
  happy: boolean;
  /** Quadro de brilho branco (ganho de habilidade / evolução) */
  flash: boolean;
}

export const NEUTRAL_POSE: HeroPose = { bob: 0, jump: 0, leg: 0, armL: 'down', armR: 'hold', blink: false, happy: false, flash: false };

/** Quantidade de quadros de cada animação e se ela repete. */
export const ANIMATIONS: Record<HeroAnim, { frames: number; loop: boolean }> = {
  idle: { frames: 24, loop: true },
  walk: { frames: 4, loop: true },
  celebrate: { frames: 16, loop: true },
  skill: { frames: 16, loop: false },
  evolve: { frames: 12, loop: false },
};

/** Pose de cada quadro de uma animação. */
export function poseFor(anim: HeroAnim, frame: number): HeroPose {
  const base = NEUTRAL_POSE;
  switch (anim) {
    case 'idle':
      return { ...base, bob: frame % 8 < 4 ? 0 : 1, blink: frame % 24 === 0 || frame % 24 === 1 };
    case 'walk': {
      const ph = [1, 0, -1, 0][frame % 4];
      return { ...base, leg: ph, bob: ph === 0 ? -1 : 0, armL: ph > 0 ? 'back' : ph < 0 ? 'fwd' : 'down' };
    }
    case 'celebrate': {
      const J = [0, 0, 3, 5, 6, 5, 3, 0, 0, 0, 3, 5, 6, 5, 3, 0];
      const j = J[frame % 16];
      return { ...base, jump: j, armL: j > 0 ? 'up' : 'down', armR: j > 0 ? 'raise' : 'hold', happy: true };
    }
    case 'skill': {
      const i = Math.min(frame, 15);
      return { ...base, armR: i > 3 && i < 13 ? 'raise' : 'hold', happy: i > 8, flash: i >= 9 && i <= 11 && i % 2 === 1 };
    }
    case 'evolve': {
      const i = Math.min(frame, 11);
      return { ...base, flash: i % 2 === 1 && i < 10, happy: i >= 10 };
    }
  }
}

interface SpriteRect { x: number; y: number; w: number; c: string }

export interface SpriteOptions {
  spec: SpriteSpec;
  tier: 1 | 2 | 3 | 4;
  gender?: RpgGender;
  skinTone?: number;
  hairColor?: number;
  outfit?: HeroAppearance['outfit'];
  pose?: HeroPose;
  /** Quadro da animação (partículas piscando, companheiro). Sem ele, tudo aparece aceso. */
  frame?: number;
  /** Faixa de idade da turma. Só muda os heróis em alta definição (engine/hd) */
  age?: ArtAge;
}

type Grid = (string | null)[][];

// ─── Cor ─────────────────────────────────────────────────────────────────────

function clamp(n: number) { return Math.max(0, Math.min(255, Math.round(n))); }

function shade(hex: string, amount: number): string {
  const h = hex.replace('#', '');
  const alpha = h.length === 8 ? h.slice(6) : '';
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const f = (c: number) => amount < 0 ? c * (1 + amount) : c + (255 - c) * amount;
  return '#' + [f(r), f(g), f(b)].map(c => clamp(c).toString(16).padStart(2, '0')).join('') + alpha;
}

function withAlpha(hex: string, alpha: number): string {
  return hex.slice(0, 7) + clamp(alpha * 255).toString(16).padStart(2, '0');
}

// ─── Canvas de pixels ────────────────────────────────────────────────────────

const G = SPRITE_W;
const H = SPRITE_H;

class Canvas {
  g: Grid = Array.from({ length: H }, () => Array<string | null>(G).fill(null));

  px(x: number, y: number, c: string) {
    const X = Math.round(x), Y = Math.round(y) + TOP;
    if (X >= 0 && Y >= 0 && X < G && Y < H) this.g[Y][X] = c;
  }
  rect(x0: number, y0: number, x1: number, y1: number, c: string) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) for (let x = Math.round(x0); x <= Math.round(x1); x++) this.px(x, y, c);
  }
  ell(cx: number, cy: number, rx: number, ry: number, c: string) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1) this.px(x, y, c);
      }
    }
  }
  poly(pts: [number, number][], c: string) {
    const ys = pts.map(p => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      for (let x = 0; x < G; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [xi, yi] = pts[i], [xj, yj] = pts[j];
          if ((yi > y + 0.5) !== (yj > y + 0.5) && x + 0.5 < (xj - xi) * (y + 0.5 - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) this.px(x, y, c);
      }
    }
  }
  line(x0: number, y0: number, x1: number, y1: number, c: string, w = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) this.px(x, y, c); else this.ell(x, y, w / 2, w / 2, c);
    }
  }
  get(x: number, y: number) { const Y = y + TOP; return x >= 0 && Y >= 0 && x < G && Y < H ? this.g[Y][x] : null; }
}

// ─── Contexto de desenho ─────────────────────────────────────────────────────

interface Ctx {
  c: Canvas;
  spec: SpriteSpec;
  tier: 1 | 2 | 3 | 4;
  female: boolean;
  skin: string;
  hair: string;
  pose: HeroPose;
  frame: number | undefined;
  /** Deslocamento vertical do corpo (pulo e balanço) */
  dy: number;
  handL: [number, number];
  handR: [number, number];
}

const HANDS: Record<HandPose, [[number, number], [number, number]]> = {
  down: [[19, 46], [45, 46]],
  up: [[14, 18], [50, 18]],
  fwd: [[17, 44], [47, 42]],
  back: [[22, 46], [42, 46]],
  hold: [[19, 46], [46, 42]],
  raise: [[19, 46], [49, 24]],
};

function pantsColor(body: BodyStyle, p: SpriteSpec['palette']) {
  switch (body) {
    case 'armor': return shade(p.metal, -0.25);
    case 'leather': return '#3b3b4f';
    case 'doublet': return p.secondary;
    case 'apron': return shade(p.secondary, -0.3);
    default: return shade(p.secondary, -0.2);
  }
}

function bootColor(body: BodyStyle, p: SpriteSpec['palette']) {
  if (body === 'armor') return shade(p.metal, -0.4);
  if (body === 'tunic') return '#f1f3f5';
  return '#4a2e1c';
}

function sleeveColor(body: BodyStyle, p: SpriteSpec['palette']) {
  switch (body) {
    case 'armor': return p.metal;
    case 'doublet':
    case 'apron': return p.secondary;
    default: return p.primary;
  }
}

/** Chapéus altos escondem a auréola. */
const TALL_HEADGEAR: Headgear[] = ['pointedHat', 'crestedHelm', 'crown', 'featheredHat', 'jesterHat'];

// ─── Camadas ─────────────────────────────────────────────────────────────────

function drawBack(ctx: Ctx) {
  const { c, spec, tier, dy } = ctx;
  const { palette: p, look } = spec;
  if (look.wingsAtTier4 && tier === 4) {
    const wing = '#f8f9fa';
    c.poly([[22, 30 + dy], [6, 18 + dy], [4, 30 + dy], [9, 42 + dy], [22, 44 + dy]], wing);
    c.poly([[42, 30 + dy], [58, 18 + dy], [60, 30 + dy], [55, 42 + dy], [42, 44 + dy]], wing);
    for (let i = 0; i < 4; i++) {
      c.line(8 + i * 3, 22 + i * 5 + dy, 21, 32 + i * 3 + dy, '#d0d7e2');
      c.line(56 - i * 3, 22 + i * 5 + dy, 43, 32 + i * 3 + dy, '#d0d7e2');
    }
  }
  if (look.capeFromTier > 0 && tier >= look.capeFromTier) {
    const cape = look.capeColor ?? shade(look.body === 'armor' ? p.primary : p.secondary, -0.2);
    c.poly([[22, 31 + dy], [42, 31 + dy], [47, 57], [17, 57]], cape);
    if (tier === 4) c.rect(18, 56, 46, 57, p.accent);
  }
  if (look.backpack && tier >= 3) {
    c.rect(38, 30 + dy, 46, 44 + dy, shade(p.secondary, -0.1));
    c.rect(38, 30 + dy, 46, 31 + dy, p.metal);
    c.px(45, 28 + dy, p.metal); c.px(45, 27 + dy, p.fx);
  }
}

function drawLegs(ctx: Ctx) {
  const { c, spec, pose, dy } = ctx;
  const { palette: p, look } = spec;
  const pants = pantsColor(look.body, p);
  const boots = bootColor(look.body, p);
  const hipY = 44 + dy;
  const lp = pose.leg, ly = pose.jump > 0 ? -2 : 0;
  const lx = 27 + lp * 2, rx = 36 - lp * 2;
  const lFoot = 55 + dy + (lp > 0 ? -1 : 0), rFoot = 55 + dy + (lp < 0 ? -1 : 0);
  c.line(28, hipY, lx, lFoot, pants, 4);
  c.line(35, hipY, rx, rFoot, pants, 4);
  c.rect(lx - 3, lFoot + ly, lx + 2, lFoot + 2 + ly, boots);
  c.rect(rx - 2, rFoot + ly, rx + 3, rFoot + 2 + ly, boots);
  if (look.body === 'tunic') { // tênis com faixa
    c.rect(lx - 3, lFoot + 1 + ly, lx + 2, lFoot + 1 + ly, p.primary);
    c.rect(rx - 2, rFoot + 1 + ly, rx + 3, rFoot + 1 + ly, p.primary);
  }
}

function drawTorso(ctx: Ctx) {
  const { c, spec, tier, skin, dy } = ctx;
  const { palette: p, look } = spec;
  const Y = (y: number) => y + dy;
  switch (look.body) {
    case 'robe': {
      c.poly([[23, Y(31)], [41, Y(31)], [44, Y(54)], [20, Y(54)]], p.primary);
      c.rect(20, Y(53), 44, Y(54), tier >= 2 ? p.accent : shade(p.primary, -0.25));
      if (tier >= 2) c.rect(31, Y(32), 32, Y(53), p.accent);
      c.rect(23, Y(41), 40, Y(42), shade(p.secondary, 0.15));
      if (tier >= 3) { c.px(26, Y(46), p.accent); c.px(38, Y(49), p.accent); c.px(27, Y(50), WHITE); c.px(36, Y(45), WHITE); }
      break;
    }
    case 'armor': {
      c.poly([[23, Y(31)], [41, Y(31)], [41, Y(47)], [23, Y(47)]], p.metal);
      c.rect(28, Y(33), 36, Y(53), p.primary);
      c.rect(23, Y(45), 41, Y(46), shade(p.secondary, -0.4));
      if (tier >= 2) {
        c.ell(32, Y(39), 3, 3, p.accent);
        ([[32, 34], [32, 44], [27, 39], [37, 39]] as const).forEach(([x, y]) => c.px(x, Y(y), p.accent));
      }
      if (tier >= 3) c.rect(28, Y(52), 36, Y(53), p.accent);
      break;
    }
    case 'leather': {
      c.poly([[23, Y(31)], [41, Y(31)], [43, Y(52)], [21, Y(52)]], p.primary);
      c.poly([[28, Y(31)], [36, Y(31)], [32, Y(39)]], '#f1f3f5');
      c.poly([[31, Y(32)], [33, Y(32)], [32, Y(38)]], tier >= 2 ? p.accent : '#c92a2a');
      c.rect(21, Y(43), 43, Y(44), p.secondary);
      c.rect(30, Y(42), 33, Y(45), p.metal);
      [34, 38, 47].forEach(y => { c.px(27, Y(y), p.secondary); c.px(37, Y(y), p.secondary); });
      if (tier >= 2) { c.rect(25, Y(30), 39, Y(31), p.accent); c.rect(37, Y(31), 38, Y(36), p.accent); }
      if (tier >= 3) c.poly([[21, Y(31)], [43, Y(31)], [46, Y(40)], [18, Y(40)]], shade(p.primary, -0.15));
      break;
    }
    case 'tunic': {
      c.rect(23, Y(31), 41, Y(46), p.primary);
      c.poly([[29, Y(31)], [35, Y(31)], [32, Y(35)]], skin);
      c.rect(23, Y(43), 41, Y(44), p.secondary);
      if (tier >= 2) { c.rect(23, Y(37), 41, Y(38), p.accent); c.rect(31, Y(42), 33, Y(45), p.metal); }
      if (tier >= 3) { c.line(37, Y(31), 37, Y(35), p.accent); c.ell(37, Y(37), 2, 2, GOLD); }
      break;
    }
    case 'doublet': {
      c.rect(23, Y(31), 41, Y(46), p.primary);
      for (let x = 25; x <= 39; x += 4) c.rect(x, Y(33), x, Y(45), shade(p.secondary, 0.1));
      c.rect(22, Y(46), 42, Y(48), p.secondary);
      c.rect(26, Y(30), 38, Y(31), p.accent);
      if (tier >= 2) c.rect(22, Y(48), 42, Y(48), p.accent);
      if (tier >= 3) [34, 38, 42].forEach(y => c.px(32, Y(y), p.metal));
      break;
    }
    case 'apron': {
      c.rect(23, Y(31), 41, Y(47), p.secondary);
      c.rect(25, Y(35), 39, Y(53), p.primary);
      c.line(26, Y(31), 26, Y(35), p.primary, 2);
      c.line(38, Y(31), 38, Y(35), p.primary, 2);
      c.rect(23, Y(40), 41, Y(40), shade(p.primary, -0.3));
      c.rect(29, Y(44), 35, Y(48), shade(p.primary, -0.2));
      if (tier >= 2) { c.rect(30, Y(41), 30, Y(43), p.metal); c.rect(34, Y(41), 34, Y(43), p.accent); }
      if (tier >= 3) c.rect(25, Y(35), 39, Y(35), p.accent);
      break;
    }
  }
}

function drawArm(ctx: Ctx, side: 'L' | 'R') {
  const { c, spec, skin, dy } = ctx;
  const { palette: p, look } = spec;
  const shoulder: [number, number] = side === 'L' ? [22, 34 + dy] : [42, 34 + dy];
  const hand = side === 'L' ? ctx.handL : ctx.handR;
  const sleeve = sleeveColor(look.body, p);
  if (look.body === 'tunic' || look.body === 'apron') {
    const mx = (shoulder[0] + hand[0]) / 2, my = (shoulder[1] + hand[1]) / 2;
    c.line(shoulder[0], shoulder[1], mx, my, sleeve, 4);
    c.line(mx, my, hand[0], hand[1] - 2, skin, 3);
  } else {
    c.line(shoulder[0], shoulder[1], hand[0], hand[1] - 2, sleeve, 4);
  }
}

function drawShoulders(ctx: Ctx) {
  const { c, spec, tier, dy } = ctx;
  const { palette: p, look } = spec;
  if (look.body === 'armor' && tier >= 2) {
    c.ell(21, 33 + dy, 3.5, 2.5, shade(p.metal, 0.1));
    c.ell(43, 33 + dy, 3.5, 2.5, shade(p.metal, 0.1));
    if (tier >= 3) { c.px(21, 32 + dy, p.accent); c.px(43, 32 + dy, p.accent); }
  }
  if (look.body === 'doublet') {
    c.ell(21, 34 + dy, 3.5, 3, p.secondary);
    c.ell(43, 34 + dy, 3.5, 3, p.secondary);
    if (tier >= 3) { c.px(21, 34 + dy, p.accent); c.px(43, 34 + dy, p.accent); }
  }
}

function drawHand(ctx: Ctx, [x, y]: [number, number]) {
  ctx.c.ell(x, y, 2.4, 2.4, ctx.skin);
}

function drawShield(ctx: Ctx) {
  const { c, spec, tier } = ctx;
  const p = spec.palette;
  const [sx, sy] = ctx.handL;
  c.poly([[sx - 7, sy - 10], [sx + 3, sy - 10], [sx + 3, sy + 1], [sx - 2, sy + 6], [sx - 7, sy + 1]], p.primary);
  c.line(sx - 7, sy - 10, sx + 3, sy - 10, p.metal);
  c.line(sx - 7, sy - 10, sx - 7, sy + 1, p.metal);
  if (tier >= 2) { c.line(sx - 2, sy - 8, sx - 2, sy + 3, p.accent); c.line(sx - 5, sy - 5, sx + 1, sy - 5, p.accent); }
  if (tier >= 3) c.px(sx - 2, sy - 5, p.fx);
}

/** Objetos levados na mão esquerda (livro, pergaminho). */
function drawLeftItem(kind: HeldItem, ctx: Ctx) {
  const { c, spec, tier } = ctx;
  const p = spec.palette;
  const [lx, ly] = ctx.handL;
  if (kind === 'tome') {
    c.rect(lx - 5, ly - 7, lx + 2, ly + 2, p.secondary);
    c.rect(lx + 2, ly - 7, lx + 3, ly + 2, PARCHMENT);
    c.rect(lx - 5, ly - 7, lx - 5, ly + 2, shade(p.secondary, -0.3));
    if (tier >= 2) c.ell(lx - 1, ly - 3, 1.5, 1.5, p.accent);
    if (tier >= 3) { c.px(lx - 1, ly - 10, p.fx); c.px(lx + 1, ly - 12, p.fx); c.px(lx - 3, ly - 12, withAlpha(p.fx, 0.7)); }
  } else if (kind === 'scroll') {
    c.rect(lx - 4, ly - 6, lx + 3, ly + 1, PARCHMENT);
    c.rect(lx - 5, ly - 7, lx - 4, ly + 2, WOOD);
    c.rect(lx + 3, ly - 7, lx + 4, ly + 2, WOOD);
    if (tier >= 2) { c.rect(lx - 2, ly - 4, lx + 1, ly - 4, '#6b5b45'); c.rect(lx - 2, ly - 2, lx + 1, ly - 2, '#6b5b45'); }
    if (tier >= 3) c.ell(lx, ly + 1, 1.5, 1.5, p.accent);
  }
}

/** Objetos presos ao corpo, na frente do peito (alaúde, binóculo). */
function drawFrontItem(kind: HeldItem, ctx: Ctx) {
  const { c, spec, tier, dy } = ctx;
  const p = spec.palette;
  if (kind === 'lute') {
    const [hx, hy] = ctx.handR;
    c.line(31, 43 + dy, Math.min(hx, 46), Math.min(hy, 42) - 8, shade(WOOD, -0.25), 2);
    c.ell(27, 46 + dy, 6, 5, WOOD);
    c.ell(27, 46 + dy, 1.6, 1.6, '#3b2416');
    c.px(Math.min(hx, 46) + 1, Math.min(hy, 42) - 9, p.accent);
    if (tier >= 2) c.rect(22, 50 + dy, 32, 50 + dy, p.accent);
    if (tier >= 3) c.px(Math.min(hx, 46) + 2, Math.min(hy, 42) - 11, p.fx);
  } else if (kind === 'binoculars') {
    const lens = tier >= 2 ? p.fx : '#d0ebff';
    c.line(25, 32 + dy, 28, 37 + dy, '#495057');
    c.line(39, 32 + dy, 36, 37 + dy, '#495057');
    c.rect(26, 37 + dy, 30, 42 + dy, '#343a40');
    c.rect(34, 37 + dy, 38, 42 + dy, '#343a40');
    c.rect(30, 38 + dy, 34, 39 + dy, '#495057');
    c.rect(27, 41 + dy, 29, 42 + dy, lens);
    c.rect(35, 41 + dy, 37, 42 + dy, lens);
    if (tier >= 3) { c.rect(26, 37 + dy, 30, 37 + dy, p.accent); c.rect(34, 37 + dy, 38, 37 + dy, p.accent); }
  }
}

/** Objeto na mão direita: ferramentas, instrumentos e símbolos. */
function drawRightItem(kind: HeldItem, ctx: Ctx) {
  const { c, spec, tier } = ctx;
  const p = spec.palette;
  const [hx, hy] = ctx.handR;
  switch (kind) {
    case 'staffGem': {
      c.line(hx, hy - 20, hx, hy + 12, WOOD, 2);
      const r = tier === 1 ? 1.6 : 2.6;
      c.ell(hx, hy - 22, r, r + 0.6, p.fx);
      c.px(hx - 1, hy - 23, WHITE);
      if (tier >= 3) { c.line(hx - 3, hy - 24, hx - 3, hy - 20, p.metal); c.line(hx + 3, hy - 24, hx + 3, hy - 20, p.metal); }
      break;
    }
    case 'staffBranch': {
      c.line(hx, hy - 20, hx, hy + 12, WOOD, 2);
      c.line(hx, hy - 18, hx - 3, hy - 22, WOOD);
      c.ell(hx - 3, hy - 23, 2, 1.4, p.fx);
      c.ell(hx + 2, hy - 22, 2, 1.4, p.fx);
      if (tier >= 2) { c.ell(hx - 1, hy - 25, 1.6, 1.6, shade(p.fx, -0.2)); c.ell(hx + 3, hy - 17, 1.6, 1.2, p.fx); }
      if (tier >= 3) c.ell(hx, hy - 27, 1.4, 1.4, p.accent);
      break;
    }
    case 'flask': {
      c.rect(hx - 1, hy - 13, hx + 1, hy - 9, '#dee2e6');
      c.ell(hx, hy - 5, 4, 4, p.fx);
      c.rect(hx - 3, hy - 6, hx + 3, hy - 6, shade(p.fx, 0.4));
      c.px(hx - 2, hy - 7, WHITE);
      if (tier >= 2) { const [lx, ly] = ctx.handL; c.ell(lx, ly - 4, 2.6, 2.6, p.accent); c.rect(lx - 0.5, ly - 9, lx + 0.5, ly - 7, '#dee2e6'); }
      if (tier >= 3) { c.px(hx + 1, hy - 16, shade(p.fx, 0.5)); c.px(hx - 1, hy - 19, shade(p.fx, 0.5)); }
      break;
    }
    case 'hammer': {
      c.line(hx, hy - 10, hx, hy + 6, WOOD, 2);
      c.rect(hx - 5, hy - 15, hx + 5, hy - 10, p.metal);
      if (tier >= 2) c.rect(hx - 5, hy - 11, hx + 5, hy - 10, shade(p.metal, -0.25));
      if (tier >= 3) { c.px(hx - 4, hy - 14, p.fx); c.px(hx + 4, hy - 14, p.fx); }
      break;
    }
    case 'wrench': {
      c.line(hx, hy - 12, hx, hy + 5, p.metal, 2);
      c.rect(hx - 4, hy - 17, hx - 2, hy - 12, p.metal);
      c.rect(hx + 2, hy - 17, hx + 4, hy - 12, p.metal);
      c.rect(hx - 2, hy - 13, hx + 2, hy - 12, p.metal);
      if (tier >= 2) c.rect(hx - 1, hy + 1, hx + 1, hy + 5, p.accent);
      if (tier >= 3) c.px(hx, hy - 15, p.fx);
      break;
    }
    case 'scepter': {
      c.line(hx, hy - 14, hx, hy + 8, p.metal, 2);
      c.ell(hx, hy - 17, 3, 3, p.accent);
      c.px(hx, hy - 17, p.fx);
      if (tier >= 3) { c.px(hx - 2, hy - 21, p.accent); c.px(hx, hy - 22, p.fx); c.px(hx + 2, hy - 21, p.accent); }
      break;
    }
    case 'wand': {
      c.line(hx, hy - 10, hx, hy + 2, '#f8f9fa', 2);
      const s = tier >= 2 ? 3 : 2;
      c.line(hx - s, hy - 12, hx + s, hy - 12, p.fx);
      c.line(hx, hy - 12 - s, hx, hy - 12 + s, p.fx);
      c.px(hx, hy - 12, WHITE);
      break;
    }
    case 'magnifier': {
      c.line(hx, hy, hx + 3, hy - 5, WOOD, 2);
      c.ell(hx + 6, hy - 10, 4.5, 4.5, tier >= 2 ? p.accent : p.metal);
      c.ell(hx + 6, hy - 10, 3, 3, '#d0ebff');
      c.px(hx + 5, hy - 12, WHITE);
      if (tier >= 3) { c.px(hx + 12, hy - 15, p.fx); c.px(hx + 13, hy - 17, p.fx); }
      break;
    }
    case 'spyglass': {
      // Luneta de latão: curta, grossa, em gomos, com lente grande (não pode lembrar espada)
      c.rect(hx - 2, hy - 4, hx + 2, hy, '#8a6d1d');
      c.rect(hx - 3, hy - 9, hx + 3, hy - 5, '#b8860b');
      c.rect(hx - 4, hy - 14, hx + 4, hy - 10, '#d4a017');
      c.rect(hx - 4, hy - 10, hx + 4, hy - 10, '#8a6d1d');
      c.rect(hx - 3, hy - 5, hx + 3, hy - 5, '#8a6d1d');
      c.ell(hx, hy - 14, 3.6, 1.6, tier >= 3 ? p.fx : '#d0ebff');
      if (tier >= 2) c.rect(hx - 3, hy - 7, hx + 3, hy - 7, p.accent);
      break;
    }
    case 'trophy': {
      c.poly([[hx - 5, hy - 15], [hx + 5, hy - 15], [hx + 3, hy - 8], [hx - 3, hy - 8]], GOLD);
      c.px(hx - 6, hy - 13, GOLD); c.px(hx + 6, hy - 13, GOLD); c.px(hx - 6, hy - 12, GOLD); c.px(hx + 6, hy - 12, GOLD);
      c.rect(hx - 1, hy - 7, hx + 1, hy - 5, shade(GOLD, -0.2));
      c.rect(hx - 3, hy - 4, hx + 3, hy - 3, shade(GOLD, -0.35));
      c.px(hx - 3, hy - 14, shade(GOLD, 0.5));
      if (tier >= 2) c.rect(hx - 4, hy - 12, hx + 4, hy - 12, p.accent);
      if (tier >= 3) { c.px(hx, hy - 19, p.fx); c.px(hx - 1, hy - 18, p.fx); c.px(hx + 1, hy - 18, p.fx); }
      break;
    }
    case 'ball': {
      c.ell(hx + 1, hy - 5, 4.5, 4.5, '#f8f9fa');
      c.ell(hx + 1, hy - 5, 1.5, 1.5, p.primary);
      c.px(hx - 2, hy - 8, p.primary); c.px(hx + 4, hy - 8, p.primary); c.px(hx - 2, hy - 2, p.primary); c.px(hx + 4, hy - 2, p.primary);
      if (tier >= 2) c.px(hx + 1, hy - 9, p.accent);
      if (tier >= 3) { c.line(hx + 7, hy - 8, hx + 9, hy - 8, p.fx); c.line(hx + 7, hy - 4, hx + 10, hy - 4, p.fx); }
      break;
    }
    case 'banner': {
      c.line(hx, hy - 24, hx, hy + 12, WOOD, 2);
      c.rect(hx + 1, hy - 24, hx + 10, hy - 15, p.primary);
      c.ell(hx + 5.5, hy - 19.5, 1.8, 1.8, p.accent);
      if (tier >= 2) { c.rect(hx + 1, hy - 24, hx + 10, hy - 24, p.accent); c.poly([[hx + 1, hy - 15], [hx + 10, hy - 15], [hx + 10, hy - 12], [hx + 6, hy - 14], [hx + 1, hy - 12]], p.primary); }
      if (tier >= 3) c.ell(hx, hy - 26, 1.5, 1.5, GOLD);
      break;
    }
    case 'lightSword': {
      // Lâmina de luz, larga e de ponta redonda: brinquedo de teatro, não arma
      c.rect(hx - 1, hy - 22, hx + 1, hy - 5, p.fx);
      c.rect(hx, hy - 23, hx, hy - 6, WHITE);
      c.rect(hx - 4, hy - 4, hx + 4, hy - 3, p.metal);
      c.rect(hx - 1, hy - 2, hx + 1, hy + 3, WOOD);
      c.ell(hx, hy + 4, 1.4, 1.4, p.metal);
      break;
    }
    case 'lantern': {
      c.line(hx, hy, hx, hy + 3, p.metal);
      c.rect(hx - 3, hy + 3, hx + 3, hy + 10, p.metal);
      c.rect(hx - 2, hy + 4, hx + 2, hy + 9, tier >= 2 ? p.fx : '#ffe066');
      c.rect(hx - 3, hy + 11, hx + 3, hy + 11, shade(p.metal, -0.3));
      break;
    }
    default:
      break;
  }
}

function drawHead(ctx: Ctx) {
  const { c, female, skin, hair, pose, dy } = ctx;
  const hy0 = 20 + dy;
  const hood = ctx.spec.look.headgear === 'hood';
  if (female && !hood) { c.rect(19, hy0 - 4, 23, hy0 + 12, hair); c.rect(41, hy0 - 4, 45, hy0 + 12, hair); }
  if (hood) c.ell(32, hy0 + 1, 14, 13.5, shade(ctx.spec.palette.primary, -0.1));
  c.rect(30, hy0 + 9, 34, hy0 + 11, shade(skin, -0.15)); // pescoço
  c.ell(32, hy0, 11, 10.5, skin);
  c.ell(32, hy0 - 7, 11.5, 5.5, hair);
  c.rect(21, hy0 - 6, 23, hy0 + 2, hair);
  c.rect(41, hy0 - 6, 43, hy0 + 2, hair);
  c.poly([[22, hy0 - 5], [30, hy0 - 5], [26, hy0 - 1]], hair);
  c.poly([[30, hy0 - 5], [40, hy0 - 5], [37, hy0 - 1]], hair);
  // olhos
  ([[26, hy0 + 1], [35, hy0 + 1]] as const).forEach(([ex, ey]) => {
    if (pose.blink) c.rect(ex, ey + 2, ex + 2, ey + 2, EYE);
    else {
      c.rect(ex, ey, ex + 2, ey + 3, EYE);
      c.px(ex, ey, WHITE);
      if (female) { c.px(ex - 1, ey, EYE); c.px(ex + 3, ey, EYE); }
    }
  });
  c.px(24, hy0 + 5, BLUSH); c.px(40, hy0 + 5, BLUSH);
  if (pose.happy) { c.rect(30, hy0 + 6, 34, hy0 + 7, '#7a2e2e'); c.px(30, hy0 + 6, EYE); c.px(34, hy0 + 6, EYE); }
  else c.rect(31, hy0 + 7, 33, hy0 + 7, shade(skin, -0.35));
}

function drawHeadgear(kind: Headgear, ctx: Ctx) {
  const { c, spec, tier, dy } = ctx;
  const p = spec.palette;
  const hy0 = 20 + dy;
  switch (kind) {
    case 'pointedHat': {
      c.ell(32, hy0 - 8, 16, 2.8, shade(p.primary, -0.15));
      c.poly([[22, hy0 - 9], [42, hy0 - 9], [37, hy0 - 18], [40, hy0 - 22], [34, hy0 - 20], [30, hy0 - 15]], p.primary);
      c.rect(23, hy0 - 11, 41, hy0 - 10, tier >= 2 ? p.accent : shade(p.primary, -0.2));
      if (tier >= 2) { c.px(32, hy0 - 15, p.accent); c.px(31, hy0 - 14, p.accent); c.px(33, hy0 - 14, p.accent); c.px(32, hy0 - 13, p.accent); }
      if (tier === 4) c.ell(40, hy0 - 22, 1.4, 1.4, p.fx);
      break;
    }
    case 'hood': {
      const h = shade(p.primary, -0.1);
      c.ell(32, hy0 - 8, 12.5, 6.5, h);
      c.rect(20, hy0 - 6, 22, hy0 + 8, h);
      c.rect(42, hy0 - 6, 44, hy0 + 8, h);
      c.rect(22, hy0 - 3, 42, hy0 - 3, shade(h, -0.35));
      if (tier >= 2) c.rect(19, hy0 + 9, 45, hy0 + 10, p.accent);
      if (tier >= 3) c.ell(32, hy0 - 10, 1.5, 1.5, p.fx);
      break;
    }
    case 'helm':
    case 'crestedHelm': {
      c.ell(32, hy0 - 5, 12.5, 8.5, p.metal);
      c.rect(20, hy0 - 5, 22, hy0 + 6, shade(p.metal, -0.15));
      c.rect(42, hy0 - 5, 44, hy0 + 6, shade(p.metal, -0.15));
      c.rect(22, hy0 - 2, 42, hy0 - 1, shade(p.metal, -0.3));
      c.rect(31, hy0 - 12, 32, hy0 - 3, tier >= 2 ? p.accent : shade(p.metal, -0.2));
      if (kind === 'crestedHelm') {
        c.ell(30, hy0 - 15, 5, 3, p.accent);
        c.ell(25, hy0 - 13, 3, 2.2, p.accent);
        if (tier >= 3) c.ell(21, hy0 - 10, 2.5, 2, shade(p.accent, -0.2));
      } else if (tier >= 2) {
        c.ell(32, hy0 - 16, 2.5, 4, p.accent);
        c.ell(34, hy0 - 18, 2, 3, p.accent);
      }
      break;
    }
    case 'crown': {
      const gold = p.metal;
      c.rect(22, hy0 - 10, 42, hy0 - 7, gold);
      ([22, 27, 32, 37, 42] as const).forEach(x => c.poly([[x - 2, hy0 - 10], [x + 2, hy0 - 10], [x, hy0 - 15]], gold));
      c.ell(26, hy0 - 8.5, 1.2, 1.2, p.fx);
      c.ell(38, hy0 - 8.5, 1.2, 1.2, p.fx);
      if (tier >= 2) c.ell(32, hy0 - 8.5, 1.6, 1.6, '#e03131');
      if (tier >= 3) ([22, 32, 42] as const).forEach(x => c.px(x, hy0 - 16, p.accent));
      break;
    }
    case 'leafCrown': {
      for (let x = 21; x <= 43; x += 3) c.ell(x, hy0 - 9 + (x % 2 ? 0 : 1), 2, 1.4, x % 2 ? p.fx : shade(p.primary, 0.1));
      if (tier >= 2) { c.ell(24, hy0 - 12, 1.6, 1.2, p.fx); c.ell(40, hy0 - 12, 1.6, 1.2, p.fx); }
      if (tier >= 3) c.ell(32, hy0 - 12, 1.8, 1.8, p.accent);
      if (tier === 4) { c.px(19, hy0 - 12, p.fx); c.px(45, hy0 - 12, p.fx); }
      break;
    }
    case 'headband': {
      c.rect(21, hy0 - 5, 43, hy0 - 4, p.accent);
      if (tier >= 2) { c.line(43, hy0 - 4, 47, hy0, p.accent, 2); c.line(43, hy0 - 4, 48, hy0 - 2, p.accent, 2); }
      if (tier >= 3) c.rect(31, hy0 - 5, 33, hy0 - 4, p.metal);
      break;
    }
    case 'tricorn': {
      const t = shade(p.secondary, -0.3);
      c.poly([[17, hy0 - 8], [47, hy0 - 8], [42, hy0 - 12], [32, hy0 - 18], [22, hy0 - 12]], t);
      c.poly([[15, hy0 - 10], [21, hy0 - 7], [17, hy0 - 6]], t);
      c.poly([[49, hy0 - 10], [43, hy0 - 7], [47, hy0 - 6]], t);
      if (tier >= 2) c.rect(19, hy0 - 8, 45, hy0 - 8, p.accent);
      c.ell(32, hy0 - 13, 1.6, 1.6, p.accent);
      if (tier >= 3) c.poly([[40, hy0 - 13], [44, hy0 - 22], [47, hy0 - 21], [43, hy0 - 13]], p.fx); // pena
      break;
    }
    case 'featheredHat': {
      c.ell(32, hy0 - 8, 15, 2.6, p.primary);
      c.ell(32, hy0 - 12, 9, 5, p.primary);
      c.rect(23, hy0 - 10, 41, hy0 - 9, p.accent);
      const f = tier >= 3 ? p.fx : '#e9ecef';
      c.line(38, hy0 - 12, 47, hy0 - 22, f, 2);
      c.line(40, hy0 - 13, 49, hy0 - 20, f);
      if (tier === 4) c.px(48, hy0 - 23, p.accent);
      break;
    }
    case 'jesterHat': {
      c.rect(22, hy0 - 10, 42, hy0 - 7, p.primary);
      c.rect(32, hy0 - 10, 42, hy0 - 7, p.secondary);
      c.poly([[22, hy0 - 10], [31, hy0 - 10], [20, hy0 - 20], [14, hy0 - 16]], p.primary);
      c.poly([[33, hy0 - 10], [42, hy0 - 10], [50, hy0 - 16], [44, hy0 - 20]], p.secondary);
      c.ell(14, hy0 - 15, 1.8, 1.8, p.accent);
      c.ell(50, hy0 - 15, 1.8, 1.8, p.accent);
      if (tier >= 2) c.rect(22, hy0 - 7, 42, hy0 - 7, p.accent);
      if (tier >= 3) { c.px(20, hy0 - 21, p.fx); c.px(44, hy0 - 21, p.fx); }
      break;
    }
    case 'goggles': {
      c.rect(21, hy0 - 5, 43, hy0 - 4, '#3b2416');
      c.ell(27, hy0 - 5, 3.2, 3, p.metal);
      c.ell(37, hy0 - 5, 3.2, 3, p.metal);
      c.ell(27, hy0 - 5, 1.8, 1.6, p.fx);
      c.ell(37, hy0 - 5, 1.8, 1.6, p.fx);
      if (tier >= 3) { c.px(26, hy0 - 6, WHITE); c.px(36, hy0 - 6, WHITE); }
      break;
    }
    case 'none':
      break;
  }
}

function drawCompanion(kind: Companion, ctx: Ctx) {
  const { c, spec, frame } = ctx;
  const p = spec.palette;
  const bob = frame === undefined ? 0 : (frame % 8 < 4 ? 0 : 1);
  switch (kind) {
    case 'hawk': {
      // Falcão voando, asas abertas (batem a cada meio segundo)
      const b = '#8b5a2b', w = shade(b, -0.2), y = 13 - bob, up = bob === 0;
      c.poly(up ? [[9, y], [1, y - 6], [3, y - 1], [6, y + 1]] : [[9, y], [1, y + 3], [4, y + 3], [7, y + 2]], w);
      c.poly(up ? [[11, y], [19, y - 6], [17, y - 1], [14, y + 1]] : [[11, y], [19, y + 3], [16, y + 3], [13, y + 2]], w);
      c.ell(10, y + 1, 3, 2.2, b);
      c.ell(10, y + 1.5, 1.6, 1.4, '#efe3c8');
      c.ell(10, y - 2, 2.2, 2, b);
      c.px(10, y - 2, EYE);
      c.px(11, y - 1, GOLD);
      c.poly([[9, y + 3], [11, y + 3], [12, y + 6], [8, y + 6]], w);
      break;
    }
    case 'wolf':
    case 'fox': {
      const col = kind === 'wolf' ? '#868e96' : '#f08c00';
      const y = 52;
      c.ell(8, y, 6, 4, col);
      c.ell(13, y - 5, 3.6, 3, col);
      c.poly([[11, y - 7], [12, y - 11], [14, y - 7]], col);
      c.poly([[14, y - 7], [15, y - 11], [16, y - 7]], col);
      c.rect(16, y - 5, 17, y - 4, kind === 'wolf' ? '#343a40' : col);
      c.px(17, y - 5, EYE);
      c.px(14, y - 6, EYE);
      c.rect(5, y + 3, 6, y + 6, col); c.rect(11, y + 3, 12, y + 6, col);
      c.line(2, y, -1, y - 4 + bob, col, 3);
      if (kind === 'fox') { c.ell(13, y - 2, 2, 1.5, '#f8f9fa'); c.px(-1, y - 4 + bob, '#f8f9fa'); c.px(0, y - 4 + bob, '#f8f9fa'); }
      else c.ell(9, y + 1, 4, 1.5, shade(col, 0.35));
      break;
    }
    case 'drone': {
      const y = 11 - bob;
      c.rect(5, y, 13, y + 2, p.metal);
      c.rect(2, y - 3, 7, y - 3, '#adb5bd');
      c.rect(11, y - 3, 16, y - 3, '#adb5bd');
      c.rect(4, y - 2, 4, y - 1, '#495057');
      c.rect(14, y - 2, 14, y - 1, '#495057');
      c.px(9, y + 3, p.fx);
      break;
    }
    case 'none':
      break;
  }
}

// ─── Pós-processamento ───────────────────────────────────────────────────────

const NO_SHADE = new Set([EYE, WHITE, '#d0ebff', BLUSH]);

function autoShade(c: Canvas) {
  const src = c.g.map(row => row.slice());
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < G; x++) {
      const col = src[y][x];
      if (!col || NO_SHADE.has(col)) continue;
      const right = x + 1 < G ? src[y][x + 1] : null;
      const up = y > 0 ? src[y - 1][x] : null; // índices internos da grade
      if (!right) c.g[y][x] = shade(col, -0.25);
      else if (!up) c.g[y][x] = shade(col, 0.15);
    }
  }
}

function outline(c: Canvas) {
  const src = c.g.map(row => row.slice());
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < G; x++) {
      if (src[y][x]) continue;
      const n = [src[y - 1]?.[x], src[y + 1]?.[x], src[y]?.[x - 1], src[y]?.[x + 1]];
      if (n.some(Boolean)) c.g[y][x] = OUTLINE;
    }
  }
}

const PARTICLE_SPOTS: [number, number][] = [[6, 8], [57, 12], [4, 40], [59, 44], [9, 26], [55, 30]];

function drawParticle(c: Canvas, kind: Particle, x: number, y: number, fx: string, accent: string) {
  const soft = withAlpha(fx, 0.6);
  switch (kind) {
    case 'spark':
    case 'star':
      c.rect(x - 1, y, x + 1, y, fx); c.rect(x, y - 1, x, y + 1, fx);
      c.px(x - 2, y, soft); c.px(x + 2, y, soft); c.px(x, y - 2, soft); c.px(x, y + 2, soft);
      if (kind === 'star') c.px(x, y, WHITE);
      break;
    case 'flame':
      c.ell(x, y, 1.5, 2, accent); c.px(x, y - 2, fx); c.px(x + 1, y - 3, fx);
      break;
    case 'leaf':
      c.ell(x, y, 2, 1.2, fx); c.px(x + 2, y - 1, shade(fx, -0.3));
      break;
    case 'note':
      c.rect(x + 1, y - 4, x + 1, y, fx); c.ell(x, y, 1.3, 1, fx); c.rect(x + 2, y - 4, x + 3, y - 3, fx);
      break;
    case 'gear':
      c.ell(x, y, 2, 2, fx); c.px(x, y, '#00000000');
      c.px(x, y - 3, soft); c.px(x - 3, y, soft); c.px(x + 3, y, soft); c.px(x, y + 3, soft);
      break;
    case 'heart':
      c.ell(x - 1, y, 1.2, 1.2, fx); c.ell(x + 1, y, 1.2, 1.2, fx); c.poly([[x - 2, y + 0.5], [x + 2, y + 0.5], [x, y + 3]], fx);
      break;
    case 'bubble':
      c.ell(x, y, 2, 2, withAlpha(fx, 0.7)); c.px(x - 1, y - 1, '#ffffffcc');
      break;
    case 'smoke':
      c.ell(x, y, 2, 1.5, withAlpha(fx, 0.45)); c.ell(x + 2, y - 2, 1.4, 1.2, withAlpha(fx, 0.3));
      break;
  }
}

// ─── Montagem ────────────────────────────────────────────────────────────────

export function buildHeroGrid(opts: SpriteOptions): Grid {
  const { tier } = opts;
  const spec = dressSpec(opts.spec, opts.outfit);
  const pose = opts.pose ?? NEUTRAL_POSE;
  const female = opts.gender === 'FEMALE';
  const skin = SKIN_TONES[opts.skinTone ?? 1] ?? SKIN_TONES[1];
  const hair = HAIR_COLORS[opts.hairColor ?? (female ? 2 : 1)] ?? HAIR_COLORS[1];
  const look = spec.look;
  const dy = -pose.jump + pose.bob;
  const hl = HANDS[pose.armL][0], hr = HANDS[pose.armR][1];

  const main = new Canvas();
  const ctx: Ctx = {
    c: main, spec, tier, female, skin, hair, pose, frame: opts.frame, dy,
    handL: [hl[0], hl[1] + dy], handR: [hr[0], hr[1] + dy],
  };

  const withPalette = (palette = spec.palette): Ctx => ({ ...ctx, spec: { ...spec, palette } });
  const itemCtx = withPalette(look.itemPalette);

  drawBack(ctx);
  drawLegs(ctx);
  drawTorso(ctx);
  drawArm(ctx, 'L');
  if (look.offhand === 'shield') drawShield(ctx);
  drawLeftItem(look.item, itemCtx);
  drawHand(ctx, ctx.handL);
  drawArm(ctx, 'R');
  drawShoulders(ctx);
  drawFrontItem(look.item, itemCtx);
  drawRightItem(look.item, itemCtx);
  drawHand(ctx, ctx.handR);
  drawHead(ctx);
  drawHeadgear(look.headgear, withPalette(look.headPalette));
  if (look.companion !== 'none' && tier >= look.companionFromTier) drawCompanion(look.companion, ctx);
  autoShade(main);
  outline(main);

  // Fundo: sombra no chão e aura (evolução 4)
  const under = new Canvas();
  const sw = Math.round(pose.jump / 2);
  under.rect(18 + Math.round(pose.jump / 4), 59, 45 - sw + Math.round(pose.jump / 4), 60, '#00000047');
  if (tier === 4) {
    for (let y = -TOP; y < H - TOP; y++) {
      for (let x = 0; x < G; x++) {
        const d = Math.hypot(x - 31.5, (y - 30) * 1.05);
        if (d > 27 && d < 30) under.px(x, y, withAlpha(spec.palette.fx, 0.3));
        else if (d > 24 && d <= 27) under.px(x, y, withAlpha(spec.palette.fx, 0.12));
      }
    }
  }

  // Frente: auréola e partículas
  const over = new Canvas();
  if (look.haloAtTier4 && tier === 4 && !TALL_HEADGEAR.includes(look.headgear)) {
    const hy = 20 + dy - 17;
    for (let x = 22; x <= 42; x++) {
      for (let y = hy - 3; y <= hy + 3; y++) {
        const d = Math.hypot((x + 0.5 - 32) / 9, (y + 0.5 - hy) / 2.6);
        if (d <= 1 && d >= 0.62) over.px(x, y, '#ffe066');
      }
    }
  }
  const nParticles = tier === 4 ? PARTICLE_SPOTS.length : tier === 3 ? 2 : 0;
  PARTICLE_SPOTS.slice(0, nParticles).forEach(([x, y], i) => {
    if (opts.frame !== undefined && (opts.frame + i) % 4 >= 2) return;
    if (!main.get(x, y)) drawParticle(over, look.particle, x, y, spec.palette.fx, spec.palette.accent);
  });

  // Composição
  const out: Grid = under.g.map(row => row.slice());
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < G; x++) {
      const m = main.g[y][x];
      if (m) out[y][x] = pose.flash && m !== OUTLINE ? WHITE : m;
      const o = over.g[y][x];
      if (o && o !== '#00000000' && (!m || m === OUTLINE)) out[y][x] = o;
    }
  }
  return out;
}

const cache = new Map<string, SpriteRect[]>();

function poseKey(p: HeroPose) {
  return [p.bob, p.jump, p.leg, p.armL, p.armR, +p.blink, +p.happy, +p.flash].join(',');
}

/** Chave estável de um quadro (para cache de imagens). */
export function spriteKey(opts: SpriteOptions): string {
  return [opts.spec.id, opts.tier, opts.gender ?? 'MALE', opts.skinTone ?? '', opts.hairColor ?? '', JSON.stringify(opts.outfit ?? ''),
    poseKey(opts.pose ?? NEUTRAL_POSE), opts.frame ?? '', opts.age ?? ''].join('|');
}

/** Retângulos do sprite (pixels contíguos da mesma cor agrupados por linha), com cache. */
export function buildHeroSprite(opts: SpriteOptions): SpriteRect[] {
  const key = spriteKey(opts);
  const hit = cache.get(key);
  if (hit) return hit;
  const grid = buildHeroGrid(opts);
  const rects: SpriteRect[] = [];
  for (let y = 0; y < H; y++) {
    let x = 0;
    while (x < G) {
      const col = grid[y][x];
      if (!col) { x++; continue; }
      let w = 1;
      while (x + w < G && grid[y][x + w] === col) w++;
      rects.push({ x, y, w, c: col });
      x += w;
    }
  }
  if (cache.size > 600) cache.clear();
  cache.set(key, rects);
  return rects;
}
