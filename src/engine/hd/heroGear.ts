import type { ArtAge } from '../ArtAge';
import type { Headgear, HeldItem, HeroPalette } from '../HeroCatalog';
import { rampOf, rgb, type Finish, type PixelForge } from './PixelForge';
import { area, clip, ellipse, limb, lock, poly, soft, spark, type Pt } from './shapes';

/** Chapéus e objetos de mão em alta definição. O herói usa os dele ou os que comprou na loja. */

interface HeadSpot { age: ArtAge; tier: number; x: number; cy: number; hh: number }

export function drawHeadgear(P: PixelForge, kind: Headgear, p: HeroPalette, { age, tier, x: X, cy, hh }: HeadSpot) {
  const fine = age >= 3, H = (a: number, b: number, corner?: 1): Pt => (corner ? [X + a * hh, cy + b * hh, 1] : [X + a * hh, cy + b * hh]);
  const gold = rampOf(p.accent, 'metal'), metal = rampOf(p.metal, 'metal'), glow = rampOf(p.fx, 'glow'), cloth = rampOf(p.primary);
  switch (kind) {
    case 'pointedHat': {
      const B = -0.27, trim = tier >= 2 ? gold : rampOf(p.secondary);
      const brim = P.fill(soft([H(-0.98, B + 0.1), H(-0.6, B - 0.1), H(0, B - 0.16), H(0.6, B - 0.12), H(0.98, B + 0.04), H(0.6, B + 0.1), H(0, B + 0.13), H(-0.6, B + 0.14)]), cloth, { t: 0.42, r: 5, c: 0.8 });
      P.tint(area((_, y) => y > cy + hh * (B + 0.05)), -0.16, brim);
      const cone = soft([H(-0.52, B - 0.04, 1), H(-0.4, B - 0.42), H(-0.2, B - 0.86), H(0.08, B - 1.16), H(0.4, B - 1.2), H(0.66, B - 0.98, 1), H(0.4, B - 0.96), H(0.36, B - 0.62), H(0.46, B - 0.3), H(0.53, B - 0.05, 1), H(0, B + 0.06)]);
      const c = P.fill(cone, cloth, { t: 0.55, r: 11, c: 0.7 });
      P.tint(poly([H(0.16, B + 0.1), H(0.12, B - 0.5), H(0.2, B - 1), H(0.8, B - 1.3), H(0.8, B + 0.1)]), -0.14, c);
      if (age > 1) { P.tint(lock(H(-0.3, B - 0.5), H(0.22, B - 0.72), hh * 0.06, -hh * 0.05), -0.2, c); P.tint(lock(H(0.4, B - 0.7), H(-0.02, B - 0.98), hh * 0.05, hh * 0.04), -0.2, c); }
      if (fine) { P.tint(lock(H(-0.4, B - 0.2), H(-0.1, B - 0.9), hh * 0.05, -hh * 0.03), 0.18, c); P.tint(lock(H(0.36, B - 0.3), H(0.02, B - 0.52), hh * 0.035, hh * 0.02), -0.18, c); }
      P.fill(clip(cone, (x, y) => y > cy + hh * (B - 0.2) - ((x - X) / hh) ** 2 * 0.3 * hh), trim, { t: 0.58, r: 5, c: 0.3 });
      if (tier >= 2) {
        const [sx, sy] = H(-0.02, B - 0.4);
        if (age === 1) { P.px(P.col(sx), P.rowOf(sy), rgb(p.accent)); P.px(P.col(sx), P.rowOf(sy) - 1, gold[4]); } else P.fill(spark(sx, sy, hh * 0.17), gold, { t: 0.8, r: 2, c: 0.3, noLine: !fine });
      }
      if (tier === 4) { const [bx, by] = H(0.68, B - 0.94); P.fill(ellipse(bx, by, hh * 0.1), glow, { t: 0.7, r: 3 }); }
      break;
    }
    case 'crown': {
      const y = -0.36, tip = -0.74;
      const c = P.fill(poly([H(-0.45, y + 0.12), H(-0.5, tip + 0.08), H(-0.27, y - 0.12), H(-0.2, tip), H(0, y - 0.16), H(0.2, tip), H(0.27, y - 0.12), H(0.5, tip + 0.08), H(0.45, y + 0.12), H(0.22, y + 0.18), H(0, y + 0.2), H(-0.22, y + 0.18)]), metal, { t: 0.6, r: 5, c: 0.6 });
      if (fine) P.tint(area((x, yy) => Math.abs(yy - cy - hh * (y + 0.02) - (1 - ((x - X) / hh / 0.5) ** 2) * hh * 0.07) < 0.7), -0.35, c);
      for (const a of age > 1 ? [-0.27, 0, 0.27] : [0]) { const [gx, gy] = H(a, y + 0.06); P.fill(ellipse(gx, gy, P.atLeast(hh * (a ? 0.06 : 0.09), 0.8)), glow, { t: 0.65, r: 3, noLine: !fine }); }
      if (tier >= 2 && age > 1) for (const a of [-0.5, -0.2, 0.2, 0.5]) { const [gx, gy] = H(a, a * a > 0.1 ? tip + 0.05 : tip - 0.03); P.fill(ellipse(gx, gy, hh * 0.055), gold, { t: 0.75, r: 2 }); }
      break;
    }
    case 'leafCrown': {
      const leaves = rampOf(p.primary), tips = rampOf(p.fx);
      for (let k = -4; k <= 4; k++) {
        const a = k * 0.115, y = -0.3 - (1 - (k / 4.4) ** 2) * 0.12, up = k % 2 ? 0.2 : 0.14;
        P.fill(lock(H(a, y + 0.05), H(a + k * 0.03 + 0.05, y - up), hh * 0.075, hh * 0.02 * Math.sign(k || 1)), k % 2 ? tips : leaves, { t: 0.56, r: 3, noLine: age < 2 });
      }
      for (const a of tier >= 2 ? [-0.24, 0.02, 0.27] : [0.02]) { const [bx, by] = H(a, -0.36); P.fill(ellipse(bx, by, P.atLeast(hh * 0.065, 0.8)), gold, { t: 0.65, r: 3, noLine: !fine }); }
      break;
    }
    case 'goggles': {
      P.fill(soft([H(-0.5, -0.24), H(0, -0.36), H(0.5, -0.24), H(0.49, -0.12), H(0, -0.23), H(-0.49, -0.12)]), rampOf('#5c3a24'), { t: 0.45, r: 3 });
      for (const d of [-1, 1]) {
        const [gx, gy] = H(d * 0.21, -0.29);
        P.fill(ellipse(gx, gy, hh * 0.19, hh * 0.17), metal, { t: 0.55, r: 4 });
        const lens = P.fill(ellipse(gx, gy, hh * 0.125, hh * 0.11), glow, { t: 0.5, r: 4 });
        if (age > 1) P.tint(poly([[gx - hh * 0.1, gy + hh * 0.02], [gx - hh * 0.01, gy - hh * 0.1], [gx + hh * 0.03, gy - hh * 0.08], [gx - hh * 0.06, gy + hh * 0.06]]), 0.4, lens);
      }
      break;
    }
    default:
      break;
  }
}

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
    default:
      return undefined;
  }
}
