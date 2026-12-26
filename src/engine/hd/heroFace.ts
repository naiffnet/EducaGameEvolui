import type { ArtAge } from '../ArtAge';
import { mix, rgb, type PixelForge, type Ramp, type Rgb } from './PixelForge';
import { area, lock, poly, soft, type Pt } from './shapes';

/** Olhos ponto a ponto. K linha, W branco, w sombra do branco, I e i íris, C brilho da íris, L reflexo, S pele em sombra */
const EYES: Record<ArtAge, { rows: string[]; gap: number; drop: number }> = {
  1: { rows: ['KK', 'WK'], gap: 1, drop: 0.5 },
  2: { rows: ['KKK', 'WiK', 'WIi'], gap: 2, drop: 1 },
  3: { rows: ['.KKKK.', 'KKKKKK', 'KWIKIW', '.WICIW', '..SSS.'], gap: 2, drop: 0.5 },
  4: { rows: ['...KKKKKK..', '.KKKKKKKKKK', 'KKKwiKKiwKK', 'KKwWiKLiWwK', '..WWIKKIWW.', '..WWICCIW..', '...SSSSSS..'], gap: 4, drop: 1 },
};
const CLOSED: Record<ArtAge, string[]> = { 1: ['..', 'KK'], 2: ['...', '...', 'KKK'], 3: ['......', '......', 'K....K', '.KKKK.'], 4: ['', '', '', 'KK.......KK', '.KKKKKKKKK.', '...SSSSS...'] };
const SMILE: Record<ArtAge, string[]> = { 1: ['MM'], 2: ['MMM', '.M.'], 3: ['MWWWM', '.MRM.'], 4: ['M.........M', 'MWWWWWWWWWM', '.MRRRRRRRM.', '..MMRRRMM..', '....MMM....'] };

export interface FaceSpec {
  age: ArtAge;
  /** Centro do rosto e altura da cabeça, em medida lógica */
  x: number; cy: number; hh: number;
  /** Meia largura do rosto e do queixo, em alturas de cabeça */
  face: number; jaw: number;
  /** Onde começa a sombra do rosto (0 = no meio) */
  shade: number;
  skin: Ramp; hair: Ramp;
  female: boolean;
  /** Cabelo guardado no capuz: só saem as mechas da frente */
  tucked: boolean;
  blink: boolean; happy: boolean;
  /** Chapéu ou capuz faz sombra na testa */
  brim: boolean;
}

/** Cabelo de trás, orelhas, rosto e franja */
export function drawFace(P: PixelForge, f: FaceSpec) {
  const { age, x: X, cy, hh, face, jaw, skin, hair } = f, female = f.female && !f.tucked, fine = age >= 3;
  const H = (a: number, b: number, corner?: 1): Pt => (corner ? [X + a * hh, cy + b * hh, 1] : [X + a * hh, cy + b * hh]);

  const nape = female ? 0.62 : 0.28;
  const back = P.fill(soft([H(-face - 0.06, -0.2), H(0, -0.54), H(face + 0.06, -0.2), H(face + (female ? 0.12 : 0.05), nape, 1), H(0.2, female ? 0.5 : 0.22, 1), H(-0.2, female ? 0.5 : 0.22, 1), H(-face - (female ? 0.13 : 0.06), nape + 0.02, 1)]), hair, { t: 0.28, r: 8 });
  if (female) {
    // O pescoço fica na frente do cabelo comprido
    P.tint(area((x, y) => Math.abs(x - X) < hh * 0.24 && y > cy), -0.2, back);
    const nk = P.fill(poly([H(-0.18, 0.25), H(0.18, 0.25), H(0.18, 0.66), H(-0.18, 0.66)]), skin, { t: 0.38, r: 6, noLine: true });
    P.tint(area((_, y) => y < cy + hh * 0.6), -0.14, nk);
  }
  if (age > 1) for (const d of [-1, 1]) P.fill(soft([H(d * (face - 0.02), 0), H(d * (face + 0.09), -0.01), H(d * (face + 0.06), 0.16), H(d * (face - 0.03), 0.19)]), skin, { t: d < 0 ? 0.52 : 0.38, r: 3 });

  const g = P.fill(soft([H(-face, -0.25), H(0, -0.42), H(face, -0.25), H(face - 0.01, 0.08), H(jaw, 0.36), H(0.07, 0.5), H(-0.07, 0.5), H(-jaw, 0.36), H(-face + 0.01, 0.08)]), skin, { t: 0.64, r: 9, c: 0.42 });
  P.tint(poly([H(0.6, -0.5), H(0.6, 0.6), H(0, 0.6), H(jaw * 0.5, 0.4), H(face * f.shade, 0.14), H(face * (f.shade + 0.1), -0.06), H(face * f.shade, -0.4)]), -0.17, g);
  if (f.brim && age > 1) P.tint(area((x, y) => y < cy - hh * 0.08 + Math.abs(x - X) * 0.12), -0.2, g);
  if (fine) P.tint(poly([H(-jaw, 0.36), H(-0.08, 0.44), H(jaw, 0.34), H(0.1, 0.56), H(-0.1, 0.56)]), -0.1, g);

  drawFeatures(P, f);

  const strand = (a: number, b: number, c: number, d: number, w: number, k: number, t: number) => P.fill(lock(H(a, b), H(c, d), hh * w, hh * k), hair, { t, r: 5, c: 0.7, noLine: age < 2 });
  if (female) {
    // Mechas longas que descem até o peito
    strand(-0.36, -0.2, -0.5, 1.02, 0.12, 0.08, 0.5); strand(0.37, -0.2, 0.52, 0.98, 0.12, -0.08, 0.36);
    if (fine) { strand(-0.4, 0, -0.42, 0.86, 0.06, 0.06, 0.62); strand(0.42, 0, 0.44, 0.84, 0.06, -0.05, 0.46); }
  } else { strand(-0.36, -0.24, -0.47, 0.27, 0.09, 0.05, 0.5); strand(0.36, -0.24, 0.47, 0.25, 0.09, -0.05, 0.34); }
  if (age > 1) { strand(-0.24, -0.26, -0.32, 0.01, 0.11, 0.05, 0.56); strand(0.24, -0.26, 0.31, -0.01, 0.11, -0.05, 0.42); strand(-0.1, -0.28, -0.12, -0.03, 0.1, 0.05, 0.58); strand(0.07, -0.28, 0.12, -0.05, 0.1, -0.03, 0.5); }
}

/** Mechas compridas que saem do capuz e descem até o peito */
export function drawLongLocks(P: PixelForge, { age, x: X, cy, hh, hair }: FaceSpec) {
  for (const d of [-1, 1]) {
    P.fill(lock([X + d * hh * 0.36, cy - hh * 0.06], [X + d * hh * 0.42, cy + hh * 1.12], hh * 0.12, -d * hh * 0.07), hair, { t: d < 0 ? 0.54 : 0.4, r: 5, c: 0.7 });
    if (age > 2) P.fill(lock([X + d * hh * 0.34, cy + hh * 0.1], [X + d * hh * 0.3, cy + hh * 0.96], hh * 0.06, -d * hh * 0.05), hair, { t: d < 0 ? 0.64 : 0.5, r: 4, noLine: true });
  }
}

/** Topo do cabelo, para quem não usa chapéu */
export function drawHairTop(P: PixelForge, { age, x: X, cy, hh, face, hair }: FaceSpec) {
  const H = (a: number, b: number): Pt => [X + a * hh, cy + b * hh];
  const top = P.fill(soft([H(-face - 0.07, -0.02), H(-0.42, -0.36), H(0, -0.6), H(0.42, -0.36), H(face + 0.07, -0.02), H(0.32, -0.2), H(0, -0.3), H(-0.32, -0.18)]), hair, { t: 0.52, r: 10, c: 0.6, noLine: true });
  if (age > 1) P.tint(poly([H(-0.36, -0.28), H(-0.2, -0.44), H(-0.13, -0.38), H(0, -0.48), H(0.12, -0.44), H(0.05, -0.36), H(-0.08, -0.36), H(-0.24, -0.28)]), 0.26, top);
  if (age > 2) for (const [a, b] of [[-0.3, -0.42], [-0.12, -0.2], [0.14, 0.2], [0.3, 0.42]]) P.tint(lock(H(b, -0.16), H(a * 0.6, -0.56), hh * 0.03, 0), -0.2, top);
}

function drawFeatures(P: PixelForge, { age, x, cy, hh, skin, hair, female, blink, happy }: FaceSpec) {
  const { rows, gap, drop } = EYES[age], ink: Rgb = [20, 10, 16];
  const dark = mix(skin[1], skin[0], 0.2), mid = mix(skin[1], skin[2], 0.55), mouth = mix(skin[0], skin[1], 0.35);
  const C: Record<string, Rgb> = { K: ink, W: rgb('#f7f2ee'), w: rgb('#b7a6b4'), I: rgb('#8a5630'), i: rgb('#4a2816'), C: rgb('#d9a05c'), L: [255, 255, 255], S: mix(skin[1], skin[2], 0.4), M: mouth, R: rgb('#c4525a') };
  const ex = P.col(x), ew = rows[0].length, lx = ex - gap - ew, rx = ex + gap, ey = Math.round(P.rowOf(cy + hh * 0.05) + drop - rows.length / 2);
  const dots = (c: Rgb, ...ps: [number, number][]) => ps.forEach(([a, b]) => P.px(ex + a, ey + b, c));
  const eyes = blink ? CLOSED[age] : rows;
  P.stamp(eyes, lx, ey, C); P.stamp(eyes, rx, ey, C, true);
  if (female && age > 1 && !blink) { P.px(lx - 1, ey + (age === 4 ? 2 : 0), ink); P.px(rx + ew, ey + (age === 4 ? 2 : 0), ink); if (age === 4) { P.px(lx - 2, ey + 1, ink); P.px(rx + ew + 1, ey + 1, ink); } }

  // Sobrancelha na cor do cabelo, bem escura
  C.K = mix(hair[0], hair[1], 0.3);
  if (age === 3) { const b = ['...KKK', 'KKKKK.']; P.stamp(b, lx, ey - 3, C); P.stamp(b, rx, ey - 3, C, true); dots(mid, [0, 6]); dots(dark, [1, 6]); }
  if (age === 4) {
    const b = ['..KKKKKKK..', 'KKKKKKKKKKK', '.......KKKK'];
    P.stamp(b, lx, ey - 5, C); P.stamp(b, rx, ey - 5, C, true);
    dots(mid, [1, 6], [1, 7], [2, 8], [2, 9], [3, 10], [0, 12]); dots(dark, [-2, 11], [-1, 11], [1, 11], [2, 11]); dots(skin[4], [-1, 9], [-1, 8]);
  }
  if (age === 2) dots(mid, [0, 4]);

  if (happy) { const m = SMILE[age], y = [3, 5, 8, 14][age - 1]; P.stamp(m, ex - Math.floor(m[0].length / 2), ey + y, C); return; }
  if (age === 1) dots(dark, [-1, 3], [0, 3]);
  if (age === 2) { dots(dark, [-1, 6], [0, 6]); dots(mid, [1, 6]); }
  if (age === 3) dots(dark, [-2, 9], [-1, 9], [0, 9], [1, 9], [2, 8]);
  if (age === 4) { dots(mouth, ...Array.from({ length: 10 }, (_, k): [number, number] => [k - 5, 16]), [5, 15], [6, 15]); dots(mid, [-1, 14], [0, 14], [1, 14], [-2, 18], [-1, 18], [0, 18], [1, 18], [2, 18]); }
}
