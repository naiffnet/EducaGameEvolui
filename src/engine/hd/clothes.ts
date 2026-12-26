import type { Cut } from './cuts';
import { drawMotif } from './effects';
import type { Hand, Rig } from './rig';
import { drawGrip } from './robe';
import { area, clip, ellipse, hem, limb, lock, poly, soft, type Pt } from './shapes';

/** Roupas ajustadas ao corpo (casaco, gibão, uniforme, avental, armadura): calça, tronco e braços */

export function drawLegs({ P, X, G, hh, hip, step, pose, age, fine, tier, c }: Rig, cut: Cut) {
  const cloth = c[cut.legColor];
  for (const d of [-1, 1] as const) {
    const lifted = pose.leg * d > 0, tuck = pose.jump ? hh * 0.12 : 0, y = G - (lifted ? hh * 0.3 : 0) - tuck;
    const x = X + d * (hh * 0.38 + step * 0.12), kx = X + d * hh * (lifted ? 0.42 : 0.34), ky = (hip + G) / 2 - (lifted ? hh * 0.1 : 0), t = d < 0 ? 0.52 : 0.42;
    const leg = limb([X + d * hh * 0.27, hip, hh * 0.31], [kx, ky, hh * 0.22], [x, y - hh * 0.2, hh * 0.15]);
    if (cut.legs === 'shorts') {
      P.fill(leg, c.skin, { t, r: 7 });
      const s = limb([X + d * hh * 0.27, hip, hh * 0.32], [kx, ky - hh * 0.3, hh * 0.31]), g = P.fill(clip(s, (_, yy) => yy < ky - hh * 0.22), c.second, { t, r: 7 });
      P.tint(area(xx => Math.abs(xx - kx - d * hh * 0.22) < P.atLeast(hh * 0.04, 0.5)), 0.35, g);
    } else {
      const g = P.fill(leg, cloth, { t, r: 8, c: 0.65 });
      if (age > 1) P.tint(lock([kx + d * hh * 0.18, ky + hh * 0.12], [kx - d * hh * 0.16, ky - hh * 0.04], hh * 0.05, d), -0.2, g);
      if (fine) { P.tint(lock([X + d * hh * 0.1, hip + hh * 0.9], [X + d * hh * 0.4, hip + hh * 0.2], hh * 0.05, 1), -0.16, g); P.tint(lock([x, y - hh * 0.4], [kx - d * 2, ky + hh * 0.3], hh * 0.04, 1), 0.14, g); }
    }
    const out = d > 0 ? 0.42 : 0.2, back = d < 0 ? 0.42 : 0.2, foot: Pt[] = [[x + hh * out, y - hh * 0.13], [x + hh * out, y, 1], [x - hh * back, y, 1], [x - hh * back, y - hh * 0.13]];
    const sole = (g: number) => P.tint(area((_, yy) => yy > y - P.atLeast(hh * 0.07, 0.6)), -0.25, g);
    if (cut.shoes === 'boots') {
      const top = y - hh * (0.62 + tier * 0.09);
      sole(P.fill(soft([[x - hh * 0.23, top, 1], [x + hh * 0.23, top, 1], [x + hh * 0.18, y - hh * 0.3], ...foot, [x - hh * 0.18, y - hh * 0.3]]), c.leather, { t, r: 6 }));
      if (age > 1) P.fill(poly([[x - hh * 0.26, top - hh * 0.04], [x + hh * 0.26, top - hh * 0.04], [x + hh * 0.25, top + hh * 0.13], [x - hh * 0.25, top + hh * 0.13]]), tier >= 3 ? c.accent : c.leather, { t: 0.62, r: 3 });
    } else if (cut.shoes === 'greaves') {
      P.fill(limb([kx, ky + hh * 0.1, hh * 0.23], [x, y - hh * 0.2, hh * 0.18]), c.metal, { t, r: 6, c: 0.8 });
      sole(P.fill(soft([[x - hh * 0.19, y - hh * 0.3, 1], [x + hh * 0.19, y - hh * 0.3, 1], ...foot]), c.metal, { t: t - 0.08, r: 5 }));
      P.fill(ellipse(kx, ky, hh * 0.24, hh * 0.22), tier >= 3 ? c.accent : c.metal, { t: 0.62, r: 5 });
    } else if (cut.shoes === 'sneakers') {
      if (age > 1) P.fill(poly([[x - hh * 0.17, y - hh * 0.5], [x + hh * 0.17, y - hh * 0.5], [x + hh * 0.17, y - hh * 0.2], [x - hh * 0.17, y - hh * 0.2]]), c.white, { t: 0.5, r: 4 });
      const g = P.fill(soft([[x - hh * 0.2, y - hh * 0.32, 1], [x + hh * 0.2, y - hh * 0.32, 1], ...foot]), c.white, { t: 0.66, r: 5 });
      P.fill(poly([[x - hh * back, y - hh * 0.17], [x + hh * out, y - hh * 0.17], [x + hh * out, y - hh * 0.07], [x - hh * back, y - hh * 0.07]]), c.main, { t: 0.55, r: 2, noLine: true });
      sole(g);
    } else {
      P.fill(soft([[x - hh * 0.15, y - hh * 0.3, 1], [x + hh * 0.15, y - hh * 0.3, 1], ...foot]), c.skin, { t: t + 0.06, r: 5 });
      P.fill(poly([[x - hh * back, y - hh * 0.05], [x + hh * out, y - hh * 0.05], [x + hh * out, y], [x - hh * back, y]]), c.leather, { t: 0.5, r: 2, noLine: age < 2 });
      if (age > 1) for (const k of [0.13, 0.27]) P.fill(poly([[x - hh * 0.2, y - hh * (k + 0.06)], [x + hh * 0.2, y - hh * (k + 0.02)], [x + hh * 0.2, y - hh * (k - 0.03)], [x - hh * 0.2, y - hh * k]]), c.leather, { t: 0.55, r: 2, noLine: true });
    }
  }
}

/** Contorno do tronco até a barra da roupa */
function bodice({ X, S, hh, sw, waist, hip, step }: Rig, length: number) {
  const low = hip + hh * length, w = hh * (0.62 + length * 0.17), sway = step * 0.06;
  return soft([[X - sw * 0.88, S - 1, 1], [X, S - hh * 0.1], [X + sw * 0.88, S - 1, 1], [X + sw * 0.84, S + hh * 0.75], [X + hh * 0.55, waist], [X + hh * 0.62, hip], [X + w + sway, low, 1], [X, low + hh * 0.07], [X - w - sway, low, 1], [X - hh * 0.62, hip], [X - hh * 0.55, waist], [X - sw * 0.84, S + hh * 0.75]]);
}

/** Lado de dentro do casaco comprido, atrás das pernas */
export function drawCoatBack(rig: Rig, cut: Cut) {
  if (cut.length > 0.7) rig.P.fill(clip(bodice(rig, cut.length - 0.06), (_, y) => y > rig.waist), rig.c.main, { t: 0.14, r: 5, c: 0.2 });
}

export function drawTorso(rig: Rig, cut: Cut) {
  const { P, X, S, hh, sw, waist, hip, tier, age, fine, spec, c } = rig;
  const low = hip + hh * cut.length, trim = tier >= 2 ? c.accent : c.second, thin = P.atLeast(hh * 0.05, 0.5);
  const plate = cut.front === 'tabard', shirt = cut.open || cut.front === 'apron';
  const cloth = plate ? c.metal : cut.front === 'apron' ? c.white : c.main;
  if (cut.open) P.fill(bodice(rig, 0.1), c.white, { t: 0.55, r: 10, c: 0.5 });
  const whole = bodice(rig, cut.length), gap = (y: number) => hh * (0.1 + Math.max(0, (y - S) / (low - S)) * 0.34);
  const shape = cut.open ? clip(whole, (x, y) => Math.abs(x - X) > gap(y)) : whole;
  const g = P.fill(shape, cloth, { t: 0.54, r: plate ? 14 : 11, c: plate ? 0.85 : 0.62 });
  P.tint(area((x, y) => x > X + hh * 0.3 + (y - S) * 0.03), -0.12, g);
  if (!plate && age > 1) for (const d of [-1, 1]) {
    P.tint(lock([X + d * hh * 0.42, waist], [X + d * sw * 0.62, S + hh * 0.5], hh * 0.07, d * 2), -0.18, g);
    if (cut.length > 0.5) P.tint(lock([X + d * hh * (0.42 + cut.length * 0.1), low], [X + d * hh * 0.3, waist + hh * 0.2], hh * 0.09, 2), -0.2, g);
    if (fine) P.tint(lock([X + d * hh * 0.2, waist - hh * 0.1], [X + d * sw * 0.45, S + hh * 0.7], hh * 0.035, 1), 0.14, g);
  }

  switch (cut.front) {
    case 'buttons':
    case 'vest': {
      if (cut.front === 'vest') P.fill(poly([[X - hh * 0.24, S - hh * 0.06], [X + hh * 0.24, S - hh * 0.06], [X, S + hh * 0.8]]), c.white, { t: 0.62, r: 4 });
      const from = cut.front === 'vest' ? S + hh * 0.85 : S + hh * 0.35;
      P.tint(area((x, y) => Math.abs(x - X) < thin * 0.6 && y > from - hh * 0.1), -0.3, g);
      for (let y = from; y < Math.min(low, waist + hh * 0.5) - hh * 0.1; y += hh * (age === 1 ? 0.5 : 0.3)) {
        for (const d of tier >= 3 && cut.front === 'buttons' && age > 1 ? [-1, 1] : [0]) P.fill(ellipse(X + d * hh * 0.18, y, P.atLeast(hh * 0.055, 0.6)), tier >= 2 ? c.accent : c.metal, { t: 0.7, r: 2, noLine: !fine });
      }
      break;
    }
    case 'laces': {
      P.fill(poly([[X - hh * 0.16, S], [X + hh * 0.16, S], [X + hh * 0.05, S + hh * 0.9], [X - hh * 0.05, S + hh * 0.9]]), c.white, { t: 0.5, r: 3 });
      if (age > 1) for (let k = 0; k < 4; k++) { const y = S + hh * (0.34 + k * 0.15), w = hh * (0.17 - k * 0.025); P.fill(limb([X - w, y, thin * 0.5], [X + w, y + hh * 0.09, thin * 0.5]), c.leather, { t: 0.5, r: 2, noLine: true }); if (fine) P.fill(limb([X + w, y, thin * 0.5], [X - w, y + hh * 0.09, thin * 0.5]), c.leather, { t: 0.6, r: 2, noLine: true }); }
      break;
    }
    case 'slashes':
      for (const d of [-1, 1]) for (const k of age === 1 ? [0.3] : [0.18, 0.42]) P.fill(lock([X + d * hh * k * 0.8, waist - hh * 0.08], [X + d * hh * k * 1.35, S + hh * 0.35], P.atLeast(hh * 0.055, 0.6), 0), c.second, { t: 0.6, r: 3, noLine: !fine });
      if (tier >= 2) P.fill(clip(whole, x => Math.abs(x - X) < thin), c.accent, { t: 0.6, r: 2, noLine: !fine });
      break;
    case 'jersey':
      for (const d of [-1, 1]) P.fill(clip(whole, (x, y) => (x - X) * d > hh * (0.42 + Math.max(0, waist - y) / hh * 0.18) && (x - X) * d < hh * (0.54 + Math.max(0, waist - y) / hh * 0.18)), c.white, { t: 0.62, r: 3, noLine: true });
      drawMotif(P, 'star', X, S + hh * 0.85, P.atLeast(hh * 0.3, 1.5), c.accent);
      if (tier >= 2) P.fill(clip(whole, (_, y) => Math.abs(y - waist - hh * 0.1) < thin), c.accent, { t: 0.6, r: 2, noLine: true });
      break;
    case 'wrap':
      P.tint(poly([[X - hh * 0.2, S - hh * 0.1], [X + hh * 0.06, S - hh * 0.1], [X + hh * 0.5, waist], [X + hh * 0.36, waist]]), -0.26, g);
      P.fill(clip(whole, (x, y) => y < waist && y > S - 2 && Math.abs((x - X) + hh * 0.22 - (y - S) / (waist - S) * hh * 0.62) < P.atLeast(hh * 0.08, 0.7)), trim, { t: 0.58, r: 3, noLine: age < 2 });
      if (cut.length > 1) { P.tint(lock([X + hh * 0.5, low], [X + hh * 0.1, waist], hh * 0.07, -3), -0.28, g); if (fine) P.tint(lock([X - hh * 0.3, low], [X - hh * 0.12, waist], hh * 0.05, 2), -0.18, g); }
      break;
    case 'band': {
      const w = hh * 0.2;
      P.fill(clip(whole, (x, y) => Math.abs(x - X) < w && y > S), c.second, { t: 0.6, r: 4 });
      for (const d of [-1, 1]) P.fill(clip(whole, x => Math.abs(x - X - d * w) < thin), c.accent, { t: 0.62, r: 2, noLine: !fine });
      for (let y = waist + hh * 0.5; y < low - hh * 0.2; y += hh * 0.42) drawMotif(P, spec.look.particle, X, y, P.atLeast(hh * 0.13, 1.2), c.accent);
      break;
    }
    case 'tabard': {
      P.tint(lock([X, S + hh * 1.05], [X - sw * 0.7, S + hh * 0.6], hh * 0.05, -3), -0.25, g); P.tint(lock([X, S + hh * 1.05], [X + sw * 0.7, S + hh * 0.6], hh * 0.05, 3), -0.25, g);
      const t = soft([[X - hh * 0.36, S + hh * 0.1, 1], [X + hh * 0.36, S + hh * 0.1, 1], [X + hh * 0.33, waist], [X + hh * 0.46, hip + hh * 1.05, 1], [X, hip + hh * 1.25, 1], [X - hh * 0.46, hip + hh * 1.05, 1], [X - hh * 0.33, waist]]);
      const q = P.fill(t, c.second, { t: 0.62, r: 7 });
      if (age > 1) for (const d of [-1, 1]) P.tint(lock([X + d * hh * 0.24, hip + hh * 1.1], [X + d * hh * 0.12, waist + hh * 0.2], hh * 0.07, 1), -0.18, q);
      if (tier >= 2) P.fill(hem(t, P.atLeast(hh * 0.1)), c.accent, { t: 0.58, r: 3, noLine: age < 2 });
      drawMotif(P, 'star', X, S + hh * 0.72, P.atLeast(hh * (tier >= 2 ? 0.34 : 0.22), 1.5), tier >= 2 ? c.accent : c.main);
      if (tier >= 3 && age > 1) drawMotif(P, 'star', X, hip + hh * 0.6, hh * 0.18, c.accent);
      break;
    }
    case 'apron': {
      const t = soft([[X - hh * 0.34, S + hh * 0.42, 1], [X + hh * 0.34, S + hh * 0.42, 1], [X + hh * 0.4, waist - hh * 0.15], [X + hh * 0.62, waist + hh * 0.1], [X + hh * 0.68, hip + hh * 1.3, 1], [X, hip + hh * 1.4], [X - hh * 0.68, hip + hh * 1.3, 1], [X - hh * 0.62, waist + hh * 0.1], [X - hh * 0.4, waist - hh * 0.15]]);
      for (const d of [-1, 1]) P.fill(limb([X + d * hh * 0.29, S + hh * 0.46, P.atLeast(hh * 0.06, 0.5)], [X + d * hh * 0.42, S, P.atLeast(hh * 0.06, 0.5)]), c.second, { t: 0.5, r: 3 });
      const q = P.fill(t, c.main, { t: 0.55, r: 9 });
      if (age > 1) { P.tint(lock([X - hh * 0.44, hip + hh * 1.3], [X - hh * 0.3, waist + hh * 0.3], hh * 0.07, 2), -0.2, q); P.tint(lock([X + hh * 0.42, hip + hh * 1.3], [X + hh * 0.3, waist + hh * 0.3], hh * 0.07, 2), -0.2, q); }
      if (tier >= 3) P.fill(hem(t, P.atLeast(hh * 0.1)), c.accent, { t: 0.55, r: 3, noLine: age < 2 });
      // Bolso com as ferramentas à mostra
      if (tier >= 2 && age > 1) { P.fill(limb([X - hh * 0.12, hip + hh * 0.3, hh * 0.05], [X - hh * 0.14, hip - hh * 0.08, hh * 0.05]), c.metal, { t: 0.65, r: 2 }); P.fill(limb([X + hh * 0.1, hip + hh * 0.3, hh * 0.05], [X + hh * 0.13, hip - hh * 0.02, hh * 0.05]), c.accent, { t: 0.65, r: 2 }); }
      P.fill(soft([[X - hh * 0.28, hip + hh * 0.12, 1], [X + hh * 0.28, hip + hh * 0.12, 1], [X + hh * 0.26, hip + hh * 0.56], [X, hip + hh * 0.62], [X - hh * 0.26, hip + hh * 0.56]]), c.main, { t: 0.42, r: 4 });
      break;
    }
    default:
      break;
  }

  if (!plate && !shirt && tier >= 2 && cut.length > 0.25) P.fill(clip(hem(whole, P.atLeast(hh * 0.11)), (_, y) => y > hip), trim, { t: 0.55, r: 3, c: 0.3, noLine: age < 2 });
  if (cut.open && tier >= 2) for (const d of [-1, 1]) P.fill(clip(whole, (x, y) => { const u = (x - X) * d - gap(y); return u > 0 && u < P.atLeast(hh * 0.07, 0.6); }), c.accent, { t: 0.55, r: 2, noLine: !fine });
  if (cut.belt) {
    const r = cut.belt === 'sash' ? (cut.front === 'wrap' ? c.second : c.accent) : c.leather, k = cut.belt === 'sash' ? 0.17 : 0.1;
    if (cut.belt === 'sash' && age > 1) P.fill(soft([[X - hh * 0.4, waist + hh * 0.1, 1], [X - hh * 0.16, waist + hh * 0.1, 1], [X - hh * 0.26, waist + hh * 1.05, 1], [X - hh * 0.5, waist + hh * 0.95, 1]]), r, { t: 0.55, r: 4 });
    const b = P.fill(clip(bodice(rig, 0.1), (x, y) => Math.abs(y - waist - hh * 0.06 - (1 - ((x - X) / hh / 0.6) ** 2) * hh * 0.05) < P.atLeast(hh * k, 0.7)), r, { t: 0.52, r: 4 });
    if (cut.belt === 'sash') { if (fine) P.tint(area((_, y) => Math.abs(y - waist - hh * 0.12) < 0.7), -0.22, b); } else {
      P.fill(poly([[X - hh * 0.15, waist - hh * 0.04], [X + hh * 0.15, waist - hh * 0.04], [X + hh * 0.15, waist + hh * 0.24], [X - hh * 0.15, waist + hh * 0.24]]), tier >= 2 ? c.accent : c.metal, { t: 0.66, r: 3 });
      if (fine) P.fill(poly([[X - hh * 0.07, waist + hh * 0.04], [X + hh * 0.07, waist + hh * 0.04], [X + hh * 0.07, waist + hh * 0.16], [X - hh * 0.07, waist + hh * 0.16]]), c.leather, { t: 0.3, r: 2, noLine: true });
    }
  }
}

/** Gola, por cima do pescoço (e do manto, quando há capa) */
export function drawNeckline({ P, X, S, hh, sw, chin, tier, age, fine, c }: Rig, cut: Cut) {
  const trim = tier >= 2 ? c.accent : c.second;
  // Na definição menor a gola começa mais baixo, para não parecer barba
  const top = chin + hh * (age === 1 ? 0.26 : 0.1);
  const point = (r: typeof c.main) => { for (const d of [-1, 1]) P.fill(soft([[X + d * hh * 0.17, chin + hh * 0.04, 1], [X + d * hh * 0.3, chin + hh * 0.12], [X + d * hh * 0.36, S + hh * 0.16, 1], [X + d * hh * 0.02, S + hh * 0.26, 1], [X + d * hh * 0.18, S - hh * 0.04]]), r, { t: d < 0 ? 0.68 : 0.5, r: 3 }); };
  switch (cut.neck) {
    case 'v':
    case 'wrap':
      point(cut.neck === 'v' ? trim : c.main);
      break;
    case 'shirt':
      P.fill(soft([[X - hh * 0.09, S + hh * 0.12, 1], [X + hh * 0.09, S + hh * 0.12, 1], [X + hh * 0.05, S + hh * 0.26], [X + hh * 0.11, S + hh * 0.72], [X, S + hh * 0.86, 1], [X - hh * 0.11, S + hh * 0.72], [X - hh * 0.05, S + hh * 0.26]]), c.accent, { t: 0.55, r: 3 });
      point(c.white);
      break;
    case 'high':
      P.fill(soft([[X - hh * 0.24, top, 1], [X, top + hh * 0.1], [X + hh * 0.24, top, 1], [X + hh * 0.34, S + hh * 0.12, 1], [X, S + hh * 0.28], [X - hh * 0.34, S + hh * 0.12, 1]]), cut.sleeve === 'plate' ? c.metal : c.main, { t: 0.58, r: 4 });
      if (tier >= 2 && age > 1) P.fill(soft([[X - hh * 0.25, top - 1, 1], [X, top + hh * 0.09], [X + hh * 0.25, top - 1, 1], [X + hh * 0.26, top + hh * 0.07, 1], [X, top + hh * 0.17], [X - hh * 0.26, top + hh * 0.07, 1]]), c.accent, { t: 0.62, r: 2 });
      break;
    case 'ruff':
      for (let k = age === 1 ? 2 : 3; k >= 0; k--) for (const d of k ? [-1, 1] : [1]) P.fill(ellipse(X + d * k * hh * (age === 1 ? 0.17 : 0.13), S + hh * (0.14 - k * k * 0.017), hh * 0.12, hh * 0.15), c.white, { t: 0.66, r: 4, noLine: age < 2 });
      break;
    case 'scarf': {
      P.fill(lock([X + hh * 0.2, S + hh * 0.15], [X + hh * 0.42, S + hh * 1.02], hh * 0.13, 2), c.accent, { t: 0.5, r: 4 });
      const g = P.fill(soft([[X - hh * 0.3, top], [X, top + hh * 0.1], [X + hh * 0.3, top], [X + hh * 0.42, S + hh * 0.1], [X + hh * 0.1, S + hh * 0.38], [X - hh * 0.2, S + hh * 0.32], [X - hh * 0.42, S + hh * 0.08]]), c.accent, { t: 0.6, r: 5 });
      if (age > 1) for (const k of [0.02, 0.18]) P.tint(lock([X - hh * 0.36, S + hh * k], [X + hh * 0.3, S + hh * (k + 0.06)], hh * 0.03, 2), -0.22, g);
      break;
    }
    case 'fur': {
      const g = P.fill(soft([[X - hh * 0.2, S - hh * 0.22, 1], [X - sw * 0.8, S - hh * 0.06], [X - sw * 1.1, S + hh * 0.3], [X - sw * 0.7, S + hh * 0.62], [X - hh * 0.05, S + hh * 0.56, 1], [X, S + hh * 0.3], [X + hh * 0.05, S + hh * 0.56, 1], [X + sw * 0.7, S + hh * 0.62], [X + sw * 1.1, S + hh * 0.3], [X + sw * 0.8, S - hh * 0.06], [X + hh * 0.2, S - hh * 0.22, 1], [X, S + hh * 0.2, 1]]), c.white, { t: 0.66, r: 7 });
      if (age > 1) for (const [a, b] of [[-0.8, 0.2], [-0.45, 0.4], [0.45, 0.4], [0.8, 0.2], ...(fine ? [[-0.5, 0.12], [0.5, 0.12]] : [])]) P.tint(lock([X + sw * a, S + hh * b], [X + sw * a, S + hh * (b + 0.17)], hh * 0.05, 0), -0.6, g);
      break;
    }
  }
}

export function drawArm(rig: Rig, cut: Cut, hand: Hand) {
  const { P, X, S, hh, sw, waist, tier, age, fine, female, c } = rig, { x, y, d, way } = hand, k = hh * (female ? 0.9 : 1), t = d < 0 ? 0.55 : 0.46;
  const sh: [number, number] = [X + d * sw * 0.88, S + hh * 0.2];
  const el: [number, number] = way === 'up' ? [X + d * (sw + hh * 0.52), S + hh * 0.2] : way === 'raise' ? [X + d * (sw + hh * 0.4), S + hh * 0.75]
    : way === 'hold' ? [X + d * (sw + hh * 0.22), waist - hh * 0.22] : way === 'carry' ? [X + d * (sw + hh * 0.22), waist - hh * 0.42] : [(X + d * sw + x) / 2 + d * hh * 0.06, waist - hh * 0.3];
  const toward = (a: [number, number], b: [number, number], q: number): [number, number] => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
  const wrist = toward(el, [x, y], 0.82), ramp = c[cut.sleeveColor];
  if (cut.sleeve === 'short' || cut.sleeve === 'rolled' || age > 1) P.fill(limb([...sh, k * 0.17], [...el, k * 0.145], [...toward(el, [x, y], 0.95), k * 0.105]), c.skin, { t, r: 5 });

  const end = cut.sleeve === 'short' ? toward(sh, el, 0.55) : el;
  const sleeve = cut.sleeve === 'short' ? limb([...sh, k * 0.24], [...end, k * 0.24]) : cut.sleeve === 'rolled' ? limb([...sh, k * 0.22], [...el, k * 0.19]) : limb([...sh, k * 0.22], [...el, k * 0.18], [...wrist, k * 0.15]);
  const g = P.fill(sleeve, ramp, { t, r: 6, c: cut.sleeve === 'plate' ? 0.85 : 0.65 });
  if (age > 1 && cut.sleeve !== 'plate') { P.tint(lock([el[0] + d * k * 0.16, el[1]], [el[0] - d * k * 0.14, el[1] - k * 0.12], k * 0.05, d), -0.22, g); if (fine) P.tint(lock([el[0], el[1] - k * 0.24], [sh[0], sh[1] + k * 0.1], k * 0.05, 1), 0.14, g); }

  // Punho, na direção do braço
  const cuff = (a: [number, number], b: [number, number], r: number, col: typeof ramp) => P.fill(limb([...a, r], [...b, r]), col, { t: t + 0.06, r: 3, noLine: age < 2 });
  if (cut.sleeve === 'rolled') cuff(toward(sh, el, 0.96), el, k * 0.21, ramp);
  if (cut.sleeve === 'long' || cut.sleeve === 'puff') cuff(toward(el, wrist, 0.86), wrist, k * 0.17, tier >= 2 ? c.accent : ramp);
  if (cut.sleeve === 'short' && cut.front !== 'jersey') cuff(toward(el, wrist, 0.45), wrist, k * 0.14, c.accent);
  if (cut.sleeve === 'short' && cut.front === 'jersey' && tier >= 2) cuff(toward(el, wrist, 0.8), wrist, k * 0.14, c.accent);
  if (cut.sleeve === 'plate') {
    cuff(toward(el, wrist, 0.4), wrist, k * 0.18, c.metal);
    if (age > 1) P.fill(ellipse(el[0], el[1], k * 0.18), c.metal, { t: 0.65, r: 4 });
    for (const [q, r] of tier >= 2 ? [[0.3, 0.3], [0, 0.34]] : [[0, 0.28]]) { const [px, py] = toward(sh, el, q); P.fill(ellipse(px, py - k * 0.06, k * r, k * r * 0.86), c.metal, { t: 0.62, r: 7, c: 0.85 }); }
    if (tier >= 3) P.fill(ellipse(sh[0], sh[1] - k * 0.08, k * 0.12), c.accent, { t: 0.66, r: 3 });
  }
  if (cut.sleeve === 'puff') {
    const [px, py] = toward(sh, el, 0.22), p = P.fill(ellipse(px, py, k * 0.36, k * 0.38), ramp, { t: t + 0.04, r: 9, c: 0.75 });
    if (age > 1) for (const q of [-0.16, 0.06, 0.24]) P.tint(lock([px + k * q, py + k * 0.32], [px + k * q * 0.6, py - k * 0.32], k * 0.06, d * 2), tier >= 3 ? 0.3 : -0.24, p);
  }
  if (way === 'hold' || way === 'raise') drawGrip(rig, x, y);
  else P.fill(way === 'up' ? ellipse(x, y, k * 0.17, k * 0.2) : soft([[x - d * k * 0.12, y - k * 0.2], [x + d * k * 0.12, y - k * 0.2], [x + d * k * 0.16, y], [x + d * k * 0.08, y + k * 0.24], [x - d * k * 0.07, y + k * 0.25], [x - d * k * 0.17, y + k * 0.04]]), cut.sleeve === 'plate' && tier >= 3 ? c.metal : c.skin, { t: t + 0.03, r: 4 });
}
