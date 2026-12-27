import type { ArtAge } from '../ArtAge';
import type { HeldItem, HeroPalette } from '../HeroCatalog';
import { rampOf, type Finish, type PixelForge, type Ramp } from './PixelForge';
import type { Rig } from './rig';
import { area, clip, ellipse, limb, lock, poly, soft, spark, type Pt } from './shapes';

/** Objetos: os da mão direita, os da esquerda e os presos ao corpo. Só ferramentas, instrumentos e símbolos. */

interface HandSpot { age: ArtAge; tier: number; x: number; y: number; hh: number; /** Altura do topo da cabeça */ top: number; floor: number }

/** Objeto da mão direita. Devolve a luz, quando ele brilha. */
export function drawHeldItem(P: PixelForge, kind: HeldItem, p: HeroPalette, { age, tier, x, y, hh, top, floor }: HandSpot): Finish['light'] {
  const fine = age >= 3, wood = rampOf('#7d4a2a'), metal = rampOf(p.metal, 'metal'), gold = rampOf(p.accent, 'metal'), glow = rampOf(p.fx, 'glow');
  const lit = (lx: number, ly: number, r: number) => ({ x: lx, y: ly, color: glow[3], glow: r, ramp: glow });
  const pole = (upTo: number, tilt = 2) => {
    const g = P.fill(limb([x + tilt, upTo, 2.2], [x, y, 2.4], [x - 5, floor, 2]), wood, { t: 0.56, r: 3 });
    if (fine) for (const k of [0.15, 0.4, 0.66, 0.85]) P.tint(area((_, yy) => Math.abs(yy - upTo - (floor - upTo) * k) < 1.1), -0.3, g);
  };
  switch (kind) {
    case 'staffGem': {
      const gx = x + 2, gy = top - hh * 0.08, r = hh * (tier === 1 ? 0.17 : 0.24);
      pole(gy + r);
      if (tier >= 3) for (const d of [-1, 1]) P.fill(soft([[gx, gy + r * 2, 1], [gx + d * r * 1.3, gy + r * 0.8], [gx + d * r * 1.6, gy - r * 0.5], [gx + d * r * 1.05, gy - r * 1.7, 1], [gx + d * r * 1.05, gy], [gx, gy + r * 1.1, 1]]), metal, { t: d < 0 ? 0.72 : 0.5, r: 3 });
      else P.fill(limb([gx - r * 0.6, gy + r * 1.05, 2], [gx + r * 0.6, gy + r * 1.05, 2]), tier === 2 ? gold : wood, { t: 0.6, r: 2 });
      const g = P.fill(ellipse(gx, gy, r, r * 1.15), glow, { t: 0.6, r, c: 0.9 });
      if (age > 1) P.tint(poly([[gx - r * 0.6, gy], [gx - r * 0.2, gy - r * 0.8], [gx, gy - r * 0.2]]), 0.35, g);
      if (fine) P.tint(poly([[gx, gy + r], [gx + r * 0.8, gy + r * 0.1], [gx + r * 0.1, gy + r * 0.2]]), 0.22, g);
      return lit(gx, gy, hh * 1.7);
    }
    case 'lightSword': {
      // Lâmina de cristal, larga e de ponta redonda: enfeite de teatro, não arma
      const tip = y - hh * 2.5, w = hh * 0.15;
      const blade = P.fill(soft([[x - w, y - hh * 0.3, 1], [x - w, tip + hh * 0.3], [x, tip], [x + w, tip + hh * 0.3], [x + w, y - hh * 0.3, 1]]), glow, { t: 0.62, r: 4, c: 0.6 });
      P.tint(area(xx => Math.abs(xx - x) < P.atLeast(w * 0.35, 0.5)), 0.3, blade);
      P.fill(limb([x, y - hh * 0.2, 2.6], [x, y + hh * 0.36, 2.6]), wood, { t: 0.5, r: 3 });
      P.fill(soft([[x - hh * 0.42, y - hh * 0.4], [x, y - hh * 0.32], [x + hh * 0.42, y - hh * 0.4], [x + hh * 0.4, y - hh * 0.24], [x, y - hh * 0.18], [x - hh * 0.4, y - hh * 0.24]]), metal, { t: 0.6, r: 4 });
      P.fill(ellipse(x, y + hh * 0.42, hh * 0.12), metal, { t: 0.62, r: 4 });
      return lit(x, tip + hh * 0.9, hh * 1.5);
    }
    case 'spyglass': {
      const brass = rampOf('#d4a017', 'metal'), piece = (a: number, b: number, w: number) => P.fill(poly([[x - w * hh, y - b * hh], [x + w * hh, y - b * hh], [x + w * hh, y - a * hh], [x - w * hh, y - a * hh]]), brass, { t: 0.55, r: 5, c: 0.8 });
      piece(-0.3, 0.3, 0.13); piece(0.24, 0.74, 0.19); piece(0.68, 1.24, 0.25);
      P.fill(poly([[x - hh * 0.27, y - hh * 0.78], [x + hh * 0.27, y - hh * 0.78], [x + hh * 0.27, y - hh * 0.68], [x - hh * 0.27, y - hh * 0.68]]), wood, { t: 0.5, r: 3 });
      P.fill(ellipse(x, y - hh * 1.24, hh * 0.25, hh * 0.1), rampOf('#a5d8ff', 'glow'), { t: 0.6, r: 4 });
      return undefined;
    }
    case 'banner': {
      const t = top - hh * 0.5, cloth = rampOf(p.primary);
      pole(t, 0);
      const flag = P.fill(soft([[x + 2, t + hh * 0.12, 1], [x + hh * 0.6, t + hh * 0.2], [x + hh * 1.3, t + hh * 0.08, 1], [x + hh * 1.22, t + hh * 0.7], [x + hh * 1.32, t + hh * 1.3, 1], [x + hh * 0.72, t + hh * 1.12, 1], [x + 1, t + hh * 1.36, 1]]), cloth, { t: 0.55, r: 6 });
      if (age > 1) for (const k of [0.4, 0.95]) P.tint(lock([x + hh * k, t + hh * 1.3], [x + hh * (k + 0.06), t + hh * 0.15], hh * 0.08, 1), -0.18, flag);
      P.fill(spark(x + hh * 0.64, t + hh * 0.66, hh * 0.28), gold, { t: 0.7, r: 3, noLine: !fine });
      P.fill(ellipse(x, t, hh * 0.12), gold, { t: 0.65, r: 4 });
      return undefined;
    }
    case 'staffBranch': {
      pole(top + hh * 0.1);
      const leaf = rampOf(p.fx), t = top + hh * 0.1;
      P.fill(limb([x + 2, t + hh * 0.3, 2.2], [x - hh * 0.22, t - hh * 0.1, 1.8], [x - hh * 0.1, t - hh * 0.42, 1.4]), wood, { t: 0.5, r: 2 });
      P.fill(limb([x + 2, t + hh * 0.1, 2.2], [x + hh * 0.3, t - hh * 0.16, 1.8], [x + hh * 0.2, t - hh * 0.46, 1.4]), wood, { t: 0.5, r: 2 });
      const leaves = [[-0.22, 0, -0.62, -0.22], [0.3, -0.1, 0.72, -0.24], [-0.1, -0.36, -0.3, -0.8], [0.2, -0.4, 0.4, -0.82], [0, 0.2, 0.44, 0.34], [-0.2, 0.12, -0.56, 0.26]];
      leaves.slice(0, tier === 1 ? 3 : tier === 2 ? 5 : 6).forEach(([a, b, u, v], i) => {
        const g = P.fill(lock([x + hh * a, t + hh * b], [x + hh * u, t + hh * v], hh * 0.13, hh * 0.05), leaf, { t: i % 2 ? 0.48 : 0.62, r: 4 });
        if (fine) P.tint(lock([x + hh * a, t + hh * b], [x + hh * u, t + hh * v], hh * 0.02, hh * 0.05), -0.3, g);
      });
      if (tier >= 3) P.fill(ellipse(x + hh * 0.05, t - hh * 0.18, hh * 0.13), gold, { t: 0.66, r: 4 });
      return undefined;
    }
    case 'flask':
      drawFlask(P, x, y - hh * 0.12, hh * 0.42, glow, age);
      if (tier >= 3) for (const [a, b, r] of [[0.06, -1.22, 0.07], [-0.1, -1.44, 0.05], [0.12, -1.62, 0.06]]) P.fill(ellipse(x + hh * a, y + hh * b, P.atLeast(hh * r, 0.6)), glow, { t: 0.75, r: 2, noLine: !fine });
      return undefined;
    case 'hammer': {
      P.fill(limb([x, y - hh * 1.1, 2.6], [x, y + hh * 0.66, 3]), wood, { t: 0.55, r: 3 });
      const h = y - hh * 1.2, box = (a: number, b: number, k: number) => poly([[x + hh * a, h - hh * k], [x + hh * b, h - hh * k], [x + hh * b, h + hh * k], [x + hh * a, h + hh * k]]);
      P.fill(box(-0.5, 0.5, 0.25), metal, { t: 0.55, r: 7, c: 0.8 });
      for (const d of [-1, 1]) P.fill(box(Math.min(d * 0.36, d * 0.56), Math.max(d * 0.36, d * 0.56), 0.3), metal, { t: d < 0 ? 0.7 : 0.44, r: 4 });
      if (tier >= 2) P.fill(box(-0.12, 0.12, 0.27), gold, { t: 0.6, r: 3 });
      if (tier >= 3 && age > 1) P.fill(ellipse(x, h, hh * 0.09), glow, { t: 0.7, r: 3 });
      return undefined;
    }
    case 'wrench': {
      P.fill(limb([x, y - hh * 0.9, 3.2], [x, y + hh * 0.56, 3.6]), metal, { t: 0.55, r: 4 });
      const h = y - hh * 1.14, r = hh * 0.38;
      P.fill(clip(ellipse(x, h, r), (a, b) => !(Math.abs(a - x) < r * 0.42 && b < h + r * 0.12)), metal, { t: 0.6, r: 5, c: 0.8 });
      if (tier >= 2) P.fill(limb([x, y + hh * 0.2, 4.4], [x, y + hh * 0.56, 4.4]), gold, { t: 0.55, r: 4 });
      if (tier >= 3 && age > 1) P.fill(ellipse(x, h + r * 0.5, hh * 0.08), glow, { t: 0.7, r: 2 });
      return undefined;
    }
    case 'scepter': {
      P.fill(limb([x, y - hh * 1, 2.4], [x, y + hh * 1.05, 2.6]), metal, { t: 0.58, r: 3 });
      P.fill(ellipse(x, y + hh * 1.08, hh * 0.1), gold, { t: 0.6, r: 3 });
      const h = y - hh * 1.26;
      for (const d of [-1, 1]) P.fill(lock([x + d * hh * 0.06, h + hh * 0.34], [x + d * hh * 0.3, h - hh * 0.26], hh * 0.1, -d * hh * 0.1), metal, { t: d < 0 ? 0.7 : 0.5, r: 3 });
      P.fill(ellipse(x, h, hh * 0.21), glow, { t: 0.62, r: 6, c: 0.8 });
      if (tier >= 3) P.fill(spark(x, h - hh * 0.4, P.atLeast(hh * 0.2, 1.4)), gold, { t: 0.75, r: 2, noLine: !fine });
      return lit(x, h, hh * 1.2);
    }
    case 'wand': {
      const h = y - hh * 0.98;
      P.fill(limb([x, h, 1.9], [x, y + hh * 0.34, 2.6]), rampOf('#3a2b4d'), { t: 0.52, r: 3 });
      P.fill(limb([x, y + hh * 0.2, 3], [x, y + hh * 0.36, 3]), gold, { t: 0.6, r: 2 });
      P.fill(spark(x, h - hh * 0.1, hh * (tier >= 2 ? 0.42 : 0.3)), glow, { t: 0.78, r: 3, c: 0.4 });
      return lit(x, h - hh * 0.1, hh * 1.35);
    }
    case 'magnifier': {
      const cx = x + hh * 0.2, h = y - hh * 0.98, r = hh * 0.46;
      P.fill(limb([x - hh * 0.06, y + hh * 0.3, 3.2], [x + hh * 0.1, h + r, 2.8]), wood, { t: 0.55, r: 3 });
      P.fill(ellipse(cx, h, r), tier >= 2 ? gold : metal, { t: 0.6, r: 3 });
      const g = P.fill(ellipse(cx, h, r * 0.76), rampOf('#bfe3f7', 'glow'), { t: 0.52, r: 6, c: 0.4 });
      P.tint(poly([[cx - r * 0.6, h + r * 0.1], [cx + r * 0.1, h - r * 0.62], [cx + r * 0.34, h - r * 0.54], [cx - r * 0.44, h + r * 0.32]]), 0.36, g);
      return undefined;
    }
    case 'trophy': {
      const cup = rampOf('#fcc419', 'metal'), t = y - hh * 1.3;
      for (const d of [-1, 1]) P.fill(clip(ellipse(x + d * hh * 0.4, t + hh * 0.28, hh * 0.2), (a, b) => Math.hypot(a - x - d * hh * 0.4, b - t - hh * 0.28) > hh * 0.2 - P.atLeast(hh * 0.08, 0.8)), cup, { t: 0.55, r: 2 });
      P.fill(poly([[x - hh * 0.07, t + hh * 0.7], [x + hh * 0.07, t + hh * 0.7], [x + hh * 0.1, y - hh * 0.2], [x - hh * 0.1, y - hh * 0.2]]), cup, { t: 0.45, r: 3 });
      P.fill(poly([[x - hh * 0.26, y - hh * 0.28], [x + hh * 0.26, y - hh * 0.28], [x + hh * 0.3, y - hh * 0.08], [x - hh * 0.3, y - hh * 0.08]]), wood, { t: 0.5, r: 3 });
      P.fill(soft([[x - hh * 0.42, t, 1], [x, t + hh * 0.05], [x + hh * 0.42, t, 1], [x + hh * 0.34, t + hh * 0.5], [x, t + hh * 0.8], [x - hh * 0.34, t + hh * 0.5]]), cup, { t: 0.62, r: 8, c: 0.85 });
      if (tier >= 2) P.fill(spark(x, t + hh * 0.36, P.atLeast(hh * 0.2, 1.3)), rampOf(p.primary), { t: 0.6, r: 2, noLine: !fine });
      if (tier >= 3) P.fill(spark(x, t - hh * 0.26, P.atLeast(hh * 0.17, 1.3)), glow, { t: 0.8, r: 2, noLine: !fine });
      return undefined;
    }
    case 'ball': {
      const r = hh * 0.42, cy = y - hh * 0.5, patch = rampOf(p.primary), s = ellipse(x, cy, r);
      P.fill(s, rampOf('#f4f5f8'), { t: 0.62, r: 12, c: 0.8 });
      const penta = (a: number, b: number, k: number) => P.fill(clip(poly(Array.from({ length: 5 }, (_, i): Pt => [a + Math.sin(i * 1.2566) * k, b - Math.cos(i * 1.2566) * k])), (u, v) => Math.hypot(u - x, v - cy) < r), patch, { t: 0.5, r: 4, noLine: age < 3 });
      penta(x, cy, r * 0.36);
      for (let i = 0; i < 5; i++) penta(x + Math.sin(i * 1.2566) * r * 0.98, cy - Math.cos(i * 1.2566) * r * 0.98, r * 0.32);
      return undefined;
    }
    case 'lantern': {
      const t = y + hh * 0.34, w = hh * 0.27;
      P.fill(clip(ellipse(x, t, hh * 0.18, hh * 0.26), (a, b) => b < t && Math.hypot((a - x) / 0.7, b - t) > hh * 0.26 - P.atLeast(hh * 0.07, 0.7)), metal, { t: 0.6, r: 2 });
      P.fill(poly([[x - w * 0.6, t], [x + w * 0.6, t], [x + w * 1.15, t + hh * 0.16], [x - w * 1.15, t + hh * 0.16]]), tier >= 2 ? gold : metal, { t: 0.6, r: 3 });
      P.fill(soft([[x - w * 0.9, t + hh * 0.16, 1], [x + w * 0.9, t + hh * 0.16, 1], [x + w, t + hh * 0.46], [x + w * 0.9, t + hh * 0.76, 1], [x - w * 0.9, t + hh * 0.76, 1], [x - w, t + hh * 0.46]]), glow, { t: 0.8, r: 8, c: 0.5 });
      if (age > 1) for (const k of [-0.36, 0.36]) P.fill(poly([[x + w * k - 0.9, t + hh * 0.16], [x + w * k + 0.9, t + hh * 0.16], [x + w * k + 0.9, t + hh * 0.76], [x + w * k - 0.9, t + hh * 0.76]]), metal, { t: 0.4, r: 2, noLine: true });
      P.fill(poly([[x - w * 1.1, t + hh * 0.74], [x + w * 1.1, t + hh * 0.74], [x + w * 1.1, t + hh * 0.9], [x - w * 1.1, t + hh * 0.9]]), tier >= 2 ? gold : metal, { t: 0.5, r: 3 });
      return lit(x, t + hh * 0.46, hh * 1.6);
    }
    default:
      return undefined;
  }
}

/** Frasco redondo de vidro, com o líquido da cor do herói */
function drawFlask(P: PixelForge, x: number, base: number, r: number, liquid: Ramp, age: ArtAge) {
  const glass = rampOf('#cfdbe6', 'metal'), cy = base - r, body = ellipse(x, cy, r);
  P.fill(poly([[x - r * 0.3, cy - r * 2], [x + r * 0.3, cy - r * 2], [x + r * 0.34, cy - r * 0.7], [x - r * 0.34, cy - r * 0.7]]), glass, { t: 0.66, r: 4 });
  P.fill(poly([[x - r * 0.42, cy - r * 2.2], [x + r * 0.42, cy - r * 2.2], [x + r * 0.36, cy - r * 1.9], [x - r * 0.36, cy - r * 1.9]]), rampOf('#a0713f'), { t: 0.55, r: 3 });
  P.fill(body, glass, { t: 0.72, r: 8 });
  const g = P.fill(clip(ellipse(x, cy, r * 0.86), (_, y) => y > cy - r * 0.2), liquid, { t: 0.5, r: 7, noLine: true });
  P.tint(area((_, y) => y < cy - r * 0.02), 0.25, g);
  if (age > 1) P.fill(lock([x - r * 0.6, cy + r * 0.3], [x - r * 0.3, cy - r * 0.62], r * 0.12, -r * 0.12), rampOf('#ffffff', 'glow'), { t: 0.95, r: 2, c: 0, noLine: true });
}

/** Livro, pergaminho, segundo frasco e escudo, na mão esquerda */
export function drawLeftItem({ P, hh, age, fine, tier, spec, c, left: { x, y, way } }: Rig) {
  const { item, offhand, itemPalette } = spec.look, p = itemPalette ?? spec.palette, gold = rampOf(p.accent, 'metal'), page = rampOf('#f1e3b8');
  const hold = () => P.fill(soft([[x - hh * 0.17, y - hh * 0.06], [x + hh * 0.13, y - hh * 0.1], [x + hh * 0.18, y + hh * 0.08], [x, y + hh * 0.2], [x - hh * 0.17, y + hh * 0.12]]), c.skin, { t: 0.58, r: 4 });
  const quad = (a: number, b: number, u: number, v: number) => poly([[x + hh * a, y + hh * b], [x + hh * u, y + hh * b], [x + hh * u, y + hh * v], [x + hh * a, y + hh * v]]);
  if (offhand === 'shield') {
    const cx = x - hh * 0.12, cy = y - hh * 0.3, k = hh * (tier >= 3 ? 1.08 : 0.96), S = (v: number) => soft([[cx - k * 0.56 * v, cy - k * 0.62 * v, 1], [cx, cy - k * 0.72 * v], [cx + k * 0.56 * v, cy - k * 0.62 * v, 1], [cx + k * 0.52 * v, cy + k * 0.12 * v], [cx, cy + k * 0.86 * v, 1], [cx - k * 0.52 * v, cy + k * 0.12 * v]]);
    P.fill(S(1), tier >= 2 ? c.accent : c.metal, { t: 0.6, r: 5, c: 0.8 });
    const g = P.fill(S(0.82), c.main, { t: 0.56, r: 12 });
    P.tint(area(a => a > cx), -0.14, g);
    P.fill(spark(cx, cy - k * 0.02, k * (tier >= 2 ? 0.42 : 0.28)), tier >= 2 ? c.accent : c.metal, { t: 0.72, r: 3, noLine: !fine });
    if (tier >= 3 && age > 1) P.fill(ellipse(cx, cy - k * 0.02, k * 0.1), c.glow, { t: 0.72, r: 3 });
    return;
  }
  if (item === 'tome') {
    P.fill(quad(-0.36, -0.82, 0.5, 0.2), page, { t: 0.6, r: 3 });
    const g = P.fill(quad(-0.44, -0.86, 0.4, 0.14), rampOf(p.secondary), { t: 0.6, r: 5 });
    P.tint(quad(-0.44, -0.86, -0.32, 0.14), -0.24, g);
    if (tier >= 2) { P.fill(spark(x + hh * 0.04, y - hh * 0.38, P.atLeast(hh * 0.26, 1.4)), gold, { t: 0.7, r: 2, noLine: !fine }); if (age > 1) for (const b of [-0.86, 0]) P.fill(quad(0.26, b, 0.42, b + 0.15), gold, { t: 0.62, r: 2 }); }
    if (tier >= 3 && way !== 'up') for (const [a, b, r] of [[-0.1, -1.12, 0.15], [0.26, -1.36, 0.11], [-0.32, -1.5, 0.1]]) P.fill(spark(x + hh * a, y + hh * b, P.atLeast(hh * r, 1.2)), rampOf(p.fx, 'glow'), { t: 0.8, r: 2, noLine: true });
    hold();
  }
  if (item === 'scroll') {
    const g = P.fill(quad(-0.4, -0.86, 0.4, 0.2), page, { t: 0.62, r: 5 });
    for (let k = 0; k < (age === 1 ? 2 : 5); k++) P.tint(quad(-0.26, -0.66 + k * (age === 1 ? 0.3 : 0.14), k % 2 ? 0.14 : 0.26, -0.66 + k * (age === 1 ? 0.3 : 0.14) + 0.05 + 0.2 / hh), -0.36, g);
    for (const b of [-0.88, 0.2]) P.fill(limb([x - hh * 0.5, y + hh * b, P.atLeast(hh * 0.09, 0.7)], [x + hh * 0.5, y + hh * b, P.atLeast(hh * 0.09, 0.7)]), c.wood, { t: 0.56, r: 3 });
    if (tier >= 2 && age > 1) for (const b of [-0.88, 0.2]) for (const d of [-1, 1]) P.fill(ellipse(x + d * hh * 0.55, y + hh * b, hh * 0.09), gold, { t: 0.64, r: 3 });
    if (tier >= 3) P.fill(ellipse(x + hh * 0.22, y - hh * 0.02, P.atLeast(hh * 0.1, 0.8)), rampOf('#c92a2a'), { t: 0.6, r: 3 });
    hold();
  }
  if (item === 'flask' && tier >= 2) { drawFlask(P, x, y + hh * 0.02, hh * 0.3, rampOf(p.accent, 'glow'), age); hold(); }
}

/** Alaúde e binóculo, na frente do peito */
export function drawFrontItem({ P, X, S, hh, sw, waist, age, fine, tier, spec, c, right }: Rig) {
  const { item, itemPalette } = spec.look, p = itemPalette ?? spec.palette, gold = rampOf(p.accent, 'metal');
  if (item === 'binoculars') {
    const y = S + hh * 0.86;
    for (const d of [-1, 1]) P.fill(limb([X + d * hh * 0.3, S + hh * 0.02, P.atLeast(hh * 0.035, 0.4)], [X + d * hh * 0.2, y, P.atLeast(hh * 0.035, 0.4)]), c.leather, { t: 0.4, r: 2, noLine: age < 2 });
    P.fill(limb([X - hh * 0.14, y + hh * 0.1, hh * 0.09], [X + hh * 0.14, y + hh * 0.1, hh * 0.09]), c.dark, { t: 0.55, r: 3 });
    for (const d of [-1, 1]) {
      P.fill(soft([[X + d * hh * 0.1, y - hh * 0.12, 1], [X + d * hh * 0.28, y - hh * 0.12, 1], [X + d * hh * 0.38, y + hh * 0.34, 1], [X + d * hh * 0.04, y + hh * 0.34, 1]]), c.dark, { t: 0.5, r: 5, c: 0.8 });
      P.fill(ellipse(X + d * hh * 0.21, y + hh * 0.35, hh * 0.18, hh * 0.12), tier >= 3 ? gold : c.metal, { t: 0.56, r: 3 });
      P.fill(ellipse(X + d * hh * 0.21, y + hh * 0.36, hh * 0.115, hh * 0.075), rampOf(tier >= 2 ? p.fx : '#a5d8ff', 'glow'), { t: 0.66, r: 3, noLine: true });
    }
  }
  if (item === 'lute') {
    const bx = X - hh * 0.3, by = waist + hh * 0.22, raised = right.way === 'raise', nx = raised ? X + sw + hh * 0.5 : right.x, ny = raised ? S + hh * 0.3 : right.y - hh * 0.1, ux = nx - bx, uy = ny - by, L = Math.hypot(ux, uy), k = (hh * 0.42) / L, neck = P.atLeast(hh * 0.085, 0.7);
    P.fill(limb([X - sw * 0.7, S + hh * 0.05, P.atLeast(hh * 0.05, 0.5)], [bx + ux * 0.62, by + uy * 0.62, P.atLeast(hh * 0.05, 0.5)]), c.leather, { t: 0.42, r: 2, noLine: age < 2 });
    P.fill(limb([bx, by, neck], [nx + ux * k, ny + uy * k, neck]), rampOf('#5a3018'), { t: 0.5, r: 3 });
    P.fill(limb([nx + ux * k, ny + uy * k, neck * 1.3], [nx + ux * k * 1.5 - hh * 0.05, ny + uy * k * 1.5 - hh * 0.16, neck]), rampOf('#5a3018'), { t: 0.6, r: 3 });
    const g = P.fill(soft([[bx - hh * 0.62, by + hh * 0.22], [bx - hh * 0.5, by - hh * 0.3], [bx, by - hh * 0.4], [bx + hh * 0.52, by - hh * 0.26], [bx + hh * 0.36, by + hh * 0.22], [bx, by + hh * 0.52], [bx - hh * 0.4, by + hh * 0.52]]), rampOf('#b9773a'), { t: 0.58, r: 9 });
    P.fill(ellipse(bx - hh * 0.02, by, hh * 0.15), rampOf('#2b160b'), { t: 0.4, r: 3 });
    if (tier >= 2) P.fill(clip(ellipse(bx - hh * 0.02, by, hh * 0.21), (a, b) => Math.hypot(a - bx + hh * 0.02, b - by) > hh * 0.15), gold, { t: 0.62, r: 2, noLine: !fine });
    if (fine) for (const q of [-1, 0, 1]) P.fill(limb([bx - ux * 0.16 - uy / L * q * 2, by - uy * 0.16 + ux / L * q * 2, 0.35], [nx - uy / L * q * 1.4, ny + ux / L * q * 1.4, 0.35]), rampOf('#f4ead0'), { t: 0.7, r: 1, noLine: true });
    P.tint(area((_, b) => b > by + hh * 0.3), -0.1, g);
  }
}
