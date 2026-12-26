import type { Companion } from '../HeroCatalog';
import { rampOf, type Ramp } from './PixelForge';
import { STEP, type Rig } from './rig';
import { area, ellipse, limb, lock, poly, soft } from './shapes';

/** Bichos e o drone que acompanham o herói */

export function drawCompanion({ ...rig }: Rig, kind: Companion) {
  // O herói pula; o companheiro fica onde está
  rig.G += rig.pose.jump * STEP;
  if (kind === 'wolf') drawSitting(rig, 212, 92, rampOf('#7f8794'), rampOf('#e3e6ea'));
  if (kind === 'fox') drawSitting(rig, 216, 78, rampOf('#e07a1f'), rampOf('#fbf1e4'));
  if (kind === 'hawk') drawHawk(rig);
  if (kind === 'drone') drawDrone(rig);
}

/** Lobo ou raposa sentados, de frente */
function drawSitting({ P, G, age, fine }: Rig, x: number, s: number, coat: Ramp, light: Ramp) {
  const at = (a: number, b: number): [number, number] => [x + a * s, G - b * s], dark = rampOf('#1c1a26');
  P.fill(lock(at(0.16, 0.08), at(0.34, 0.56), s * 0.13, s * 0.12), coat, { t: 0.42, r: 6 });
  P.fill(soft([at(-0.2, 0.55), at(0, 0.64), at(0.2, 0.55), at(0.31, 0.16), at(0.27, 0), at(-0.27, 0), at(-0.31, 0.16)]), coat, { t: 0.5, r: 11 });
  const chest = P.fill(soft([at(-0.15, 0.56), at(0.15, 0.56), at(0.12, 0.3), at(0, 0.17), at(-0.12, 0.3)]), light, { t: 0.62, r: 6, noLine: true });
  if (fine) for (const a of [-0.06, 0, 0.06]) P.tint(lock(at(a, 0.24), at(a * 1.4, 0.44), s * 0.02, 1), -0.2, chest);
  for (const d of [-1, 1]) { P.fill(limb([...at(d * 0.1, 0.34), s * 0.07], [...at(d * 0.1, 0.05), s * 0.06]), coat, { t: 0.56, r: 4 }); P.fill(ellipse(...at(d * 0.11, 0.035), s * 0.085, s * 0.045), light, { t: 0.6, r: 3 }); }
  for (const d of [-1, 1]) { P.fill(poly([at(d * 0.06, 0.88), at(d * 0.23, 1.08), at(d * 0.25, 0.8)]), coat, { t: 0.5, r: 4 }); if (age > 1) P.fill(poly([at(d * 0.13, 0.88), at(d * 0.21, 1), at(d * 0.21, 0.86)]), dark, { t: 0.6, r: 2, noLine: true }); }
  const head = P.fill(soft([at(-0.23, 0.82), at(0, 0.93), at(0.23, 0.82), at(0.25, 0.68), at(0.1, 0.55), at(0, 0.5), at(-0.1, 0.55), at(-0.25, 0.68)]), coat, { t: 0.6, r: 8 });
  P.tint(area(a => a > x + s * 0.12), -0.12, head);
  for (const d of [-1, 1]) P.fill(soft([at(d * 0.03, 0.66), at(d * 0.14, 0.7), at(d * 0.22, 0.65), at(d * 0.1, 0.55), at(0, 0.51)]), light, { t: 0.66, r: 4, noLine: true });
  P.fill(ellipse(...at(0, 0.6), P.atLeast(s * 0.045, 0.7), P.atLeast(s * 0.032, 0.6)), dark, { t: 0.4, r: 2, noLine: true });
  for (const d of [-1, 1]) { P.fill(ellipse(...at(d * 0.1, 0.735), P.atLeast(s * 0.03, 0.55), P.atLeast(s * 0.035, 0.6)), dark, { t: 0.2, r: 2, c: 0.1, noLine: true }); if (fine) P.px(P.col(x + d * s * 0.1), P.rowOf(G - s * 0.75), [255, 255, 255]); }
}

function drawHawk({ P, G, age, fine, frame }: Rig) {
  const x = 24, y = G - 236, s = 30, up = frame === undefined || frame % 4 < 2, brown = rampOf('#8a5a2e'), cream = rampOf('#f1e3c6'), dark = rampOf('#1c1a26');
  P.fill(poly([[x - s * 0.12, y + s * 0.4], [x + s * 0.12, y + s * 0.4], [x + s * 0.3, y + s * 1.05], [x - s * 0.3, y + s * 1.05]]), brown, { t: 0.4, r: 3 });
  for (const d of [-1, 1]) for (let k = 4; k >= 0; k--) {
    const a = (up ? -0.95 : 0.1) + k * 0.24, L = s * (1.45 - k * 0.15);
    P.fill(lock([x + d * s * 0.12, y], [x + d * Math.cos(a) * L, y + Math.sin(a) * L], s * 0.2, -d * s * 0.1), brown, { t: 0.6 - k * 0.06, r: 4, noLine: age < 2 });
  }
  P.fill(ellipse(x, y + s * 0.12, s * 0.27, s * 0.44), brown, { t: 0.56, r: 6 });
  const belly = P.fill(ellipse(x, y + s * 0.2, s * 0.17, s * 0.32), cream, { t: 0.6, r: 4, noLine: true });
  if (fine) for (const k of [0, 0.16, 0.32]) P.tint(area((_, yy) => Math.abs(yy - y - s * k) < 0.8), -0.3, belly);
  P.fill(ellipse(x, y - s * 0.4, s * 0.21), brown, { t: 0.64, r: 5 });
  P.fill(poly([[x - s * 0.08, y - s * 0.4], [x + s * 0.08, y - s * 0.4], [x, y - s * 0.18]]), rampOf('#f2b21b', 'metal'), { t: 0.65, r: 2, noLine: age < 2 });
  if (age > 1) for (const d of [-1, 1]) P.fill(ellipse(x + d * s * 0.1, y - s * 0.46, P.atLeast(1.6, 0.55)), dark, { t: 0.2, r: 2, c: 0.1, noLine: true });
}

function drawDrone({ P, G, age, frame, c }: Rig) {
  const x = 24, y = G - 232, spin = frame === undefined || frame % 2 === 0 ? 1 : 0.55;
  for (const d of [-1, 1]) {
    P.fill(limb([x, y, 2.4], [x + d * 22, y - 9, 2]), c.metal, { t: 0.4, r: 3 });
    P.fill(ellipse(x + d * 23, y - 14, 17 * spin, P.atLeast(2.2, 0.6)), c.metal, { t: 0.72, r: 2 });
    P.fill(limb([x + d * 9, y + 8, 1.6], [x + d * 13, y + 17, 1.6]), c.dark, { t: 0.5, r: 2, noLine: age < 2 });
  }
  P.fill(ellipse(x, y, 16, 12), c.metal, { t: 0.6, r: 9, c: 0.8 });
  P.fill(ellipse(x, y + 1, 7.5), c.dark, { t: 0.4, r: 4 });
  P.fill(ellipse(x, y + 1, 4.6), c.glow, { t: 0.65, r: 3 });
}

/** Mochila com saco de dormir, vista atrás dos ombros */
export function drawBackpack({ P, X, S, hh, sw, waist, age, c }: Rig) {
  const w = sw + hh * 0.2;
  P.fill(soft([[X - w, S + hh * 0.1], [X + w, S + hh * 0.1], [X + w * 1.02, waist + hh * 0.2], [X - w * 1.02, waist + hh * 0.2]]), c.second, { t: 0.44, r: 9 });
  const roll = P.fill(limb([X - w * 0.92, S - hh * 0.16, hh * 0.2], [X + w * 0.92, S - hh * 0.16, hh * 0.2]), c.accent, { t: 0.5, r: 7 });
  if (age > 1) for (const d of [-1, 1]) P.tint(area(x => Math.abs(x - X - d * w * 0.72) < hh * 0.06), -0.35, roll);
}

export function drawStraps({ P, X, S, hh, sw, waist, c }: Rig) {
  for (const d of [-1, 1]) P.fill(soft([[X + d * sw * 0.44, S - 1, 1], [X + d * sw * 0.68, S - 1, 1], [X + d * sw * 0.72, S + hh * 0.7], [X + d * hh * 0.52, waist - hh * 0.1, 1], [X + d * hh * 0.42, waist - hh * 0.1, 1], [X + d * sw * 0.52, S + hh * 0.7]]), c.leather, { t: 0.56, r: 3 });
}
