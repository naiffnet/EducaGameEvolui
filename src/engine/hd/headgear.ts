import type { ArtAge } from '../ArtAge';
import type { Headgear, HeroPalette } from '../HeroCatalog';
import { rampOf, rgb, type PixelForge } from './PixelForge';
import { area, clip, ellipse, lock, poly, soft, spark, type Pt } from './shapes';

/** Chapéus, capuz, elmos e enfeites de cabeça. O herói usa o dele ou o que comprou na loja. */

interface HeadSpot { age: ArtAge; tier: number; x: number; cy: number; hh: number }

export function drawHeadgear(P: PixelForge, kind: Headgear, p: HeroPalette, { age, tier, x: X, cy, hh }: HeadSpot) {
  const fine = age >= 3, H = (a: number, b: number, corner?: 1): Pt => (corner ? [X + a * hh, cy + b * hh, 1] : [X + a * hh, cy + b * hh]);
  const at = (a: number, b: number): [number, number] => [X + a * hh, cy + b * hh];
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
    case 'hood': {
      // Capuz aberto no rosto, com borda
      const open = (x: number, y: number) => ((x - X) / (hh * 0.43)) ** 2 + (Math.min(0, y - cy - hh * 0.06) / (hh * 0.5)) ** 2 - Math.max(0, y - cy - hh * 0.3) / (hh * 2);
      const s = soft([H(-0.6, 0.62, 1), H(-0.66, 0), H(-0.5, -0.5), H(-0.12, -0.78), H(0.2, -0.76), H(0.52, -0.48), H(0.66, 0), H(0.6, 0.62, 1), H(0.3, 0.74), H(0, 0.86), H(-0.3, 0.74)]);
      const g = P.fill(clip(s, (x, y) => open(x, y) > 1), cloth, { t: 0.54, r: 9, c: 0.7 });
      if (age > 1) { P.tint(lock(H(0.52, 0.5), H(0.3, -0.56), hh * 0.07, hh * 0.05), -0.2, g); P.tint(lock(H(-0.5, 0.56), H(-0.52, -0.2), hh * 0.05, 1), -0.16, g); }
      if (fine) { P.tint(lock(H(-0.4, -0.5), H(0.1, -0.7), hh * 0.04, -1), 0.2, g); P.tint(lock(H(-0.2, 0.76), H(-0.46, 0.4), hh * 0.05, 1), -0.2, g); P.tint(lock(H(0.2, 0.76), H(0.46, 0.4), hh * 0.05, -1), -0.2, g); }
      const k = P.atLeast(hh * 0.09, 0.8) / (hh * 0.43);
      P.fill(clip(s, (x, y) => { const o = open(x, y); return o > 1 && o < (1 + k) ** 2; }), tier >= 2 ? gold : rampOf(p.secondary), { t: 0.56, r: 3, noLine: age < 2 });
      if (tier >= 3 && age > 1) P.fill(ellipse(...at(0, -0.6), hh * 0.085), glow, { t: 0.7, r: 3 });
      break;
    }
    case 'helm':
    case 'crestedHelm': {
      if (kind === 'crestedHelm') {
        const c = P.fill(soft([H(-0.3, -0.56), H(-0.42, -0.86), H(-0.1, -1.12), H(0.34, -1.08), H(0.66, -0.72), H(0.72, -0.16, 1), H(0.5, -0.3), H(0.3, -0.62)]), gold, { t: 0.5, r: 7 });
        for (const [a, b, u, v] of age > 1 ? [[-0.18, -0.6, -0.24, -0.98], [0.04, -0.62, 0.1, -1.1], [0.26, -0.58, 0.44, -0.96], [0.42, -0.42, 0.64, -0.62]] : []) P.tint(lock(H(a, b), H(u, v), hh * 0.05, 1), -0.24, c);
      } else if (tier >= 2) {
        for (const [a, b, k] of [[0.42, -1.12, 0.12], [0.2, -1.2, 0.13], [-0.02, -1.1, 0.12]]) P.fill(lock(H(0.02, -0.6), H(a, b), hh * k, hh * 0.08), gold, { t: 0.6, r: 4, noLine: age < 2 });
      }
      const inFace = (x: number, y: number) => Math.abs(x - X) < hh * (0.36 + Math.max(0, 0.1 - (y - cy) / hh) * 0.1) && y > cy - hh * 0.15;
      const g = P.fill(clip(soft([H(-0.52, 0.4, 1), H(-0.56, -0.1), H(-0.44, -0.5), H(0, -0.72), H(0.44, -0.5), H(0.56, -0.1), H(0.52, 0.4, 1), H(0.3, 0.44), H(-0.3, 0.44)]), (x, y) => !inFace(x, y)), metal, { t: 0.56, r: 9, c: 0.9 });
      P.tint(area(x => x > X + hh * 0.3), -0.14, g);
      const brow = tier >= 2 ? gold : metal;
      P.fill(soft([H(-0.55, -0.24, 1), H(0, -0.32), H(0.55, -0.24, 1), H(0.55, -0.1, 1), H(0, -0.16), H(-0.55, -0.1, 1)]), brow, { t: 0.58, r: 3 });
      P.fill(soft([H(-0.05, -0.7), H(0.05, -0.7), H(0.07, -0.28), H(-0.07, -0.28)]), brow, { t: 0.62, r: 3, noLine: age < 2 });
      if (tier >= 3 && age > 1) P.fill(ellipse(...at(0, -0.24), hh * 0.08), glow, { t: 0.7, r: 3 });
      if (fine) for (const d of [-1, 1]) P.fill(ellipse(...at(d * 0.45, 0.02), hh * 0.035), gold, { t: 0.7, r: 2 });
      break;
    }
    case 'headband': {
      const band = P.atLeast(hh * 0.07, 0.6), mid = (x: number) => cy - hh * (0.2 + 0.07 * (1 - ((x - X) / hh / 0.48) ** 2));
      if (tier >= 2) for (const [a, b] of [[0.86, 0.28], [0.78, 0.02]]) P.fill(lock(H(0.44, -0.2), H(a, b), hh * 0.09, hh * 0.05), gold, { t: 0.46, r: 3 });
      P.fill(clip(ellipse(X, cy - hh * 0.1, hh * 0.49, hh * 0.5), (x, y) => Math.abs(y - mid(x)) < band), gold, { t: 0.6, r: 3 });
      if (tier >= 3 && age > 1) P.fill(ellipse(...at(0, -0.27), hh * 0.09), metal, { t: 0.7, r: 3 });
      break;
    }
    case 'tricorn': {
      const felt = rampOf(p.secondary);
      const crown = P.fill(soft([H(-0.42, -0.3, 1), H(-0.36, -0.66), H(0, -0.82), H(0.36, -0.66), H(0.42, -0.3, 1)]), felt, { t: 0.4, r: 8 });
      P.tint(area(x => x > X + hh * 0.16), -0.12, crown);
      if (tier >= 3) for (const [a, b, k] of [[0.98, -1.12, 0.13], [0.84, -0.98, 0.1]]) P.fill(lock(H(0.32, -0.44), H(a, b), hh * k, -hh * 0.14), rampOf(p.fx), { t: 0.62, r: 4 });
      const brim = soft([H(-0.98, -0.52, 1), H(-0.5, -0.5), H(0, -0.62), H(0.5, -0.5), H(0.98, -0.52, 1), H(0.72, -0.2), H(0.36, -0.14), H(0, -0.2), H(-0.36, -0.14), H(-0.72, -0.2)]);
      const g = P.fill(brim, felt, { t: 0.56, r: 6, c: 0.8 });
      if (age > 1) P.tint(lock(H(-0.6, -0.2), H(0.6, -0.2), hh * 0.05, 1), -0.2, g);
      if (tier >= 2) P.fill(clip(brim, (x, y) => !brim.row(y - P.atLeast(hh * 0.07, 0.7))?.(x)), gold, { t: 0.6, r: 2, noLine: age < 2 });
      P.fill(ellipse(...at(-0.02, -0.38), P.atLeast(hh * 0.1, 0.8)), gold, { t: 0.68, r: 3 });
      break;
    }
    case 'featheredHat': {
      const plume = tier >= 3 ? rampOf(p.fx) : rampOf('#eef0f4');
      P.fill(soft([H(-0.92, -0.2), H(-0.5, -0.36), H(0, -0.4), H(0.5, -0.38), H(0.94, -0.3), H(0.6, -0.14), H(0, -0.12), H(-0.6, -0.1)]), cloth, { t: 0.42, r: 5, c: 0.8 });
      const c = P.fill(soft([H(-0.46, -0.28, 1), H(-0.5, -0.62), H(-0.2, -0.88), H(0.24, -0.84), H(0.5, -0.58), H(0.46, -0.3, 1), H(0, -0.22)]), cloth, { t: 0.56, r: 9 });
      if (age > 1) { P.tint(lock(H(-0.3, -0.4), H(0.1, -0.8), hh * 0.06, hh * 0.05), -0.2, c); P.tint(area(x => x > X + hh * 0.22), -0.12, c); }
      P.fill(soft([H(-0.48, -0.4, 1), H(0, -0.34), H(0.48, -0.42, 1), H(0.47, -0.28, 1), H(0, -0.2), H(-0.47, -0.26, 1)]), gold, { t: 0.58, r: 3 });
      const g = P.fill(soft([H(0.28, -0.36, 1), H(0.36, -0.8), H(0.68, -1.16), H(1.06, -1.2, 1), H(0.98, -0.86), H(0.66, -0.52)]), plume, { t: 0.62, r: 6 });
      if (age > 1) { P.tint(lock(H(0.3, -0.38), H(1, -1.16), hh * 0.03, -hh * 0.08), -0.34, g); if (fine) for (const k of [0.3, 0.5, 0.7]) P.tint(lock(H(0.3 + k * 0.62, -0.42 - k * 0.72), H(0.52 + k * 0.6, -0.42 - k * 0.52), hh * 0.025, 0), -0.24, g); }
      if (tier === 4) P.fill(ellipse(...at(0.34, -0.36), hh * 0.08), glow, { t: 0.7, r: 3 });
      break;
    }
    case 'jesterHat': {
      const other = rampOf(p.secondary);
      for (const [d, r] of [[1, other], [-1, cloth]] as const) {
        const c = P.fill(soft([H(d * 0.02, -0.24, 1), H(0, -0.62), H(d * 0.36, -0.94), H(d * 0.8, -0.86), H(d * 1, -0.44, 1), H(d * 0.76, -0.54), H(d * 0.54, -0.44), H(d * 0.5, -0.16, 1)]), r, { t: d < 0 ? 0.58 : 0.5, r: 8 });
        if (age > 1) P.tint(lock(H(d * 0.4, -0.36), H(d * 0.6, -0.86), hh * 0.06, d * 2), -0.2, c);
        P.fill(ellipse(...at(d * 1, -0.38), P.atLeast(hh * 0.11, 0.9)), gold, { t: 0.66, r: 4 });
      }
      P.fill(soft([H(-0.52, -0.3, 1), H(0, -0.36), H(0.52, -0.3, 1), H(0.51, -0.14, 1), H(0, -0.2), H(-0.51, -0.14, 1)]), tier >= 2 ? gold : other, { t: 0.58, r: 3 });
      if (tier >= 3 && age > 1) P.fill(spark(...at(0, -0.62), hh * 0.15), gold, { t: 0.8, r: 2, noLine: !fine });
      break;
    }
    default:
      break;
  }
}
