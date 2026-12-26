import type { ArtAge } from '../ArtAge';
import { HAIR_COLORS, SKIN_TONES, type SpriteSpec } from '../HeroCatalog';
import type { HeroPose } from '../PixelHeroSprite';
import { PixelForge, rampOf, type Definition, type HdImage } from './PixelForge';
import { drawFace, drawHairTop, type FaceSpec } from './heroFace';
import { drawHeadgear, drawHeldItem } from './heroGear';
import { area, clip, ellipse, hem, limb, lock, poly, soft, spark, type Pt } from './shapes';

/** Definição e proporção do corpo em cada faixa de idade da turma */
export const AGE_ART: Record<ArtAge, Definition & { heads: number; tall: number; shoulder: number; face: number; jaw: number; shade: number }> = {
  1: { scale: 0.25, tones: 4, dither: 0, line: 0.1, rim: false, heads: 5.2, tall: 214, shoulder: 0.74, face: 0.43, jaw: 0.33, shade: 0.7 },
  2: { scale: 0.4, tones: 5, dither: 0, line: 0.08, rim: true, heads: 5.9, tall: 232, shoulder: 0.84, face: 0.41, jaw: 0.29, shade: 0.55 },
  3: { scale: 0.75, tones: 7, dither: 0.55, line: 0.05, rim: true, heads: 6.7, tall: 246, shoulder: 0.95, face: 0.4, jaw: 0.26, shade: 0.35 },
  4: { scale: 1.5, tones: 11, dither: 0.7, line: 0.04, rim: true, heads: 7.4, tall: 254, shoulder: 1.04, face: 0.39, jaw: 0.25, shade: 0.12 },
};

export interface HdHeroOptions {
  spec: SpriteSpec;
  tier: 1 | 2 | 3 | 4;
  female: boolean;
  skinTone: number;
  hairColor: number;
  pose: HeroPose;
  /** Quadro da animação: as faíscas piscam. Sem ele, todas aparecem acesas */
  frame?: number;
  age: ArtAge;
}

/** Um ponto da grade antiga (76 linhas) em medida lógica */
const STEP = 340 / 76;
const SPARKS: [number, number][] = [[36, 118], [214, 128], [30, 214], [222, 236], [54, 60], [150, 40]];

/** Mago Elemental: chapéu pontudo, túnica com frisos e cajado de pedra azul */
export function drawElementalMage({ spec, tier, female, skinTone, hairColor, pose, frame, age }: HdHeroOptions): HdImage {
  const A = AGE_ART[age], { palette: p, look } = spec, P = new PixelForge(A, pose.jump * STEP), fine = age >= 3;
  const robe = rampOf(p.primary), navy = rampOf(p.secondary), gold = rampOf(p.accent, 'metal'), cape = look.capeColor ? rampOf(look.capeColor) : navy;
  const skin = rampOf(SKIN_TONES[skinTone] ?? SKIN_TONES[1]), hair = rampOf(HAIR_COLORS[hairColor] ?? HAIR_COLORS[1]), leather = rampOf('#6b3d26'), gem = rampOf(p.fx, 'glow');
  const trim = tier >= 2 ? gold : navy, hasCape = look.capeFromTier > 0 && tier >= look.capeFromTier;

  const G = 306, X = 108, hh = A.tall / A.heads, bob = pose.bob * 1.8, T = G - A.tall + bob, chin = T + hh, S = chin + hh * 0.4;
  const hip = G - A.tall * 0.475, sw = hh * A.shoulder * (female ? 0.92 : 1), waist = hip - hh * 0.55, step = pose.leg * hh;
  const handX = X + hh * A.shoulder + hh * 1.02, raised = pose.armR === 'raise' || pose.armR === 'up', handY = S + hh * (raised ? 0.3 : 0.95);

  if (hasCape) {
    const f = soft([[X - sw * 0.7, S - 3, 1], [X + sw * 0.8, S - 2, 1], [X + sw * 1.2, hip], [X + sw * 1.35, G - hh * 0.4, 1], [X, G - hh * 0.6], [X - sw * 1.2, G - hh * 0.2, 1], [X - sw * 1.75 - step * 0.1, G - hh * 0.5], [X - sw * 2.45 - step * 0.2, G - hh * 0.42, 1], [X - sw * 1.9, hip + hh], [X - sw * 1.3, waist]]);
    const c = P.fill(f, cape, { t: 0.42, r: 16, c: 0.65 });
    for (const [a, b, w] of [[-1, -2.05, 0.1], [-0.8, -1.5, 0.1], [0.7, 1.15, 0.08]]) P.tint(lock([X + sw * b, G], [X + sw * a, S + hh * 0.6], hh * w * 1.5, 3), -0.2, c);
    if (fine) for (const [a, b] of [[-1.1, -2.25], [-0.9, -1.78]]) P.tint(lock([X + sw * b, G - 4], [X + sw * a, S + hh], hh * 0.08, 3), 0.2, c);
    if (tier === 4) P.fill(hem(f, P.atLeast(hh * 0.13)), gold, { t: 0.5, r: 3, c: 0.3, noLine: !fine });
  }

  // Botas que aparecem sob a túnica
  for (const d of [-1, 1]) {
    const x = X + hh * 0.34 * d + step * 0.26 * d, y = G - (pose.leg * d > 0 ? hh * 0.12 : 0) - (pose.jump ? hh * 0.06 : 0), out = d > 0 ? 0.43 : 0.22, back = d < 0 ? 0.43 : 0.22;
    const b = P.fill(soft([[x - hh * 0.22, y - hh * 0.5, 1], [x + hh * 0.22, y - hh * 0.5, 1], [x + hh * out, y - hh * 0.12], [x + hh * out, y, 1], [x - hh * back, y, 1], [x - hh * back, y - hh * 0.12]]), leather, { t: 0.45, r: 6 });
    P.tint(area((_, yy) => yy > y - hh * 0.07), -0.25, b);
  }

  // Braço esquerdo, com manga larga
  const drawLeftArm = () => {
    const up = pose.armL === 'up', swing = pose.armL === 'fwd' ? 0.3 : pose.armL === 'back' ? -0.24 : 0;
    const hx = X - sw - hh * (up ? 0.62 : 0.3 - swing), hy = up ? T + hh * 0.42 : hip + hh * 0.34 - Math.abs(swing) * hh * 0.4;
    if (up) {
      P.fill(limb([X - sw * 0.9 - hh * 0.2, S, hh * 0.13], [hx, hy + hh * 0.2, hh * 0.11]), skin, { t: 0.5, r: 4 });
      const s = soft([[X - sw * 0.5, S - 1, 1], [X - sw * 0.9, S - hh * 0.12], [hx + hh * 0.16, hy + hh * 0.36, 1], [hx - hh * 0.16, hy + hh * 0.5], [hx - hh * 0.24, hy + hh * 1.15, 1], [X - sw * 1.02, S + hh * 0.9], [X - sw * 0.7, waist - hh * 0.2]]);
      const g = P.fill(s, robe, { t: 0.52, r: 8, c: 0.65 });
      if (age > 1) P.tint(lock([hx, hy + hh * 0.9], [X - sw * 0.8, S + hh * 0.3], hh * 0.08, 1), -0.2, g);
      P.fill(clip(s, (x, y) => x < hx + hh * 0.2 && x - hx < P.atLeast(hh * 0.02, 0.5) - hh * 0.06 && y < hy + hh * 1.2), trim, { t: 0.55, r: 3, c: 0.3, noLine: age < 2 });
      P.fill(ellipse(hx, hy, hh * 0.17, hh * 0.2), skin, { t: 0.56, r: 4 });
      return;
    }
    P.fill(soft([[hx - hh * 0.13, hy - hh * 0.2], [hx + hh * 0.13, hy - hh * 0.2], [hx + hh * 0.17, hy + hh * 0.06], [hx + hh * 0.05, hy + hh * 0.26], [hx - hh * 0.12, hy + hh * 0.22], [hx - hh * 0.17, hy]]), skin, { t: 0.54, r: 4 });
    const s = soft([[X - sw * 0.5, S, 1], [X - sw * 0.98, S + hh * 0.1], [X - sw - hh * (0.3 - swing * 0.5), waist - hh * 0.3], [hx - hh * 0.36, hy - hh * 0.02, 1], [hx + hh * 0.02, hy + hh * 0.06], [hx + hh * 0.36, hy - hh * 0.14, 1], [X - sw * 0.72, waist - hh * 0.2]]);
    const g = P.fill(s, robe, { t: 0.52, r: 8, c: 0.65 });
    if (age > 1) P.tint(lock([hx - hh * 0.06, hy], [X - sw * 0.92, waist - hh * 0.4], hh * 0.09, 1), -0.2, g);
    if (fine) { P.tint(lock([hx + hh * 0.18, hy - 2], [X - sw * 0.84, waist - hh * 0.2], hh * 0.05, 1), -0.18, g); P.tint(lock([X - sw - hh * 0.36, waist - 3], [X - sw * 0.8, waist - 6], 1.6, -1), -0.18, g); }
    P.fill(clip(hem(s, P.atLeast(hh * 0.12)), (_, y) => y > hy - hh * 0.3), trim, { t: 0.55, r: 3, c: 0.3, noLine: age < 2 });
  };
  drawLeftArm();

  drawRobe();
  drawCollar();
  // Erguido no pulo, o objeto sobe só até onde cabe no quadro
  const lift = raised ? Math.max(0, Math.min(hh * 0.65, T - hh * 0.55 - pose.jump * STEP + 8)) : 0;
  const light = drawHeldItem(P, look.item, look.itemPalette ?? p, { age, tier, x: handX, y: handY, hh, top: T - lift, floor: G - 2 - lift });
  drawRightArm();

  const cy = T + hh * 0.5, hat = look.headgear === 'pointedHat';
  const face: FaceSpec = { age, x: X, cy, hh, face: A.face, jaw: A.jaw * (female ? 0.9 : 1), shade: A.shade, skin, hair, female, blink: pose.blink, happy: pose.happy, brim: hat };
  drawFace(P, face);
  if (!hat) drawHairTop(P, face);
  drawHeadgear(P, look.headgear, look.headPalette ?? p, { age, tier, x: X, cy, hh });
  drawSparks();
  return P.finish({ light, aura: tier === 4 ? gem[3] : undefined, flash: pose.flash });

  function drawRobe() {
    const sway = step * 0.12;
    const shape = soft([[X - sw * 0.86, S - 1, 1], [X, S - hh * 0.1], [X + sw * 0.86, S - 1, 1], [X + sw * 0.8, S + hh * 0.8], [X + hh * 0.54, waist, 1], [X + hh * 0.72, hip + hh * 0.4], [X + hh * 0.98 + sway, G - hh * 0.62], [X + hh * 1.08 + sway, G - hh * 0.24, 1], [X + hh * 0.5 + sway, G - hh * 0.14], [X, G - hh * 0.2], [X - hh * 0.5 - sway, G - hh * 0.12], [X - hh * 1.08 - sway, G - hh * 0.22, 1], [X - hh * 0.96 - sway, G - hh * 0.62], [X - hh * 0.7, hip + hh * 0.4], [X - hh * 0.54, waist, 1], [X - sw * 0.8, S + hh * 0.8]]);
    const g = P.fill(shape, robe, { t: 0.54, r: 15, c: 0.62 });
    P.tint(area((x, y) => x > X + hh * 0.28 + (y - S) * 0.07), -0.14, g);
    const fold = (bottom: number, waistAt: number, w: number, v: number, from = 0.1) => P.tint(lock([X + hh * bottom, G - hh * from], [X + hh * waistAt, waist + hh * 0.2], hh * w, 2), v, g);
    fold(-0.74, -0.32, 0.13, -0.22); fold(0.68, 0.3, 0.13, -0.22);
    if (age > 1) { fold(-0.34, -0.16, 0.1, -0.18); fold(0.36, 0.16, 0.09, -0.18); }
    if (fine) {
      fold(-0.54, -0.24, 0.055, 0.18, 0.2); fold(0.52, 0.23, 0.055, 0.18, 0.2); fold(-0.92, -0.38, 0.055, 0.18, 0.2);
      P.tint(lock([X - hh * 0.34, waist - 1], [X - sw * 0.5, S + hh * 0.6], hh * 0.06, 2), -0.18, g); P.tint(lock([X + hh * 0.32, waist - 1], [X + sw * 0.56, S + hh * 0.6], hh * 0.06, -2), -0.18, g);
    }
    P.fill(clip(hem(shape, P.atLeast(hh * 0.17, 1.2)), (_, y) => y > hip + hh), trim, { t: 0.55, r: 5, c: 0.25, noLine: age < 2 });
    if (tier >= 2) { const w = P.atLeast(hh * 0.075, 0.5); P.fill(clip(shape, (x, y) => y > S + hh * 0.25 && Math.abs(x - X) < w), gold, { t: 0.58, r: 3, noLine: !fine }); }
    if (tier >= 3) {
      const stars: Pt[] = [[-0.46, 1.1, 0.16], [0.5, 0.75, 0.13], [-0.36, 2, 0.12], [0.42, 1.75, 0.16], [0.74, 2.35, 0.1], [-0.72, 2.4, 0.13]];
      for (const [a, b, k] of stars.slice(0, [2, 4, 6, 6][age - 1])) {
        const x = X + hh * a, y = hip + b * (G - hip) / 3;
        if (age === 1) P.px(P.col(x), P.rowOf(y), gold[3]); else P.fill(spark(x, y, P.atLeast(hh * k!, 1.3)), gold, { t: 0.75, r: 2, c: 0.2, noLine: true });
      }
    }
    // Faixa da cintura, com a ponta solta
    if (age > 1) {
      const e = P.fill(soft([[X - hh * 0.36, waist + hh * 0.1, 1], [X - hh * 0.14, waist + hh * 0.12, 1], [X - hh * 0.2, waist + hh * 0.95, 1], [X - hh * 0.34, waist + hh * 0.82], [X - hh * 0.46, waist + hh * 0.98, 1]]), navy, { t: 0.62, r: 4 });
      if (fine) P.tint(lock([X - hh * 0.32, waist + hh * 0.9], [X - hh * 0.25, waist + hh * 0.1], hh * 0.04, 0), -0.2, e);
    }
    const sash = P.fill(soft([[X - hh * 0.55, waist - hh * 0.12, 1], [X, waist - hh * 0.02], [X + hh * 0.55, waist - hh * 0.12, 1], [X + hh * 0.57, waist + hh * 0.14, 1], [X, waist + hh * 0.25], [X - hh * 0.57, waist + hh * 0.14, 1]]), navy, { t: 0.64, r: 5 });
    if (fine) for (const k of [0.02, 0.1]) P.tint(area((x, y) => Math.abs(y - waist - hh * k - (1 - ((x - X) / hh / 0.55) ** 2) * hh * 0.08) < 0.6), -0.22, sash);
    if (age > 1) P.fill(ellipse(X - hh * 0.25, waist + hh * 0.09, hh * 0.12), navy, { t: 0.72, r: 4 });
  }

  /** Pescoço, gola e, com capa, o manto e o broche */
  function drawCollar() {
    const neck = P.fill(poly([[X - hh * 0.19, chin - hh * 0.2], [X + hh * 0.19, chin - hh * 0.2], [X + hh * 0.24, S], [X, S + hh * 0.3], [X - hh * 0.24, S]]), skin, { t: 0.44, r: 6 });
    P.tint(area((x, y) => y < chin + hh * 0.14 - (x - X) * 0.1), -0.24, neck);
    if (hasCape) {
      const m = P.fill(soft([[X - hh * 0.2, S - hh * 0.2, 1], [X - sw * 0.72, S - hh * 0.1], [X - sw * 1.12, S + hh * 0.16], [X - sw * 1.18, S + hh * 0.5, 1], [X - sw * 0.6, S + hh * 0.42], [X, S + hh * 0.36, 1], [X + sw * 0.6, S + hh * 0.42], [X + sw * 1.16, S + hh * 0.48, 1], [X + sw * 1.1, S + hh * 0.14], [X + sw * 0.72, S - hh * 0.12], [X + hh * 0.2, S - hh * 0.2, 1], [X, S + hh * 0.24, 1]]), cape, { t: 0.6, r: 9, c: 0.7 });
      if (fine) for (const a of [-0.8, -0.45, 0.45, 0.8]) P.tint(lock([X + sw * a, S + hh * 0.5], [X + sw * a * 0.6, S - hh * 0.05], hh * 0.05, 1), -0.18, m);
    }
    for (const d of [-1, 1]) P.fill(soft([[X + d * hh * 0.16, chin + hh * 0.02, 1], [X + d * hh * 0.36, chin + hh * 0.06, 1], [X + d * hh * 0.4, S], [X + d * hh * 0.08, S + hh * 0.42, 1], [X, S + hh * 0.3, 1], [X + d * hh * 0.22, S - hh * 0.04]]), tier >= 2 && age > 1 ? gold : robe, { t: d < 0 ? 0.66 : 0.46, r: 4 });
    if (hasCape) { P.fill(ellipse(X, S + hh * 0.38, hh * 0.13), gold, { t: 0.66, r: 4 }); if (fine) P.fill(ellipse(X, S + hh * 0.38, hh * 0.065), gem, { t: 0.7, r: 2 }); }
  }

  /** Braço que segura o objeto: a manga cai do pulso */
  function drawRightArm() {
    const ex = X + sw + hh * 0.34, ey = waist - hh * (raised ? 0.5 : 0.05), lx = handX, ly = handY;
    if (age > 1) P.fill(limb([ex + hh * 0.1, ey - hh * 0.1, hh * 0.13], [lx - hh * 0.08, ly + hh * 0.14, hh * 0.12]), skin, { t: 0.48, r: 4 });
    const s = soft([[X + sw * 0.5, S, 1], [X + sw * 0.98, S + hh * (raised ? 0 : 0.08)], [X + sw + hh * 0.3, S + hh * (raised ? 0.3 : 0.75)], [lx - hh * 0.36, ly - hh * 0.02, 1], [lx - hh * 0.16, ly + hh * 0.3], [lx - hh * 0.08, ly + hh * 0.98, 1], [ex + hh * 0.05, ey + hh * 0.42], [X + sw * 0.8, waist]]);
    const g = P.fill(s, robe, { t: 0.46, r: 8, c: 0.65 });
    if (age > 1) P.tint(lock([ex + hh * 0.12, ey + hh * 0.4], [X + sw * 0.9, S + hh * 0.4], hh * 0.1, 2), -0.2, g);
    if (fine) { P.tint(lock([lx - hh * 0.2, ly + hh * 0.7], [X + sw + hh * 0.3, S + hh * 0.9], hh * 0.05, 1), 0.16, g); P.tint(lock([X + sw * 0.8, waist - 3], [X + sw + hh * 0.2, waist - 10], 1.8, 1), -0.2, g); }
    const k = P.atLeast(hh * 0.12);
    P.fill(clip(s, (x, y) => y > ly - hh * 0.06 && x > lx - hh * 0.42 && !s.row(y - hh * 0.03)?.(x + k)), trim, { t: 0.55, r: 3, c: 0.3, noLine: age < 2 });
    const hand = P.fill(soft([[lx - hh * 0.2, ly - hh * 0.13], [lx + hh * 0.1, ly - hh * 0.17], [lx + hh * 0.18, ly + hh * 0.02], [lx + hh * 0.1, ly + hh * 0.2], [lx - hh * 0.18, ly + hh * 0.16]]), skin, { t: 0.56, r: 4 });
    if (fine) for (const q of [-0.05, 0.07]) P.tint(area((x, y) => Math.abs(y - ly - hh * q) < (age > 3 ? 0.45 : 0.6) && x > lx - hh * 0.05), -0.3, hand);
  }

  function drawSparks() {
    const R0 = [1, 1, 3, 5][age - 1];
    SPARKS.slice(0, tier === 4 ? 6 : tier === 3 ? 2 : 0).forEach(([x, y], i) => {
      if (frame !== undefined && (frame + i) % 4 >= 2) return;
      const cx = P.col(x), cy2 = P.rowOf(y), R = R0 - (fine && i % 2 ? 1 : 0);
      for (let k = -R; k <= R; k++) { const c = Math.abs(k) > R / 2 ? gem[2] : gem[4]; P.px(cx + k, cy2, c); P.px(cx, cy2 + k, c); }
    });
  }
}
