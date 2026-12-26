// O Mago Elemental do catálogo em quatro níveis de definição (idade) e nas quatro evoluções (nível).
// Gera docs/estilos/mago-por-idade.html. Rodar da raiz: node docs/estilos/mago-por-idade.gerador.cjs
const fs = require('fs');
const { hex, mix, BAYER, RAMPS, Px, poly, soft, limb, lock, circle, scene, any, castle, ground, windows, shadow } = require('./pixel-base.cjs');

// Cores do catálogo: principal #3b5bdb, secundária #1e2a78, destaque #fcc419, magia #4dabf7
Object.assign(RAMPS, {
  robe: ['#0f1444', '#22318f', '#3b5bdb', '#6d8cf0', '#b9caff'], navy: ['#070a24', '#111946', '#1e2a78', '#3c4eb0', '#7487dc'],
  gold: ['#4a2408', '#9c5f0c', '#dd9c14', '#fcc419', '#fff0a8'], gem: ['#0b2a5c', '#1c63b8', '#4dabf7', '#a5d8ff', '#f4fbff'],
  skin: ['#4a2023', '#96573f', '#cf9068', '#ebbd94', '#ffe3c2'], hair: ['#140a08', '#2c1a13', '#4d2f20', '#7f5438', '#bb8a5c'],
});

const EYES = {
  1: { r: ['KK', 'WK'], gap: 1.15, dy: 1 },
  2: { r: ['KKK', 'WiK', 'WIi'], gap: 1.5, dy: 2 },
  3: { r: ['.KKKK.', 'KKKKKK', 'KWIKIW', '.WICIW', '..SSS.'], gap: 2, dy: 1 },
  4: { r: ['...KKKKKK..', '.KKKKKKKKKK', 'KKKwiKKiwKK', 'KKwWiKLiWwK', '..WWIKKIWW.', '..WWICCIW..', '...SSSSSS..'], gap: 4, dy: 2 },
};

/** Barra: a faixa de baixo de uma forma */
const hem = (f, k) => (x, y) => f(x, y) && !f(x, y + k);
const spark = (x, y, r) => poly([[x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28], [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28]]);

function mage(P, L, A, tier) {
  const { heads, tall, sh, face, jaw } = A, G = 306, hh = tall / heads, T = G - tall, X = 108, chin = T + hh, S = chin + hh * 0.4, hip = G - tall * 0.475, sw = hh * sh, fine = L >= 3;
  const waist = hip - hh * 0.55, staffX = X + sw + hh * 1.02, gem = [staffX + 2, T - hh * 0.08], trim = tier >= 2 ? 'gold' : 'navy';
  // Capa (a partir da 3ª evolução)
  if (tier >= 3) {
    const f = soft([[X - sw * 0.7, S - 3, 1], [X + sw * 0.8, S - 2, 1], [X + sw * 1.2, hip], [X + sw * 1.35, G - hh * 0.4, 1], [X, G - hh * 0.6], [X - sw * 1.2, G - hh * 0.2, 1], [X - sw * 1.75, G - hh * 0.5], [X - sw * 2.45, G - hh * 0.42, 1], [X - sw * 1.9, hip + hh], [X - sw * 1.3, waist]]);
    const c = P.fill(f, 'navy', { t: 0.42, r: 16, c: 0.65 });
    [[-1.0, -2.05, 0.1], [-0.8, -1.5, 0.1], [0.7, 1.15, 0.08]].forEach(([a, b, w]) => P.tint(lock([X + sw * b, G], [X + sw * a, S + hh * 0.6], hh * w * 1.5, 3), -0.2, c));
    if (fine) [[-1.1, -2.25], [-0.9, -1.78]].forEach(([a, b]) => P.tint(lock([X + sw * b, G - 4], [X + sw * a, S + hh], hh * 0.08, 3), 0.2, c));
    if (tier === 4) P.fill(hem(f, Math.max(hh * 0.13, 1 / P.s)), 'gold', { t: 0.5, r: 3, c: 0.3, noLine: L < 3 });
  }
  // Botas que aparecem sob a túnica
  [[-0.34, -1], [0.34, 1]].forEach(([k, d]) => { const x = X + hh * k; const b = P.fill(soft([[x - hh * 0.22, G - hh * 0.5, 1], [x + hh * 0.22, G - hh * 0.5, 1], [x + hh * (d > 0 ? 0.42 : 0.22), G - hh * 0.12], [x + hh * (d > 0 ? 0.44 : 0.22), G, 1], [x - hh * (d < 0 ? 0.44 : 0.22), G, 1], [x - hh * (d < 0 ? 0.42 : 0.22), G - hh * 0.12]]), 'brown', { t: 0.45, r: 6 }); P.tint((_, y) => y > G - hh * 0.07, -0.25, b); });
  // Braço que descansa, com manga larga
  const lh = [X - sw - hh * 0.3, hip + hh * 0.34];
  P.fill(soft([[lh[0] - hh * 0.13, lh[1] - hh * 0.2], [lh[0] + hh * 0.13, lh[1] - hh * 0.2], [lh[0] + hh * 0.17, lh[1] + hh * 0.06], [lh[0] + hh * 0.05, lh[1] + hh * 0.26], [lh[0] - hh * 0.12, lh[1] + hh * 0.22], [lh[0] - hh * 0.17, lh[1]]]), 'skin', { t: 0.54, r: 4 });
  const slL = soft([[X - sw * 0.5, S, 1], [X - sw * 0.98, S + hh * 0.1], [X - sw - hh * 0.3, waist - hh * 0.3], [lh[0] - hh * 0.36, lh[1] - hh * 0.02, 1], [lh[0] + hh * 0.02, lh[1] + hh * 0.06], [lh[0] + hh * 0.36, lh[1] - hh * 0.14, 1], [X - sw * 0.72, waist - hh * 0.2]]);
  const aL = P.fill(slL, 'robe', { t: 0.52, r: 8, c: 0.65 });
  if (L > 1) { P.tint(lock([lh[0] - hh * 0.06, lh[1]], [X - sw * 0.92, waist - hh * 0.4], hh * 0.09, 1), -0.2, aL); if (fine) { P.tint(lock([lh[0] + hh * 0.18, lh[1] - 2], [X - sw * 0.84, waist - hh * 0.2], hh * 0.05, 1), -0.18, aL); P.tint(lock([X - sw - hh * 0.36, waist - 3], [X - sw * 0.8, waist - 6], 1.6, -1), -0.18, aL); } }
  P.fill((x, y) => y > lh[1] - hh * 0.3 && hem(slL, Math.max(hh * 0.12, 1 / P.s))(x, y), trim, { t: 0.55, r: 3, c: 0.3, noLine: L < 2 });
  // Túnica até o tornozelo
  const rb = soft([[X - sw * 0.86, S - 1, 1], [X, S - hh * 0.1], [X + sw * 0.86, S - 1, 1], [X + sw * 0.8, S + hh * 0.8], [X + hh * 0.54, waist, 1], [X + hh * 0.72, hip + hh * 0.4], [X + hh * 0.98, G - hh * 0.62], [X + hh * 1.08, G - hh * 0.24, 1], [X + hh * 0.5, G - hh * 0.14], [X, G - hh * 0.2], [X - hh * 0.5, G - hh * 0.12], [X - hh * 1.08, G - hh * 0.22, 1], [X - hh * 0.96, G - hh * 0.62], [X - hh * 0.7, hip + hh * 0.4], [X - hh * 0.54, waist, 1], [X - sw * 0.8, S + hh * 0.8]]);
  const r = P.fill(rb, 'robe', { t: 0.54, r: 15, c: 0.62 });
  P.tint((x, y) => x > X + hh * 0.28 + (y - S) * 0.07, -0.14, r);
  [[-0.32, -0.74, 0.1, -0.22], [0.3, 0.68, 0.1, -0.22], [-0.16, -0.34, 0.08, -0.18], [0.16, 0.36, 0.07, -0.18]].slice(0, L < 2 ? 2 : 4).forEach(([a, b, w, v]) => P.tint(lock([X + hh * b, G - hh * 0.1], [X + hh * a, waist + hh * 0.2], hh * w * 1.3, 2), v, r));
  if (fine) { [[-0.24, -0.54], [0.23, 0.52], [-0.38, -0.92]].forEach(([a, b]) => P.tint(lock([X + hh * b, G - hh * 0.2], [X + hh * a, waist + hh * 0.4], hh * 0.055, 2), 0.18, r)); [[-0.34, -0.5, 2], [0.32, 0.56, -2]].forEach(([a, b, k]) => P.tint(lock([X + hh * a, waist - 1], [X + sw * b, S + hh * 0.6], hh * 0.06, k), -0.18, r)); }
  P.fill((x, y) => y > hip + hh && hem(rb, Math.max(hh * 0.17, 1.2 / P.s))(x, y), trim, { t: 0.55, r: 5, c: 0.25, noLine: L < 2 });
  if (L > 3 && tier >= 2) P.tint(hem((x, y) => rb(x, y + hh * 0.2), 0.9), -0.3, r);
  // Friso dourado no meio (a partir da 2ª evolução)
  if (tier >= 2) { const w = Math.max(hh * 0.075, 0.5 / P.s); P.fill((x, y) => rb(x, y) && y > S + hh * 0.25 && Math.abs(x - X) < w, 'gold', { t: 0.58, r: 3, noLine: L < 3 }); }
  // Estrelas bordadas (a partir da 3ª)
  if (tier >= 3) [[-0.46, 1.1, 0.16], [0.5, 0.75, 0.13], [-0.36, 2.0, 0.12], [0.42, 1.75, 0.16], [0.74, 2.35, 0.1], [-0.72, 2.4, 0.13]].slice(0, [2, 4, 6, 6][L - 1]).forEach(([a, b, k]) => { const x = X + hh * a, y = hip + hh * b * (G - hip) / hh / 3; if (L === 1) P.px(x * P.s, y * P.s, '#fcc419'); else P.fill(spark(x, y, Math.max(hh * k, 1.3 / P.s)), 'gold', { t: 0.75, r: 2, noLine: true, c: 0.2 }); });
  // Faixa da cintura com ponta solta
  if (L > 1) { const e = P.fill(soft([[X - hh * 0.36, waist + hh * 0.1, 1], [X - hh * 0.14, waist + hh * 0.12, 1], [X - hh * 0.2, waist + hh * 0.95, 1], [X - hh * 0.34, waist + hh * 0.82], [X - hh * 0.46, waist + hh * 0.98, 1]]), 'navy', { t: 0.62, r: 4 }); if (fine) P.tint(lock([X - hh * 0.32, waist + hh * 0.9], [X - hh * 0.25, waist + hh * 0.1], hh * 0.04, 0), -0.2, e); }
  const sash = P.fill(soft([[X - hh * 0.55, waist - hh * 0.12, 1], [X, waist - hh * 0.02], [X + hh * 0.55, waist - hh * 0.12, 1], [X + hh * 0.57, waist + hh * 0.14, 1], [X, waist + hh * 0.25], [X - hh * 0.57, waist + hh * 0.14, 1]]), 'navy', { t: 0.64, r: 5 });
  if (fine) [0.02, 0.1].forEach(k => P.tint((x, y) => Math.abs(y - waist - hh * k - (1 - ((x - X) / hh / 0.55) ** 2) * hh * 0.08) < 0.6, -0.22, sash));
  if (L > 1) P.fill(circle(X - hh * 0.25, waist + hh * 0.09, hh * 0.12), 'navy', { t: 0.72, r: 4 });
  // Pescoço, gola e ombros
  const nk = P.fill(poly([[X - hh * 0.19, chin - hh * 0.2], [X + hh * 0.19, chin - hh * 0.2], [X + hh * 0.24, S], [X, S + hh * 0.3], [X - hh * 0.24, S]]), 'skin', { t: 0.44, r: 6 });
  P.tint((x, y) => y < chin + hh * 0.14 - (x - X) * 0.1, -0.24, nk);
  if (tier >= 3) { const m = P.fill(soft([[X - hh * 0.2, S - hh * 0.2, 1], [X - sw * 0.72, S - hh * 0.1], [X - sw * 1.12, S + hh * 0.16], [X - sw * 1.18, S + hh * 0.5, 1], [X - sw * 0.6, S + hh * 0.42], [X, S + hh * 0.36, 1], [X + sw * 0.6, S + hh * 0.42], [X + sw * 1.16, S + hh * 0.48, 1], [X + sw * 1.1, S + hh * 0.14], [X + sw * 0.72, S - hh * 0.12], [X + hh * 0.2, S - hh * 0.2, 1], [X, S + hh * 0.24, 1]]), 'navy', { t: 0.6, r: 9, c: 0.7 }); if (fine) [-0.8, -0.45, 0.45, 0.8].forEach(a => P.tint(lock([X + sw * a, S + hh * 0.5], [X + sw * a * 0.6, S - hh * 0.05], hh * 0.05, 1), -0.18, m)); }
  [-1, 1].forEach(d => P.fill(soft([[X + d * hh * 0.16, chin + hh * 0.02, 1], [X + d * hh * 0.36, chin + hh * 0.06, 1], [X + d * hh * 0.4, S], [X + d * hh * 0.08, S + hh * 0.42, 1], [X, S + hh * 0.3, 1], [X + d * hh * 0.22, S - hh * 0.04]]), tier >= 2 && L > 1 ? 'gold' : 'robe', { t: d < 0 ? 0.66 : 0.46, r: 4 }));
  if (tier >= 3) { P.fill(circle(X, S + hh * 0.38, hh * 0.13), 'gold', { t: 0.66, r: 4 }); if (fine) P.fill(circle(X, S + hh * 0.38, hh * 0.065), 'gem', { t: 0.7, r: 2 }); }
  // Cajado com a pedra
  const hy = S + hh * 0.95, gr = hh * (tier === 1 ? 0.17 : 0.24), st = P.fill(limb([gem[0], gem[1] + gr, 2.2], [staffX, hy, 2.4], [staffX - 5, G - 2, 2]), 'brown', { t: 0.56, r: 3 });
  if (fine) [0.24, 0.42, 0.66, 0.83].forEach(k => P.tint((x, y) => Math.abs(y - (T + tall * k)) < 1.1, -0.3, st));
  const gy = gem[1];
  if (tier >= 3) [-1, 1].forEach(d => P.fill(soft([[gem[0], gy + gr * 2, 1], [gem[0] + d * gr * 1.3, gy + gr * 0.8], [gem[0] + d * gr * 1.6, gy - gr * 0.5], [gem[0] + d * gr * 1.05, gy - gr * 1.7, 1], [gem[0] + d * gr * 1.05, gy], [gem[0], gy + gr * 1.1, 1]]), 'steel', { t: d < 0 ? 0.72 : 0.5, r: 3 }));
  else P.fill(limb([gem[0] - gr * 0.6, gy + gr * 1.05, 2], [gem[0] + gr * 0.6, gy + gr * 1.05, 2]), tier === 2 ? 'gold' : 'brown', { t: 0.6, r: 2 });
  const gm = P.fill((x, y) => Math.hypot((x - gem[0]) / gr, (y - gy) / (gr * 1.15)) < 1, 'gem', { t: 0.6, r: gr, c: 0.9 });
  if (L > 1) { P.tint(poly([[gem[0] - gr * 0.6, gy], [gem[0] - gr * 0.2, gy - gr * 0.8], [gem[0], gy - gr * 0.2]]), 0.35, gm); if (fine) P.tint(poly([[gem[0], gy + gr], [gem[0] + gr * 0.8, gy + gr * 0.1], [gem[0] + gr * 0.1, gy + gr * 0.2]]), 0.22, gm); }
  // Braço do cajado: manga que cai do pulso
  const hd = [staffX, hy], el = [X + sw + hh * 0.34, waist - hh * 0.05];
  if (L > 1) P.fill(limb([el[0] + hh * 0.1, el[1] - hh * 0.1, hh * 0.13], [hd[0] - hh * 0.08, hd[1] + hh * 0.14, hh * 0.12]), 'skin', { t: 0.48, r: 4 });
  const slR = soft([[X + sw * 0.5, S, 1], [X + sw * 0.98, S + hh * 0.08], [X + sw + hh * 0.3, S + hh * 0.75], [hd[0] - hh * 0.36, hd[1] - hh * 0.02, 1], [hd[0] - hh * 0.16, hd[1] + hh * 0.3], [hd[0] - hh * 0.08, hd[1] + hh * 0.98, 1], [el[0] + hh * 0.05, el[1] + hh * 0.42], [X + sw * 0.8, waist]]);
  const aR = P.fill(slR, 'robe', { t: 0.46, r: 8, c: 0.65 });
  if (L > 1) { P.tint(lock([el[0] + hh * 0.12, el[1] + hh * 0.4], [X + sw * 0.9, S + hh * 0.4], hh * 0.1, 2), -0.2, aR); if (fine) { P.tint(lock([hd[0] - hh * 0.2, hd[1] + hh * 0.7], [X + sw + hh * 0.3, S + hh * 0.9], hh * 0.05, 1), 0.16, aR); P.tint(lock([X + sw * 0.8, waist - 3], [X + sw + hh * 0.2, waist - 10], 1.8, 1), -0.2, aR); } }
  const cuff = (x, y) => slR(x, y) && !slR(x + Math.max(hh * 0.12, 1 / P.s), y - hh * 0.03) && y > hd[1] - hh * 0.06 && x > hd[0] - hh * 0.42; P.fill(cuff, trim, { t: 0.55, r: 3, c: 0.3, noLine: L < 2 });
  P.fill(soft([[hd[0] - hh * 0.2, hd[1] - hh * 0.13], [hd[0] + hh * 0.1, hd[1] - hh * 0.17], [hd[0] + hh * 0.18, hd[1] + hh * 0.02], [hd[0] + hh * 0.1, hd[1] + hh * 0.2], [hd[0] - hh * 0.18, hd[1] + hh * 0.16]]), 'skin', { t: 0.56, r: 4 });
  if (fine) [-0.05, 0.07].forEach(k => P.tint((x, y) => Math.abs(y - hd[1] - hh * k) < (L > 3 ? 0.45 : 0.6) && x > hd[0] - hh * 0.05, -0.3, P.g));

  // Cabeça
  const cy = T + hh * 0.5, H = (a, b) => [X + a * hh, cy + b * hh];
  P.fill(soft([H(-face - 0.06, -0.2), H(0, -0.5), H(face + 0.06, -0.2), [...H(face + 0.05, 0.26), 1], [...H(0.2, 0.22), 1], [...H(-0.2, 0.22), 1], [...H(-face - 0.06, 0.28), 1]]), 'hair', { t: 0.28, r: 8 });
  if (L > 1) [-1, 1].forEach(d => P.fill(soft([H(d * (face - 0.02), 0), H(d * (face + 0.09), -0.01), H(d * (face + 0.06), 0.16), H(d * (face - 0.03), 0.19)]), 'skin', { t: d < 0 ? 0.52 : 0.38, r: 3 }));
  const fc = P.fill(soft([H(-face, -0.25), H(0, -0.42), H(face, -0.25), H(face - 0.01, 0.08), H(jaw, 0.36), H(0.07, 0.5), H(-0.07, 0.5), H(-jaw, 0.36), H(-face + 0.01, 0.08)]), 'skin', { t: 0.64, r: 9, c: 0.42 });
  P.tint(poly([H(0.6, -0.5), H(0.6, 0.6), H(0, 0.6), H(jaw * 0.5, 0.4), H(face * A.shade, 0.14), H(face * (A.shade + 0.1), -0.06), H(face * A.shade, -0.4)]), -0.17, fc);
  if (L > 1) P.tint((x, y) => y < cy - hh * 0.08 + Math.abs(x - X) * 0.12, -0.2, fc);
  if (fine) P.tint(poly([H(-jaw, 0.36), H(-0.08, 0.44), H(jaw, 0.34), H(0.1, 0.56), H(-0.1, 0.56)]), -0.1, fc);
  const E = EYES[L], s = P.s, C = { K: '#140a10', W: '#f7f2ee', w: '#b7a6b4', I: '#8a5630', i: '#4a2816', C: '#d9a05c', L: '#ffffff', S: '#b0694a' };
  const ex = X * s, ew = E.r[0].length, g2 = Math.round(E.gap), lx = Math.round(ex - g2 - ew), rx = Math.round(ex + g2), eY = Math.round((cy + hh * 0.05) * s + E.dy * 0.5 - E.r.length / 2), dark = '#7a3d30', mid = '#b87654';
  P.stamp(E.r, lx, eY, C); P.stamp(E.r, rx, eY, C, true);
  const dots = (c, ...ps) => ps.forEach(([a, b]) => P.px(ex + a, eY + b, c));
  if (L === 1) dots(dark, [-0.5, 3]);
  if (L === 2) { dots(mid, [0, 4], [1, 6]); dots(dark, [-1, 6], [0, 6]); }
  if (L === 3) { P.stamp(['...KKK', 'KKKKK.'], lx, eY - 3, C); P.stamp(['...KKK', 'KKKKK.'], rx, eY - 3, C, true); dots(mid, [0, 6]); dots(dark, [1, 6], [-2, 9], [-1, 9], [0, 9], [1, 9], [2, 8]); }
  if (L === 4) {
    P.stamp(['..KKKKKKK..', 'KKKKKKKKKKK', '.......KKKK'], lx, eY - 5, C); P.stamp(['..KKKKKKK..', 'KKKKKKKKKKK', '.......KKKK'], rx, eY - 5, C, true);
    dots(mid, [1, 6], [1, 7], [2, 8], [2, 9], [3, 10], [0, 12], [-1, 14], [0, 14], [1, 14], [-2, 18], [-1, 18], [0, 18], [1, 18], [2, 18]); dots(dark, [-2, 11], [-1, 11], [1, 11], [2, 11]); dots('#ffe3c2', [-1, 9], [-1, 8]);
    dots('#5e2a26', ...[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4].map(k => [k, 16]), [5, 15], [6, 15]);
  }
  // Franja e costeletas sob o chapéu
  const HL = (a, b, c, d, w, k, t) => P.fill(lock(H(a, b), H(c, d), hh * w, hh * k), 'hair', { t, r: 5, c: 0.7, noLine: L < 2 });
  [[-0.36, -0.24, -0.47, 0.27, 0.09, 0.05, 0.5], [0.36, -0.24, 0.47, 0.25, 0.09, -0.05, 0.34], [-0.24, -0.26, -0.32, 0.01, 0.11, 0.05, 0.56], [0.24, -0.26, 0.31, -0.01, 0.11, -0.05, 0.42], [-0.1, -0.28, -0.12, -0.03, 0.1, 0.05, 0.58], [0.07, -0.28, 0.12, -0.05, 0.1, -0.03, 0.5]].slice(0, L < 2 ? 2 : 6).forEach(a => HL(...a));
  // Chapéu pontudo: aba, copa dobrada, faixa e estrela
  const brimY = -0.27, brim = P.fill(soft([H(-0.98, brimY + 0.1), H(-0.6, brimY - 0.1), H(0, brimY - 0.16), H(0.6, brimY - 0.12), H(0.98, brimY + 0.04), H(0.6, brimY + 0.1), H(0, brimY + 0.13), H(-0.6, brimY + 0.14)]), 'robe', { t: 0.42, r: 5, c: 0.8 });
  P.tint((x, y) => y > cy + hh * (brimY + 0.05), -0.16, brim);
  const cone = soft([[...H(-0.52, brimY - 0.04), 1], H(-0.4, brimY - 0.42), H(-0.2, brimY - 0.86), H(0.08, brimY - 1.16), H(0.4, brimY - 1.2), [...H(0.66, brimY - 0.98), 1], H(0.4, brimY - 0.96), H(0.36, brimY - 0.62), H(0.46, brimY - 0.3), [...H(0.53, brimY - 0.05), 1], H(0, brimY + 0.06)]);
  const cn = P.fill(cone, 'robe', { t: 0.55, r: 11, c: 0.7 });
  P.tint(poly([H(0.16, brimY + 0.1), H(0.12, brimY - 0.5), H(0.2, brimY - 1), H(0.8, brimY - 1.3), H(0.8, brimY + 0.1)]), -0.14, cn);
  if (L > 1) { P.tint(lock(H(-0.3, brimY - 0.5), H(0.22, brimY - 0.72), hh * 0.06, -hh * 0.05), -0.2, cn); P.tint(lock(H(0.4, brimY - 0.7), H(-0.02, brimY - 0.98), hh * 0.05, hh * 0.04), -0.2, cn); }
  if (fine) { P.tint(lock(H(-0.4, brimY - 0.2), H(-0.1, brimY - 0.9), hh * 0.05, -hh * 0.03), 0.18, cn); P.tint(lock(H(0.36, brimY - 0.3), H(0.02, brimY - 0.52), hh * 0.035, hh * 0.02), -0.18, cn); }
  P.fill((x, y) => cone(x, y) && y > cy + hh * (brimY - 0.2) + ((x - X) / hh) ** 2 * -0.3 * hh, trim, { t: 0.58, r: 5, c: 0.3 });
  if (tier >= 2) { const [sx, sy] = H(-0.02, brimY - 0.4); if (L === 1) { P.px(sx * s, sy * s, '#fcc419'); P.px(sx * s, sy * s - 1, '#fff0a8'); } else P.fill(spark(sx, sy, hh * 0.17), 'gold', { t: 0.8, r: 2, c: 0.3, noLine: L < 3 }); }
  if (tier === 4) P.fill(circle(...H(0.68, brimY - 0.94), hh * 0.1), 'gem', { t: 0.7, r: 3 });
  // Faíscas
  [[36, 118], [214, 128], [30, 214], [222, 236], [54, 60], [150, 40]].slice(0, tier === 4 ? 6 : tier === 3 ? 2 : 0).forEach(([x, y], i) => {
    const px = Math.round(x * s), py = Math.round(y * s), R = [1, 1, 3, 5][L - 1] - (L > 2 && i % 2 ? 1 : 0);
    for (let k = -R; k <= R; k++) { const c = Math.abs(k) > R / 2 ? '#4dabf7' : '#d0ebff'; P.px(px + k, py, c); P.px(px, py + k, c); }
  });
  return gem;
}

const AGES = [
  { t: '6 a 8 anos', y: '1º ao 3º ano', w: 60, tones: 4, dither: 0, line: 0.1, rim: false, heads: 5.2, tall: 214, sh: 0.74, face: 0.43, jaw: 0.33, shade: 0.7, glow: 40, sky: ['#7fa8b8', '#ecc48c', '#f4d8a0'], layers: [['#c08a7c', castle], ['#566b4e', ground(292)], ['#33453a', shadow]], d: 'Chapéu, túnica e pedra azul em poucas formas, fáceis de reconhecer.', n: '4 tons por cor' },
  { t: '9 a 11 anos', y: '4º ao 6º ano', w: 96, tones: 5, dither: 0, line: 0.08, rim: true, heads: 5.9, tall: 232, sh: 0.84, face: 0.41, jaw: 0.29, shade: 0.55, glow: 48, sky: ['#12283a', '#2a6460', '#76a888'], layers: [['#efe8c4', circle(46, 66, 25)], ['#d3caa0', any(circle(38, 60, 4), circle(54, 74, 5.5))], ['#1d4a4c', castle], ['#0d2a2c', (x, y, p) => p(14, 300, 120)(x, y) || p(222, 300, 104)(x, y) || p(38, 300, 82)(x, y)], ['#16382a', ground(292)], ['#081c16', shadow]], d: 'Aparecem o rosto, as mangas largas, as dobras e as estrelas bordadas.', n: '5 tons por cor' },
  { t: '12 a 14 anos', y: '7º ao 9º ano', w: 180, tones: 7, dither: 0.55, line: 0.05, rim: true, heads: 6.7, tall: 246, sh: 0.95, face: 0.4, jaw: 0.26, shade: 0.35, glow: 58, sky: ['#1d0c26', '#6d1d30', '#d9552c', '#f2a04a'], layers: [['#471a30', castle], ['#ffcf6a', windows([[9, 206], [69, 188], [206, 214]])], ['#26101f', ground(290)], ['#120812', shadow]], d: 'O tecido ganha peso, o rosto ganha expressão e a pedra ilumina a manga.', n: '7 tons por cor, com pontilhado' },
  { t: '15 a 18 anos', y: 'Ensino Médio', w: 360, tones: 11, dither: 0.7, line: 0.04, rim: true, heads: 7.4, tall: 254, sh: 1.04, face: 0.39, jaw: 0.25, shade: 0.12, glow: 66, sky: ['#15101f', '#3b2840', '#8c5a5a', '#d8a47c'], layers: [['#4a3248', (x, y) => castle(x + 26, y + 26)], ['#2a1c30', castle], ['#f2c06a', windows([[7, 206], [14, 214], [69, 188], [69, 204], [32, 240], [44, 240], [206, 214], [206, 232], [228, 244]])], ['#17101c', ground(290)], ['#09060c', shadow]], d: 'Definição máxima: olhar, dobras finas, metal do cajado e bordado.', n: '11 tons por cor, com pontilhado' },
];
const TIERS = [['Aprendiz Arcano', 'Níveis 1 a 4', 'túnica simples e pedra pequena'], ['Mago', 'Níveis 5 a 10', 'frisos dourados e estrela no chapéu'], ['Arquimago', 'Níveis 11 a 16', 'capa, broche, bordados e garras no cajado'], ['Sábio dos Elementos', 'Níveis 17 a 20', 'barra dourada na capa, aura e faíscas']];

function render(i, tier, width) {
  const A = { ...AGES[i], glowColor: '#7cc4ff', gemRamp: 'gem' }, P = new Px(A), gem = mage(P, i + 1, A, tier); scene(P, i + 1, A, gem);
  if (tier === 4) P.each((x, y, k, X, Y) => { const d = Math.hypot(x - 108, (y - 172) * 0.86) + BAYER[Y % 4][X % 4] * 7; if (d < 112 && d > 88) P.bg[k] = mix(P.bg[k], hex('#7cc4ff'), d > 101 ? 0.4 : 0.2); });
  return P.png(width / A.w, { x: gem[0], y: gem[1], r: 150 });
}

/** O desenho que está no sistema hoje, tirado do próprio código */
async function today() {
  const { createServer } = await import('vite');
  const v = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
  try {
    const { buildHeroSprite, SPRITE_W, SPRITE_H } = await v.ssrLoadModule('/src/engine/PixelHeroSprite.ts'), { HERO_SPECS } = await v.ssrLoadModule('/src/engine/HeroCatalog.ts');
    const r = buildHeroSprite({ spec: HERO_SPECS.find(h => h.id === 'MAGO_ELEMENTAL'), tier: 3 });
    return `<svg viewBox="-6 -4 ${SPRITE_W + 12} ${SPRITE_H + 6}" shape-rendering="crispEdges" role="img" aria-label="Mago Elemental como está hoje no sistema">${r.map(q => `<rect x="${q.x}" y="${q.y}" width="${q.w}" height="1" fill="${q.c}"/>`).join('')}</svg>`;
  } finally { await v.close(); }
}

(async () => {
  const uri = b => `data:image/png;base64,${b.toString('base64')}`, preview = process.argv[2];
  const now = await today();
  const cards = AGES.map((a, i) => { const b = render(i, 3, 1440); if (preview) fs.writeFileSync(`${preview}/${i + 1}.png`, render(i, 3, 720)); return `<article><img alt="Mago Elemental no nível de ${a.t}" src="${uri(b)}"><h3>${a.t}</h3><p class="year">${a.y}</p><p>${a.d}</p><p class="spec">${a.w} × ${a.w * 4 / 3} pontos<br>${a.n}</p></article>`; }).join('\n');
  const rows = AGES.map((a, i) => `<tr><th scope="row">${a.t}</th>${TIERS.map((t, k) => { const b = render(i, k + 1, 720); if (preview) fs.writeFileSync(`${preview}/${i + 1}-${k + 1}.png`, b); return `<td><img loading="lazy" alt="${t[0]}, ${a.t}" src="${uri(b)}"></td>`; }).join('')}</tr>`).join('\n');
  fs.writeFileSync('docs/estilos/mago-por-idade.html', `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>EducaGame · O Mago Elemental em cada idade</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#12101c;color:#ece8f4;font:17px/1.5 "Segoe UI",system-ui,sans-serif}
header,section,footer{max-width:1360px;margin:0 auto;padding:24px 20px}h1{margin:0 0 8px;font-size:clamp(1.6rem,4vw,2.3rem);line-height:1.15}h2{margin:0 0 6px;font-size:1.5rem}p{margin:0 0 8px}.lead{max-width:66ch;color:#c4bdd4}
header{display:grid;grid-template-columns:1fr 190px;gap:24px;align-items:center}header svg{width:100%;background:#2a2540;border:3px solid #35304a}figure{margin:0}figcaption{color:#c4bdd4;font-size:15px}
.ages{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}img{display:block;width:100%;height:auto;border:3px solid #35304a}h3{margin:12px 0 0;font-size:1.35rem}.year{font-weight:700;color:#fcc419}.spec{color:#8cc8ff}
.scroll{overflow-x:auto}table{table-layout:fixed;border-collapse:collapse;width:100%;min-width:640px}th,td{padding:6px;text-align:left;vertical-align:bottom;font-weight:400;font-size:15px}thead th strong{display:block;color:#fcc419;font-size:17px}tbody th{vertical-align:middle;font-weight:700;width:86px}
@media(max-width:1080px){.ages{grid-template-columns:repeat(2,1fr)}}@media(max-width:620px){.ages{grid-template-columns:1fr}header{grid-template-columns:1fr}header figure{max-width:190px}}
</style></head><body>
<header><div><h1>O Mago Elemental em cada idade</h1><p class="lead">Um herói que já existe no sistema, com as mesmas cores, chapéu, túnica e cajado. A idade da turma define quanta definição o desenho tem.</p></div><figure>${now}<figcaption>Como está hoje (64 × 76 pontos)</figcaption></figure></header>
<section><div class="ages">${cards}</div></section>
<section><h2>As quatro evoluções continuam valendo</h2><p class="lead">A idade muda a definição. O nível do aluno muda os enfeites, como já acontece hoje.</p>
<div class="scroll" tabindex="0" role="region" aria-label="Evoluções em cada idade"><table><colgroup><col style="width:92px"><col span="4"></colgroup><thead><tr><td></td>${TIERS.map(t => `<th scope="col"><strong>${t[0]}</strong>${t[1]}: ${t[2]}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div></section>
<footer><p class="lead">Exemplo para aprovação. O sistema ainda usa o desenho de hoje.</p></footer>
</body></html>
`);
  console.log('ok', fs.statSync('docs/estilos/mago-por-idade.html').size);
})();
