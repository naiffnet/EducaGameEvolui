import type { Particle } from '../HeroCatalog';
import { type PixelForge, type Ramp, type Rgb } from './PixelForge';
import type { Rig } from './rig';
import { clip, ellipse, limb, lock, poly, soft, spark } from './shapes';

/** Símbolos bordados, partículas, asas e auréola */

export function drawMotif(P: PixelForge, kind: Particle, x: number, y: number, r: number, ramp: Ramp) {
  const o = { t: 0.75, r: 2, c: 0.2, noLine: true };
  switch (kind) {
    case 'flame': P.fill(soft([[x - r * 0.7, y + r * 0.4], [x - r * 0.3, y - r * 0.3], [x + r * 0.1, y - r * 1.2, 1], [x + r * 0.7, y + r * 0.2], [x, y + r]]), ramp, o); break;
    case 'leaf': P.fill(soft([[x - r * 0.8, y + r * 0.8, 1], [x - r * 0.5, y - r * 0.4], [x + r * 0.8, y - r * 0.9, 1], [x + r * 0.5, y + r * 0.4]]), ramp, o); break;
    case 'heart': P.fill(soft([[x, y + r, 1], [x - r, y - r * 0.1], [x - r * 0.5, y - r * 0.8], [x, y - r * 0.4, 1], [x + r * 0.5, y - r * 0.8], [x + r, y - r * 0.1]]), ramp, o); break;
    case 'bubble': P.fill(clip(ellipse(x, y, r * 0.8), (a, b) => r < 3 || Math.hypot(a - x, b - y) > r * 0.45), ramp, o); break;
    case 'note': P.fill(ellipse(x - r * 0.3, y + r * 0.6, r * 0.45, r * 0.35), ramp, o); P.fill(poly([[x, y - r], [x + r * 0.8, y - r * 0.5], [x + r * 0.8, y - r * 0.1], [x + r * 0.25, y - r * 0.4], [x + r * 0.25, y + r * 0.6], [x, y + r * 0.6]]), ramp, o); break;
    default: P.fill(spark(x, y, r), ramp, o);
  }
}

const SPOTS: [number, number][] = [[36, 118], [214, 128], [30, 214], [222, 236], [54, 60], [150, 40]];
/** L claro, C cor, A cor de apoio */
const STAMPS: Partial<Record<Particle, string[]>> = {
  flame: ['..A..', '.AC..', '.ACA.', 'ACLCA', 'ACLCA', '.ACA.'],
  leaf: ['...CC', '.CCLC', 'CCLC.', 'CLCC.', 'A....'],
  heart: ['.C.C.', 'CLCCC', 'CCCCC', '.CCC.', '..C..'],
  note: ['..CC.', '..C.C', '..C..', 'CCC..', 'CLC..'],
  bubble: ['.CCC.', 'CL..C', 'C...C', 'C...C', '.CCC.'],
  gear: ['C.C.C', '.CCC.', 'CC.CC', '.CCC.', 'C.C.C'],
};

export function drawParticles({ P, age, tier, fine, frame, spec, c }: Rig) {
  const R0 = [1, 1, 3, 5][age - 1], stamp = STAMPS[spec.look.particle], big = [1, 1, 1, 2][age - 1];
  const colors: Record<string, Rgb> = { L: c.glow[4], C: c.glow[2], A: c.glow[1] };
  SPOTS.slice(0, tier === 4 ? 6 : tier === 3 ? 2 : 0).forEach(([x, y], i) => {
    if (frame !== undefined && (frame + i) % 4 >= 2) return;
    // O lobo e a raposa ficam neste canto
    if (i === 3 && (spec.look.companion === 'wolf' || spec.look.companion === 'fox')) return;
    const cx = P.col(x), cy = P.rowOf(y), R = R0 - (fine && i % 2 ? 1 : 0);
    if (stamp) P.stamp(big === 1 ? stamp : stamp.flatMap(r => { const w = [...r].map(ch => ch.repeat(big)).join(''); return Array<string>(big).fill(w); }), cx - 2 * big, cy - 2 * big, colors);
    else for (let k = -R; k <= R; k++) { const v = Math.abs(k) > R / 2 ? c.glow[2] : c.glow[4]; P.px(cx + k, cy, v); P.px(cx, cy + k, v); }
  });
}

/** Asas de luz: um leque de penas de cada lado */
export function drawWings({ P, X, S, hh, sw, age, c }: Rig) {
  for (const d of [-1, 1]) {
    const x = X + d * sw * 0.5, y = S + hh * 0.5;
    for (let k = 6; k >= 0; k--) {
      const a = -0.95 + k * 0.3, L = hh * (2.35 - k * 0.17);
      P.fill(lock([x, y + k * hh * 0.07], [x + d * Math.cos(a) * L, y + Math.sin(a) * L], hh * 0.3, -d * hh * 0.18), c.white, { t: 0.7 - k * 0.045, r: 5, noLine: age < 2 && k % 2 === 1 });
    }
    P.fill(limb([x, y, hh * 0.2], [x + d * hh * 0.7, y - hh * 0.75, hh * 0.16]), c.white, { t: 0.74, r: 6 });
  }
}

export function drawHalo({ P, X, T, hh }: Rig, ramp: Ramp) {
  const y = T - hh * 0.36, rx = hh * 0.5, ry = P.atLeast(hh * 0.17, 2), thick = P.atLeast(hh * 0.055, 1);
  P.fill(clip(ellipse(X, y, rx, ry), (a, b) => ((a - X) / (rx - thick * 1.4)) ** 2 + ((b - y) / (ry - thick)) ** 2 > 1), ramp, { t: 0.8, r: 2, c: 0.2 });
}
