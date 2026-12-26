import type { Hand, Rig } from './rig';
import { drawMotif } from './effects';
import { area, clip, ellipse, hem, limb, lock, poly, soft, type Pt } from './shapes';

/** Peças de tecido solto: capa, manto, túnica longa e mangas largas */

export function drawCape({ P, X, G, S, hh, sw, step, hip, waist, tier, fine, c }: Rig) {
  const f = soft([[X - sw * 0.7, S - 3, 1], [X + sw * 0.8, S - 2, 1], [X + sw * 1.2, hip], [X + sw * 1.35, G - hh * 0.4, 1], [X, G - hh * 0.6], [X - sw * 1.2, G - hh * 0.2, 1], [X - sw * 1.75 - step * 0.1, G - hh * 0.5], [X - sw * 2.45 - step * 0.2, G - hh * 0.42, 1], [X - sw * 1.9, hip + hh], [X - sw * 1.3, waist]]);
  const g = P.fill(f, c.cape, { t: 0.42, r: 16, c: 0.65 });
  for (const [a, b, w] of [[-1, -2.05, 0.1], [-0.8, -1.5, 0.1], [0.7, 1.15, 0.08]]) P.tint(lock([X + sw * b, G], [X + sw * a, S + hh * 0.6], hh * w * 1.5, 3), -0.2, g);
  if (fine) for (const [a, b] of [[-1.1, -2.25], [-0.9, -1.78]]) P.tint(lock([X + sw * b, G - 4], [X + sw * a, S + hh], hh * 0.08, 3), 0.2, g);
  if (tier === 4) P.fill(hem(f, P.atLeast(hh * 0.13)), c.accent, { t: 0.5, r: 3, c: 0.3, noLine: !fine });
}

export function drawNeck({ P, X, S, hh, chin, c }: Rig) {
  const g = P.fill(poly([[X - hh * 0.19, chin - hh * 0.2], [X + hh * 0.19, chin - hh * 0.2], [X + hh * 0.24, S], [X, S + hh * 0.3], [X - hh * 0.24, S]]), c.skin, { t: 0.44, r: 6 });
  P.tint(area((x, y) => y < chin + hh * 0.14 - (x - X) * 0.1), -0.24, g);
}

/** Manto da capa sobre os ombros */
export function drawMantle({ P, X, S, hh, sw, fine, c }: Rig) {
  const m = P.fill(soft([[X - hh * 0.2, S - hh * 0.2, 1], [X - sw * 0.72, S - hh * 0.1], [X - sw * 1.12, S + hh * 0.16], [X - sw * 1.18, S + hh * 0.5, 1], [X - sw * 0.6, S + hh * 0.42], [X, S + hh * 0.36, 1], [X + sw * 0.6, S + hh * 0.42], [X + sw * 1.16, S + hh * 0.48, 1], [X + sw * 1.1, S + hh * 0.14], [X + sw * 0.72, S - hh * 0.12], [X + hh * 0.2, S - hh * 0.2, 1], [X, S + hh * 0.24, 1]]), c.cape, { t: 0.6, r: 9, c: 0.7 });
  if (fine) for (const a of [-0.8, -0.45, 0.45, 0.8]) P.tint(lock([X + sw * a, S + hh * 0.5], [X + sw * a * 0.6, S - hh * 0.05], hh * 0.05, 1), -0.18, m);
}

export function drawBrooch({ P, X, S, hh, fine, c }: Rig) {
  P.fill(ellipse(X, S + hh * 0.38, hh * 0.13), c.accent, { t: 0.66, r: 4 });
  if (fine) P.fill(ellipse(X, S + hh * 0.38, hh * 0.065), c.glow, { t: 0.7, r: 2 });
}

/** Gola em V: tecido na 1ª evolução, dourada depois */
export function drawCollar({ P, X, S, hh, chin, tier, age, c }: Rig) {
  for (const d of [-1, 1]) P.fill(soft([[X + d * hh * 0.16, chin + hh * 0.02, 1], [X + d * hh * 0.36, chin + hh * 0.06, 1], [X + d * hh * 0.4, S], [X + d * hh * 0.08, S + hh * 0.42, 1], [X, S + hh * 0.3, 1], [X + d * hh * 0.22, S - hh * 0.04]]), tier >= 2 && age > 1 ? c.accent : c.main, { t: d < 0 ? 0.66 : 0.46, r: 4 });
}

/** Botas que aparecem sob a barra da túnica */
export function drawRobeBoots({ P, X, G, hh, step, pose, c }: Rig) {
  for (const d of [-1, 1]) {
    const x = X + hh * 0.34 * d + step * 0.26 * d, y = G - (pose.leg * d > 0 ? hh * 0.12 : 0) - (pose.jump ? hh * 0.06 : 0), out = d > 0 ? 0.43 : 0.22, back = d < 0 ? 0.43 : 0.22;
    const b = P.fill(soft([[x - hh * 0.22, y - hh * 0.5, 1], [x + hh * 0.22, y - hh * 0.5, 1], [x + hh * out, y - hh * 0.12], [x + hh * out, y, 1], [x - hh * back, y, 1], [x - hh * back, y - hh * 0.12]]), c.leather, { t: 0.45, r: 6 });
    P.tint(area((_, yy) => yy > y - hh * 0.07), -0.25, b);
  }
}

export function drawRobe({ P, X, G, S, hh, sw, step, hip, waist, tier, age, fine, spec, c }: Rig) {
  const sway = step * 0.12, trim = tier >= 2 ? c.accent : c.second;
  const shape = soft([[X - sw * 0.86, S - 1, 1], [X, S - hh * 0.1], [X + sw * 0.86, S - 1, 1], [X + sw * 0.8, S + hh * 0.8], [X + hh * 0.54, waist, 1], [X + hh * 0.72, hip + hh * 0.4], [X + hh * 0.98 + sway, G - hh * 0.62], [X + hh * 1.08 + sway, G - hh * 0.24, 1], [X + hh * 0.5 + sway, G - hh * 0.14], [X, G - hh * 0.2], [X - hh * 0.5 - sway, G - hh * 0.12], [X - hh * 1.08 - sway, G - hh * 0.22, 1], [X - hh * 0.96 - sway, G - hh * 0.62], [X - hh * 0.7, hip + hh * 0.4], [X - hh * 0.54, waist, 1], [X - sw * 0.8, S + hh * 0.8]]);
  const g = P.fill(shape, c.main, { t: 0.54, r: 15, c: 0.62 });
  P.tint(area((x, y) => x > X + hh * 0.28 + (y - S) * 0.07), -0.14, g);
  const fold = (bottom: number, waistAt: number, w: number, v: number, from = 0.1) => P.tint(lock([X + hh * bottom, G - hh * from], [X + hh * waistAt, waist + hh * 0.2], hh * w, 2), v, g);
  fold(-0.74, -0.32, 0.13, -0.22); fold(0.68, 0.3, 0.13, -0.22);
  if (age > 1) { fold(-0.34, -0.16, 0.1, -0.18); fold(0.36, 0.16, 0.09, -0.18); }
  if (fine) {
    fold(-0.54, -0.24, 0.055, 0.18, 0.2); fold(0.52, 0.23, 0.055, 0.18, 0.2); fold(-0.92, -0.38, 0.055, 0.18, 0.2);
    P.tint(lock([X - hh * 0.34, waist - 1], [X - sw * 0.5, S + hh * 0.6], hh * 0.06, 2), -0.18, g); P.tint(lock([X + hh * 0.32, waist - 1], [X + sw * 0.56, S + hh * 0.6], hh * 0.06, -2), -0.18, g);
  }
  P.fill(clip(hem(shape, P.atLeast(hh * 0.17, 1.2)), (_, y) => y > hip + hh), trim, { t: 0.55, r: 5, c: 0.25, noLine: age < 2 });
  if (tier >= 2) { const w = P.atLeast(hh * 0.075, 0.5); P.fill(clip(shape, (x, y) => y > S + hh * 0.25 && Math.abs(x - X) < w), c.accent, { t: 0.58, r: 3, noLine: !fine }); }
  if (tier >= 3) {
    // Bordados com o símbolo do herói
    const spots: Pt[] = [[-0.46, 1.1, 0.16], [0.5, 0.75, 0.13], [-0.36, 2, 0.12], [0.42, 1.75, 0.16], [0.74, 2.35, 0.1], [-0.72, 2.4, 0.13]];
    for (const [a, b, k] of spots.slice(0, [2, 4, 6, 6][age - 1])) {
      const x = X + hh * a, y = hip + b * (G - hip) / 3;
      if (age === 1) P.px(P.col(x), P.rowOf(y), c.accent[3]); else drawMotif(P, spec.look.particle, x, y, P.atLeast(hh * k!, 1.3), c.accent);
    }
  }
  // Faixa da cintura, com a ponta solta
  if (age > 1) {
    const e = P.fill(soft([[X - hh * 0.36, waist + hh * 0.1, 1], [X - hh * 0.14, waist + hh * 0.12, 1], [X - hh * 0.2, waist + hh * 0.95, 1], [X - hh * 0.34, waist + hh * 0.82], [X - hh * 0.46, waist + hh * 0.98, 1]]), c.second, { t: 0.62, r: 4 });
    if (fine) P.tint(lock([X - hh * 0.32, waist + hh * 0.9], [X - hh * 0.25, waist + hh * 0.1], hh * 0.04, 0), -0.2, e);
  }
  const sash = P.fill(soft([[X - hh * 0.55, waist - hh * 0.12, 1], [X, waist - hh * 0.02], [X + hh * 0.55, waist - hh * 0.12, 1], [X + hh * 0.57, waist + hh * 0.14, 1], [X, waist + hh * 0.25], [X - hh * 0.57, waist + hh * 0.14, 1]]), c.second, { t: 0.64, r: 5 });
  if (fine) for (const k of [0.02, 0.1]) P.tint(area((x, y) => Math.abs(y - waist - hh * k - (1 - ((x - X) / hh / 0.55) ** 2) * hh * 0.08) < 0.6), -0.22, sash);
  if (age > 1) P.fill(ellipse(X - hh * 0.25, waist + hh * 0.09, hh * 0.12), c.second, { t: 0.72, r: 4 });
}

/** Braço com manga larga: solto ao lado, erguido, ou segurando algo longe do corpo */
export function drawRobeArm(rig: Rig, hand: Hand) {
  if (hand.way === 'hold' || hand.way === 'raise') drawHoldingArm(rig, hand); else drawSideArm(rig, hand);
}

function drawSideArm({ P, X, S, hh, sw, waist, tier, age, fine, c }: Rig, { x: hx, y: hy, d, way }: Hand) {
  const trim = tier >= 2 ? c.accent : c.second, dark = d > 0 ? 0.06 : 0;
  // `at` mede para fora do corpo a partir do centro; `by`, a partir da mão
  const at = (v: number) => X + d * v, by = (v: number) => hx + d * v * hh;
  if (way === 'up') {
    P.fill(limb([at(sw * 0.9 + hh * 0.2), S, hh * 0.13], [hx, hy + hh * 0.2, hh * 0.11]), c.skin, { t: 0.5, r: 4 });
    const s = soft([[at(sw * 0.5), S - 1, 1], [at(sw * 0.9), S - hh * 0.12], [by(-0.16), hy + hh * 0.36, 1], [by(0.16), hy + hh * 0.5], [by(0.24), hy + hh * 1.15, 1], [at(sw * 1.02), S + hh * 0.9], [at(sw * 0.7), waist - hh * 0.2]]);
    const g = P.fill(s, c.main, { t: 0.52 - dark, r: 8, c: 0.65 });
    if (age > 1) P.tint(lock([hx, hy + hh * 0.9], [at(sw * 0.8), S + hh * 0.3], hh * 0.08, -d), -0.2, g);
    P.fill(clip(s, (x, y) => (hx - x) * d < hh * 0.2 && (hx - x) * d < P.atLeast(hh * 0.02, 0.5) - hh * 0.06 && y < hy + hh * 1.2), trim, { t: 0.55, r: 3, c: 0.3, noLine: age < 2 });
    P.fill(ellipse(hx, hy, hh * 0.17, hh * 0.2), c.skin, { t: 0.56, r: 4 });
    return;
  }
  const swing = way === 'down' ? 0.3 - ((hx - X) * d - sw) / hh : 0;
  P.fill(soft([[by(0.13), hy - hh * 0.2], [by(-0.13), hy - hh * 0.2], [by(-0.17), hy + hh * 0.06], [by(-0.05), hy + hh * 0.26], [by(0.12), hy + hh * 0.22], [by(0.17), hy]]), c.skin, { t: 0.54 - dark, r: 4 });
  const s = soft([[at(sw * 0.5), S, 1], [at(sw * 0.98), S + hh * 0.1], [at(sw + hh * (0.3 - swing * 0.5)), waist - hh * 0.3], [by(0.36), hy - hh * 0.02, 1], [by(-0.02), hy + hh * 0.06], [by(-0.36), hy - hh * 0.14, 1], [at(sw * 0.72), waist - hh * 0.2]]);
  const g = P.fill(s, c.main, { t: 0.52 - dark, r: 8, c: 0.65 });
  if (age > 1) P.tint(lock([by(0.06), hy], [at(sw * 0.92), waist - hh * 0.4], hh * 0.09, -d), -0.2, g);
  if (fine) { P.tint(lock([by(-0.18), hy - 2], [at(sw * 0.84), waist - hh * 0.2], hh * 0.05, -d), -0.18, g); P.tint(lock([at(sw + hh * 0.36), waist - 3], [at(sw * 0.8), waist - 6], 1.6, d), -0.18, g); }
  P.fill(clip(hem(s, P.atLeast(hh * 0.12)), (_, y) => y > hy - hh * 0.3), trim, { t: 0.55, r: 3, c: 0.3, noLine: age < 2 });
}

/** Braço que segura o objeto: a manga cai do pulso */
function drawHoldingArm({ P, X, S, hh, sw, waist, tier, age, fine, c }: Rig, { x: lx, y: ly, way }: Hand) {
  const raised = way === 'raise', trim = tier >= 2 ? c.accent : c.second;
  const ex = X + sw + hh * 0.34, ey = waist - hh * (raised ? 0.5 : 0.05);
  if (age > 1) P.fill(limb([ex + hh * 0.1, ey - hh * 0.1, hh * 0.13], [lx - hh * 0.08, ly + hh * 0.14, hh * 0.12]), c.skin, { t: 0.48, r: 4 });
  const s = soft([[X + sw * 0.5, S, 1], [X + sw * 0.98, S + hh * (raised ? 0 : 0.08)], [X + sw + hh * 0.3, S + hh * (raised ? 0.3 : 0.75)], [lx - hh * 0.36, ly - hh * 0.02, 1], [lx - hh * 0.16, ly + hh * 0.3], [lx - hh * 0.08, ly + hh * 0.98, 1], [ex + hh * 0.05, ey + hh * 0.42], [X + sw * 0.8, waist]]);
  const g = P.fill(s, c.main, { t: 0.46, r: 8, c: 0.65 });
  if (age > 1) P.tint(lock([ex + hh * 0.12, ey + hh * 0.4], [X + sw * 0.9, S + hh * 0.4], hh * 0.1, 2), -0.2, g);
  if (fine) { P.tint(lock([lx - hh * 0.2, ly + hh * 0.7], [X + sw + hh * 0.3, S + hh * 0.9], hh * 0.05, 1), 0.16, g); P.tint(lock([X + sw * 0.8, waist - 3], [X + sw + hh * 0.2, waist - 10], 1.8, 1), -0.2, g); }
  const k = P.atLeast(hh * 0.12);
  P.fill(clip(s, (x, y) => y > ly - hh * 0.06 && x > lx - hh * 0.42 && !s.row(y - hh * 0.03)?.(x + k)), trim, { t: 0.55, r: 3, c: 0.3, noLine: age < 2 });
  drawGrip({ P, hh, age, fine, c }, lx, ly);
}

/** Mão fechada em volta de um cabo */
export function drawGrip({ P, hh, age, fine, c }: Pick<Rig, 'P' | 'hh' | 'age' | 'fine' | 'c'>, x: number, y: number) {
  const hand = P.fill(soft([[x - hh * 0.2, y - hh * 0.13], [x + hh * 0.1, y - hh * 0.17], [x + hh * 0.18, y + hh * 0.02], [x + hh * 0.1, y + hh * 0.2], [x - hh * 0.18, y + hh * 0.16]]), c.skin, { t: 0.56, r: 4 });
  if (fine) for (const q of [-0.05, 0.07]) P.tint(area((xx, yy) => Math.abs(yy - y - hh * q) < (age > 3 ? 0.45 : 0.6) && xx > x - hh * 0.05), -0.3, hand);
}
