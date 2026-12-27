// O mesmo herói em pixel art com quatro níveis de definição. Gera docs/estilos/heroi-por-idade.html.
// Rodar da raiz do projeto: node docs/estilos/heroi-por-idade.gerador.cjs
const fs = require('fs');
const { Px, poly, soft, limb, lock, circle, scene, any, castle, ground, windows, shadow } = require('./pixel-base.cjs');

const EYES = {
  1: { r: ['KK', 'WI'], gap: 1.15, dy: 0 },
  2: { r: ['KKK', 'WiK', 'WIi'], gap: 1.5, dy: -1 },
  3: { r: ['.KKKK.', 'KKKKKK', 'KWIKIW', '.WICIW', '..SSS.'], gap: 2, dy: -2 },
  4: { r: ['...KKKKKK..', '.KKKKKKKKKK', 'KKKwiKKiwKK', 'KKwWiKLiWwK', '..WWIKKIWW.', '..WWICCIW..', '...SSSSSS..'], gap: 4, dy: -3 },
};

function hero(P, L, A) {
  const { heads, tall, sh, face } = A, G = 306, hh = tall / heads, T = G - tall, X = 108, chin = T + hh, S = chin + hh * 0.42, hip = G - tall * 0.475, sw = hh * sh, fine = L >= 3;
  const knee = (hip + G) / 2 - 2, waist = hip - hh * 0.62;
  const staffX = X + sw + hh * 1.02, gem = [staffX + 3, T - hh * 0.1];
  // Capa ao vento, por trás
  const cape = P.fill(soft([[X - sw * 0.7, S - 4, 1], [X + sw * 0.8, S - 2, 1], [X + sw * 1.05, S + hh * 1.6], [X + sw * 0.95, knee], [X + sw * 0.75, G - hh * 0.35, 1], [X, G - hh * 0.75], [X - sw * 0.7, G - hh * 0.3, 1], [X - sw * 1.35, G - hh * 0.62], [X - sw * 2.25, G - hh * 0.5, 1], [X - sw * 1.75, knee - 6], [X - sw * 1.25, hip - 8]]), 'blue', { t: 0.3, r: 16, c: 0.6 });
  [[-0.95, -1.9, 0.09], [-0.65, -1.2, 0.1], [-0.35, -0.65, 0.08], [0.5, 0.62, 0.07]].slice(0, L < 2 ? 2 : 4).forEach(([a, b, w]) => P.tint(lock([X + sw * b, G], [X + sw * a, S + hh * 0.6], hh * w * 1.6, 3), -0.2, cape));
  if (fine) [[-1.12, -2.05], [-0.8, -1.55], [-0.5, -0.92]].forEach(([a, b]) => P.tint(lock([X + sw * b, G - 4], [X + sw * a, S + hh], hh * 0.09, 3), 0.17, cape));
  // Pernas e botas
  const leg = (hx, kx, fx, t) => {
    const g = P.fill(limb([hx, hip, hh * 0.31], [kx, knee, hh * 0.2], [fx, G - hh * 0.35, hh * 0.15]), 'pants', { t, r: 8 });
    if (fine) { P.tint(lock([kx - hh * 0.2, knee - 3], [kx + hh * 0.2, knee + 1], 1.6, 1), -0.2, g); P.tint(lock([hx - hh * 0.2, hip + hh * 0.5], [hx + hh * 0.15, hip + hh * 0.9], 1.7, -1), -0.16, g); }
    const d = fx < X ? -1 : 1, top = knee + hh * 0.42;
    const b = P.fill(soft([[kx - hh * 0.25, top, 1], [kx + hh * 0.25, top, 1], [fx + hh * 0.2, G - hh * 0.4], [fx + hh * (d > 0 ? 0.52 : 0.24), G - hh * 0.12], [fx + hh * (d > 0 ? 0.52 : 0.24), G, 1], [fx - hh * (d > 0 ? 0.24 : 0.52), G, 1], [fx - hh * (d > 0 ? 0.24 : 0.52), G - hh * 0.12], [fx - hh * 0.2, G - hh * 0.4]]), 'brown', { t: t + 0.05, r: 8 });
    P.tint((x, y) => y > G - hh * 0.09, -0.3, b);
    if (L > 1) P.fill(poly([[kx - hh * 0.29, top - hh * 0.05], [kx + hh * 0.29, top - hh * 0.09], [kx + hh * 0.27, top + hh * 0.13], [kx - hh * 0.27, top + hh * 0.15]]), 'brown', { t: 0.66, r: 3 });
    if (fine) [0.42, 0.58].forEach(k => { const yy = top + (G - top) * k; P.fill(poly([[fx - hh * 0.23, yy], [fx + hh * 0.24, yy - 1.4], [fx + hh * 0.24, yy + 1.4], [fx - hh * 0.23, yy + 2.6]]), 'brown', { t: 0.3, r: 2, noLine: L < 4 }); if (L > 3) P.fill(circle(fx + hh * 0.02 * d, yy + 0.6, 1.5), 'gold', { r: 1 }); });
  };
  leg(X + hh * 0.3, X + hh * 0.42, X + hh * 0.5, 0.36); leg(X - hh * 0.27, X - hh * 0.4, X - hh * 0.5, 0.46);
  // Braço que descansa, com braçadeira
  const lh = [X - sw - hh * 0.28, hip + hh * 0.28];
  const a1 = P.fill(limb([X - sw * 0.8, S + hh * 0.3, hh * 0.24], [X - sw - hh * 0.22, waist + 1, hh * 0.18], [lh[0], lh[1] - hh * 0.3, hh * 0.14]), 'cream', { t: 0.5, r: 7 });
  if (fine) { P.tint(lock([X - sw - hh * 0.4, waist - 2], [X - sw, waist + 3], 1.7, -1), -0.24, a1); P.tint(lock([X - sw - hh * 0.3, waist - 8], [X - sw + 1, waist - 4], 1.4, -1), -0.16, a1); }
  P.fill(limb([lh[0] + hh * 0.03, lh[1] - hh * 0.56, hh * 0.2], [lh[0], lh[1] - hh * 0.2, hh * 0.16]), 'brown', { t: 0.5, r: 5 });
  P.fill(soft([[lh[0] - hh * 0.13, lh[1] - hh * 0.14], [lh[0] + hh * 0.13, lh[1] - hh * 0.15], [lh[0] + hh * 0.17, lh[1] + hh * 0.08], [lh[0] + hh * 0.06, lh[1] + hh * 0.26], [lh[0] - hh * 0.12, lh[1] + hh * 0.22], [lh[0] - hh * 0.17, lh[1] + 1]]), 'skin', { t: 0.54, r: 4 });
  // Túnica: peito, cintura e abas
  const tun = P.fill(soft([[X - sw * 0.9, S - 1, 1], [X, S - hh * 0.12], [X + sw * 0.9, S - 1, 1], [X + sw * 0.78, S + hh * 0.75], [X + hh * 0.5, waist, 1], [X + hh * 0.68, hip + hh * 0.2], [X + hh * 0.74, hip + hh * 0.85, 1], [X + hh * 0.1, hip + hh * 0.98, 1], [X + hh * 0.03, hip + hh * 0.66, 1], [X - hh * 0.06, hip + hh * 1.02, 1], [X - hh * 0.7, hip + hh * 0.92, 1], [X - hh * 0.64, hip + hh * 0.2], [X - hh * 0.5, waist, 1], [X - sw * 0.78, S + hh * 0.75]]), 'cream', { t: 0.55, r: 14, c: 0.6 });
  P.tint((x, y) => x > X + hh * 0.2 + (y - S) * 0.06, -0.15, tun);
  if (L > 1) [[-0.4, 0.5, -0.46, 0.86], [0.36, 0.5, 0.42, 0.8]].forEach(([a, , c, d]) => P.tint(lock([X + hh * c, hip + hh * d], [X + hh * a * 0.8, waist + hh * 0.25], hh * 0.07, 1), -0.2, tun));
  if (fine) { P.tint(lock([X - hh * 0.36, waist - 1], [X - sw * 0.5, S + hh * 0.7], 2.2, 2), -0.17, tun); P.tint(lock([X + hh * 0.3, waist - 2], [X + sw * 0.62, S + hh * 0.6], 2.2, -2), -0.17, tun); P.tint(lock([X - hh * 0.2, hip + hh * 0.7], [X - hh * 0.16, waist + hh * 0.3], 1.6, 0), 0.2, tun); }
  if (L > 3) { P.tint((x, y) => y > S && y < waist && Math.abs(x - X - hh * 0.03) < 0.7, -0.4, tun); [0.62, 0.82, 1.02].forEach(k => P.fill(circle(X + hh * 0.12, S + hh * k, 1.3), 'gold', { r: 1 })); P.tint((x, y) => y > hip + hh * 0.56 + Math.abs(x - X) * 0.12 && y < hip + hh * 0.63 + Math.abs(x - X) * 0.12, -0.35, tun); }
  // Alça, cinto e bolsa
  if (L > 1) P.fill(poly([[X - sw * 0.72, S + 1], [X - sw * 0.72 + hh * 0.24, S - 1], [X + hh * 0.54, waist - hh * 0.02], [X + hh * 0.5, waist + hh * 0.14]]), 'brown', { t: 0.46, r: 3 });
  P.fill(soft([[X - hh * 0.51, waist - hh * 0.08, 1], [X, waist + hh * 0.02], [X + hh * 0.51, waist - hh * 0.08, 1], [X + hh * 0.53, waist + hh * 0.14, 1], [X, waist + hh * 0.25], [X - hh * 0.53, waist + hh * 0.14, 1]]), 'brown', { t: 0.42, r: 4 });
  P.fill(poly([[X - hh * 0.13, waist - hh * 0.03], [X + hh * 0.15, waist - hh * 0.03], [X + hh * 0.15, waist + hh * 0.26], [X - hh * 0.13, waist + hh * 0.26]]), 'gold', { t: 0.6, r: 3 });
  if (L > 3) P.fill(poly([[X - hh * 0.05, waist + hh * 0.05], [X + hh * 0.07, waist + hh * 0.05], [X + hh * 0.07, waist + hh * 0.18], [X - hh * 0.05, waist + hh * 0.18]]), 'brown', { t: 0.2, r: 1 });
  if (L > 1) { P.fill(soft([[X + hh * 0.38, waist + hh * 0.12, 1], [X + hh * 0.86, waist + hh * 0.08, 1], [X + hh * 0.88, waist + hh * 0.56], [X + hh * 0.42, waist + hh * 0.62]]), 'brown', { t: 0.5, r: 5 }); P.fill(soft([[X + hh * 0.36, waist + hh * 0.1, 1], [X + hh * 0.88, waist + hh * 0.05, 1], [X + hh * 0.87, waist + hh * 0.27], [X + hh * 0.62, waist + hh * 0.38], [X + hh * 0.39, waist + hh * 0.3]]), 'brown', { t: 0.64, r: 4 }); if (fine) P.fill(circle(X + hh * 0.63, waist + hh * 0.32, 1.7), 'gold', { r: 1 }); }
  // Pescoço
  const nk = P.fill(poly([[X - hh * 0.2, chin - hh * 0.2], [X + hh * 0.2, chin - hh * 0.2], [X + hh * 0.26, S + hh * 0.05], [X, S + hh * 0.34], [X - hh * 0.26, S + hh * 0.05]]), 'skin', { t: 0.42, r: 6 });
  P.tint((x, y) => y < chin + hh * 0.13 - (x - X) * 0.1, -0.24, nk);
  // Manto nos ombros
  const man = P.fill(soft([[X - hh * 0.2, chin + hh * 0.08, 1], [X - sw * 0.72, S - hh * 0.12], [X - sw * 1.16, S + hh * 0.16], [X - sw * 1.3, S + hh * 0.74, 1], [X - sw * 0.72, S + hh * 0.56], [X - hh * 0.1, S + hh * 0.42, 1], [X, S + hh * 0.3, 1], [X + hh * 0.1, S + hh * 0.42, 1], [X + sw * 0.72, S + hh * 0.52], [X + sw * 1.24, S + hh * 0.66, 1], [X + sw * 1.14, S + hh * 0.14], [X + sw * 0.72, S - hh * 0.14], [X + hh * 0.2, chin + hh * 0.08, 1], [X + hh * 0.24, S], [X, S + hh * 0.26, 1], [X - hh * 0.24, S]]), 'blue', { t: 0.55, r: 11, c: 0.7 });
  if (L > 1) [[-1, -0.6, 0.6], [-0.62, -0.35, 0.5], [0.62, 0.35, 0.46], [1, 0.6, 0.55]].forEach(([a, b, k]) => P.tint(lock([X + sw * a, S + hh * k], [X + sw * b, S - hh * 0.05], hh * 0.07, 1), -0.2, man));
  if (L > 3) [-0.82, -0.46, 0.48].forEach(a => P.tint(lock([X + sw * a, S + hh * 0.5], [X + sw * a * 0.62, S], 1.5, 1), 0.2, man));
  if (fine) { [-1, 1].forEach(d => P.fill(soft([[X + d * hh * 0.18, chin + hh * 0.02, 1], [X + d * hh * 0.42, chin - hh * 0.06, 1], [X + d * hh * 0.44, chin + hh * 0.22], [X + d * hh * 0.08, S + hh * 0.36, 1], [X + d * hh * 0.02, S + hh * 0.26, 1], [X + d * hh * 0.24, chin + hh * 0.26]]), 'blue', { t: d < 0 ? 0.66 : 0.42, r: 4 })); }
  P.fill(circle(X, S + hh * 0.36, hh * (L < 2 ? 0.13 : 0.13)), 'gold', { t: 0.65, r: 4 });
  if (L > 3) P.fill(poly([[X, S + hh * 0.28], [X + 1.3, S + hh * 0.34], [X + 3.2, S + hh * 0.36], [X + 1.3, S + hh * 0.39], [X, S + hh * 0.45], [X - 1.3, S + hh * 0.39], [X - 3.2, S + hh * 0.36], [X - 1.3, S + hh * 0.34]]), 'steel', { t: 1, r: 1, noLine: true });
  // Cajado
  const hy = S + hh * 0.95, st = P.fill(limb([staffX + 2, T + hh * 0.35, L < 2 ? 2.2 : 2.3], [staffX, hy, 2.5], [staffX - 5, G - 2, 2.1]), 'brown', { t: 0.55, r: 3 });
  if (fine) [0.2, 0.42, 0.66, 0.83].forEach(k => P.tint((x, y) => Math.abs(y - (T + tall * k)) < 1.1, -0.3, st));
  [-1, 1].forEach(d => P.fill(soft([[staffX + 2, T + hh * 0.52, 1], [staffX + 2 + d * hh * 0.3, T + hh * 0.2], [staffX + 2 + d * hh * 0.36, T - hh * 0.12], [staffX + 2 + d * hh * 0.2, T - hh * 0.42, 1], [staffX + 2 + d * hh * 0.22, T], [staffX + 2, T + hh * 0.26, 1]]), 'gold', { t: d < 0 ? 0.62 : 0.42, r: 3 }));
  const gm = P.fill(poly([[gem[0], T - hh * 0.62], [gem[0] + hh * 0.19, T - hh * 0.22], [gem[0] + hh * 0.13, T + hh * 0.12], [gem[0], T + hh * 0.24], [gem[0] - hh * 0.13, T + hh * 0.12], [gem[0] - hh * 0.19, T - hh * 0.22]]), 'cyan', { t: 0.62, r: 4 });
  P.tint(x => x < gem[0] - hh * 0.03, 0.28, gm); if (L > 1) P.tint(x => x > gem[0] + hh * 0.07, -0.22, gm);
  // Braço do cajado
  const el = [X + sw + hh * 0.42, waist - hh * 0.1], hd = [staffX, hy];
  const a2 = P.fill(limb([X + sw * 0.88, S + hh * 0.2, hh * 0.24], [el[0], el[1], hh * 0.19], [hd[0] - hh * 0.1, hd[1] + hh * 0.16, hh * 0.14]), 'cream', { t: 0.45, r: 7 });
  if (fine) { P.tint(lock([el[0] - hh * 0.32, el[1] - 4], [el[0] + hh * 0.12, el[1] - 5], 1.7, 1), -0.22, a2); P.tint(lock([el[0] - hh * 0.2, el[1] - 9], [el[0] + 2, el[1] - 12], 1.3, 1), -0.14, a2); }
  P.fill(limb([el[0] + (hd[0] - el[0]) * 0.35, el[1] + (hd[1] - el[1]) * 0.3, hh * 0.2], [hd[0] - hh * 0.1, hd[1] + hh * 0.18, hh * 0.16]), 'brown', { t: 0.48, r: 5 });
  const man2 = P.fill(soft([[X + sw * 0.55, S - hh * 0.1], [X + sw * 1.05, S + hh * 0.04], [X + sw * 1.26, S + hh * 0.62, 1], [X + sw * 0.86, S + hh * 0.5], [X + sw * 0.5, S + hh * 0.42]]), 'blue', { t: 0.42, r: 10, c: 0.7, noLine: false }); P.tint(lock([X + sw * 0.95, S + hh * 0.55], [X + sw * 0.7, S], hh * 0.07, 1), -0.16, man2);
  P.fill(soft([[hd[0] - hh * 0.2, hd[1] - hh * 0.14], [hd[0] + hh * 0.1, hd[1] - hh * 0.18], [hd[0] + hh * 0.18, hd[1] + hh * 0.02], [hd[0] + hh * 0.1, hd[1] + hh * 0.2], [hd[0] - hh * 0.18, hd[1] + hh * 0.17]]), 'skin', { t: 0.55, r: 4 });
  if (fine) [-0.05, 0.07].forEach(k => P.tint((x, y) => Math.abs(y - hd[1] - hh * k) < (L > 3 ? 0.45 : 0.6) && x > hd[0] - hh * 0.05, -0.3, P.g));

  // Cabeça
  const cy = T + hh * 0.5, H = (a, b) => [X + a * hh, cy + b * hh];
  P.fill(soft([H(-face - 0.07, -0.1), H(-0.3, -0.5), H(0.04, -0.58), H(0.34, -0.48), H(face + 0.07, -0.1), [...H(face + 0.04, 0.36), 1], [...H(0.2, 0.3), 1], [...H(-0.2, 0.32), 1], [...H(-face - 0.05, 0.4), 1]]), 'hair', { t: 0.22, r: 8 });
  if (L > 1) [-1, 1].forEach(d => P.fill(soft([H(d * (face - 0.02), -0.02), H(d * (face + 0.09), -0.03), H(d * (face + 0.06), 0.14), H(d * (face - 0.03), 0.17)]), 'skin', { t: d < 0 ? 0.52 : 0.36, r: 3 }));
  const jaw = A.jaw, fc = P.fill(soft([H(-face, -0.25), H(0, -0.42), H(face, -0.25), H(face - 0.01, 0.08), H(jaw, 0.36), [...H(0.07, 0.5)], [...H(-0.07, 0.5)], H(-jaw, 0.36), H(-face + 0.01, 0.08)]), 'skin', { t: 0.62, r: 9, c: 0.45 });
  P.tint(poly([H(0.6, -0.5), H(0.6, 0.6), H(0, 0.6), H(jaw * 0.5, 0.4), H(face * A.shade, 0.14), H(face * (A.shade + 0.1), -0.06), H(face * A.shade, -0.4)]), -0.2, fc);
  if (fine) { P.tint(poly([H(-jaw, 0.36), H(-0.08, 0.44), H(jaw, 0.34), H(0.1, 0.56), H(-0.1, 0.56)]), -0.1, fc); P.tint(poly([H(-face * 0.86, 0.12), H(-face * 0.38, 0.17), H(-face * 0.62, 0.23)]), 0.14, fc); }
  // Traços do rosto, ponto a ponto
  const E = EYES[L], s = P.s, C = { K: '#0c0818', W: '#f4f1fa', w: '#a7a3c6', I: '#2b8fd0', i: '#14497e', C: '#8ff0fa', L: '#ffffff', S: '#7b3f34' };
  const ex = X * s, ey = (cy + hh * 0.04) * s + E.dy * 0.5, ew = E.r[0].length, g2 = Math.round(E.gap);
  const lx = Math.round(ex - g2 / 1 - ew + (L > 3 ? 0 : L === 1 ? 0 : 0)), rx = Math.round(ex + g2 - (L === 1 ? 0 : 0)), eY = Math.round(ey - E.r.length / 2);
  const dark = '#5a2a28', mid = '#96573f';
  P.stamp(E.r, lx, eY, C, false); P.stamp(E.r, rx, eY, C, true);
  if (L === 3) { P.stamp(['....KK', 'KKKKKK'].map((r, i) => i ? 'KKKKK.' : '...KKK'), lx, eY - 3, C); P.stamp(['...KKK', 'KKKKK.'], rx, eY - 3, C, true); P.px(ex, eY + 6, mid); P.px(ex + 1, eY + 6, dark); [-2, -1, 0, 1].forEach(k => P.px(ex + k, eY + 9, dark)); P.px(ex + 2, eY + 8, dark); }
  if (L === 4) {
    P.stamp(['..KKKKKKK..', 'KKKKKKKKKKK', '.......KKKK'], lx, eY - 5, C); P.stamp(['..KKKKKKK..', 'KKKKKKKKKKK', '.......KKKK'], rx, eY - 5, C, true);
    [[1, 6], [1, 7], [2, 8], [2, 9], [3, 10]].forEach(([a, b]) => P.px(ex + a, eY + b, mid)); [-2, -1, 1, 2].forEach(k => P.px(ex + k, eY + 11, dark)); P.px(ex, eY + 12, mid); P.px(ex - 1, eY + 9, '#f6cda0');
    [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4].forEach(k => P.px(ex + k, eY + 16, '#3d1a24')); P.px(ex + 5, eY + 15, '#3d1a24'); [-2, -1, 0, 1, 2].forEach(k => P.px(ex + k, eY + 18, mid)); [-1, 0, 1].forEach(k => P.px(ex + k, eY + 14, mid));
    [[9, 9], [10, 9], [11, 8], [9, 11], [10, 11], [11, 10]].forEach(([a, b]) => P.px(ex + a, eY + b, dark));
  }
  if (L === 2) { P.px(ex, eY + 4, mid); [-1, 0].forEach(k => P.px(ex + k, eY + 6, dark)); P.px(ex + 1, eY + 6, mid); }
  if (L === 1) { P.px(ex - 0.5, eY + 3, dark); }
  // Cabelo: mechas para trás, franja e mecha dourada
  const HL = (a, b, c, d, w, k, t, r = 'hair') => P.fill(lock(H(a, b), H(c, d), hh * w, hh * k), r, { t, r: 5, c: 0.7, noLine: L < 2 });
  const up = A.spike; [[-0.3, -0.3, -0.62, -0.42, 0.15, 0.07], [-0.2, -0.4, -0.42, -0.74, 0.16, 0.08], [0, -0.42, 0.06, -0.86, 0.17, -0.07], [0.16, -0.4, 0.46, -0.76, 0.17, -0.08], [0.28, -0.3, 0.68, -0.48, 0.15, -0.07]].forEach(([a, b, c, d, w, k]) => HL(a, b, a + (c - a) * up, b + (d - b) * up, w, k, 0.4));
  const cap = P.fill(soft([H(-face - 0.05, -0.08), H(-0.36, -0.42), H(0, -0.57), H(0.36, -0.42), H(face + 0.05, -0.08), H(0.3, -0.24), H(0, -0.31), H(-0.3, -0.22)]), 'hair', { t: 0.46, r: 10, c: 0.75, noLine: true });
  [[-0.32, -0.26, -0.45, 0.3, 0.1, 0.06, 0.45], [0.33, -0.26, 0.45, 0.28, 0.1, -0.06, 0.3], [-0.25, -0.3, -0.33, 0.02, 0.11, 0.05, 0.5], [0.24, -0.3, 0.33, 0, 0.11, -0.05, 0.32], [-0.13, -0.32, -0.13, -0.02, 0.11, 0.05, 0.52], [0, -0.33, 0.05, -0.07, 0.1, -0.02, 0.44]].slice(0, L < 2 ? 4 : 6).forEach(a => HL(...a));
  HL(0.12, -0.36, 0.2, L < 2 ? -0.06 : 0.05, 0.12, -0.04, 0.62, 'gold');
  P.fill((x, y) => cap && y < cy - hh * 0.27 && soft([H(-0.36, -0.36), H(0, -0.53), H(0.36, -0.36), H(0.26, -0.26), H(0, -0.32), H(-0.26, -0.25)])(x, y) && !(L < 2 && lock(H(0.1, -0.42), H(0.2, 0), hh * 0.08, 0)(x, y)), 'hair', { t: 0.5, r: 7, c: 0.3, noLine: true });
  const top = P.g; if (L > 1) P.tint(poly([H(-0.34, -0.31), H(-0.2, -0.42), H(-0.15, -0.38), H(-0.02, -0.46), H(0.02, -0.42), H(0.1, -0.45), H(0.06, -0.38), H(-0.03, -0.35), H(-0.08, -0.38), H(-0.2, -0.32), H(-0.23, -0.35)]), 0.34, top);
  if (L > 3) [[-0.28, -0.24, -0.4, 0.2], [-0.18, -0.26, -0.28, 0], [-0.08, -0.28, -0.13, -0.06], [0.28, -0.24, 0.41, 0.18]].forEach(([a, b, c, d]) => P.tint(lock(H(a, b), H(c, d), hh * 0.022, hh * 0.04), 0.24));
  return gem;
}

const AGES = [
  { t: '6 a 8 anos', y: '1º ao 3º ano', w: 60, tones: 4, dither: 0, line: 0.1, rim: false, heads: 5.2, tall: 214, sh: 0.74, face: 0.43, jaw: 0.33, shade: 0.7, spike: 0.75, glow: 40, sky: ['#4f7fb0', '#e8b27c', '#f0c890'], layers: [['#a06a78', castle], ['#4a5a4c', ground(292)], ['#2c3a38', shadow]], d: 'Poucos pontos e formas claras: capa, cajado e mecha dourada são reconhecidos na hora.', n: '4 tons por cor' },
  { t: '9 a 11 anos', y: '4º ao 6º ano', w: 96, tones: 5, dither: 0, line: 0.08, rim: true, heads: 5.9, tall: 232, sh: 0.84, face: 0.41, jaw: 0.29, shade: 0.55, spike: 0.85, glow: 48, sky: ['#0e2242', '#1f5670', '#4b8a90'], layers: [['#efe8c4', circle(52, 66, 25)], ['#d3caa0', any(circle(44, 60, 4), circle(60, 74, 5.5))], ['#153a50', castle], ['#0b2030', (x, y, p) => p(14, 300, 120)(x, y) || p(222, 300, 104)(x, y) || p(38, 300, 82)(x, y)], ['#123328', ground(292)], ['#071a18', shadow]], d: 'Aparecem o rosto, a bolsa, as dobras da capa e a luz do cristal batendo na roupa.', n: '5 tons por cor' },
  { t: '12 a 14 anos', y: '7º ao 9º ano', w: 180, tones: 7, dither: 0.55, line: 0.05, rim: true, heads: 6.7, tall: 246, sh: 0.95, face: 0.4, jaw: 0.26, shade: 0.35, spike: 1.12, glow: 58, sky: ['#1d0c26', '#6d1d30', '#d9552c', '#f2a04a'], layers: [['#471a30', castle], ['#ffcf6a', windows([[9, 206], [69, 188], [206, 214]])], ['#26101f', ground(290)], ['#120812', shadow]], d: 'O cabelo ganha mechas, o rosto ganha expressão e a roupa mostra fivela, couro e vincos.', n: '7 tons por cor, com pontilhado' },
  { t: '15 a 18 anos', y: 'Ensino Médio', w: 360, tones: 11, dither: 0.7, line: 0.04, rim: true, heads: 7.4, tall: 256, sh: 1.04, face: 0.39, jaw: 0.25, shade: 0.12, spike: 0.95, glow: 66, sky: ['#0b0e1e', '#1c2a48', '#4b5878', '#a08a8c'], layers: [['#c9c4cc', circle(56, 74, 30)], ['#aaa6b4', any(circle(46, 66, 5), circle(66, 84, 7), circle(60, 60, 3))], ['#232c48', (x, y) => castle(x + 26, y + 26)], ['#141a30', castle], ['#e8b45c', windows([[7, 206], [14, 214], [69, 188], [69, 204], [32, 240], [44, 240], [206, 214], [206, 232], [228, 244]])], ['#0c0f1c', ground(290)], ['#05060c', shadow]], d: 'Definição máxima: olhar, tecido, couro e metal aparecem, com a luz do cristal no rosto.', n: '11 tons por cor, com pontilhado' },
];

const cards = AGES.map((A, i) => {
  const L = i + 1, P = new Px(A), gem = hero(P, L, A); scene(P, L, A, gem);
  const up = 1440 / A.w, light = { x: gem[0], y: gem[1], r: 150 };
  const b = P.png(up, light);
  return `<article><img alt="Herói em pixel art no nível de ${A.t}" src="data:image/png;base64,${b.toString('base64')}"><h2>${A.t}</h2><p class="year">${A.y}</p><p>${A.d}</p><p class="spec">${A.w} × ${P.h} pontos<br>${A.n}</p></article>`;
});
fs.writeFileSync('docs/estilos/heroi-por-idade.html', `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>EducaGame · A evolução do herói em pixel art</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#12101c;color:#ece8f4;font:17px/1.5 "Segoe UI",system-ui,sans-serif}
header,main,footer{max-width:1360px;margin:0 auto;padding:24px 20px}header{padding-bottom:0}h1{margin:0 0 8px;font-size:clamp(1.6rem,4vw,2.3rem);line-height:1.15}header p,footer p{margin:0;max-width:66ch;color:#c4bdd4}
main{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}@media(max-width:1080px){main{grid-template-columns:repeat(2,1fr)}}@media(max-width:620px){main{grid-template-columns:1fr}}
img{display:block;width:100%;height:auto;border:3px solid #35304a}h2{margin:12px 0 0;font-size:1.35rem}article p{margin:0 0 8px}.year{font-weight:700;color:#f2c148}.spec{color:#8fe3ee}footer{padding-top:0}
</style></head><body>
<header><h1>A evolução do herói em pixel art</h1><p>É sempre o mesmo personagem. A cada idade ele cresce e ganha definição: mais pontos, mais tons e mais detalhes.</p></header>
<main>${cards.join('\n')}</main>
<footer><p>Desenho original, feito para o EducaGame. É um exemplo para escolher o estilo e ainda não está no sistema.</p></footer>
</body></html>
`);
console.log('ok', fs.statSync('docs/estilos/heroi-por-idade.html').size);
