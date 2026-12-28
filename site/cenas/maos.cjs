// Onde ficam as mãos de cada figura, em milésimos da largura e da altura: [x, y, x, y].
// O fundo colorido do gerador reflete na pele (o verde amarela, o rosa avermelha) e o recorte usa isto
// para igualar a cor da mão à do rosto. Os três tons de pele têm a mesma pose, então usam a mesma marca.
// O Ferreiro de luva fica de fora; nos outros tons ele saiu de mão nua. A luva azul do Alquimista já é ignorada pela cor.
const COMUM = [255, 487, 740, 637];
const MAOS = {
  ERUDITO: [340, 586, 635, 589], GUARDIAO_LUZ: [231, 481, 705, 648], SENTINELA: [250, 495, 745, 648],
  DETETIVE: [257, 488, 703, 576], 'ACROBATA-MALE': [190, 320, 805, 607], 'ACROBATA-FEMALE': [180, 330, 820, 607],
  ATLETA: [243, 603, 743, 630], AVENTUREIRO: [246, 532, 729, 639], 'GUARDIAO_ANIMAIS-MALE': [302, 633, 729, 645],
  'GUARDIAO_ANIMAIS-FEMALE': [260, 586, 740, 640], 'BARDO-MALE': [344, 576, 698, 471], 'BARDO-FEMALE': [344, 557, 704, 443],
  POETA: [254, 482, 698, 597], MASTER_CHAMA: [250, 547, 753, 616], MASTER_ARTES: [338, 569, 698, 447],
  'MASTER_NATUREZA-FEMALE': [267, 529, 708, 633], 'DRUIDA-FEMALE': [250, 490, 733, 605], MASTER_MOVIMENTO: [265, 509, 721, 630],
  'MASTER_PALAVRAS-MALE': [354, 570, 642, 573], 'MASTER_PALAVRAS-FEMALE': [354, 541, 642, 544],
  'ACROBATA-FEMALE-JOVEM': [255, 90, 266, 150, 609, 483], 'GUARDIAO_LUZ-MALE-JOVEM': [253, 548],
  'INVENTOR-FEMALE-JOVEM': [273, 322, 305, 392, 711, 516, 711, 575],
  'ATLETA-MALE-JOVEM': [219, 563, 698, 600], 'BARDO-MALE-JOVEM': [383, 475, 745, 375], 'CURANDEIRO-MALE-JOVEM': [247, 391, 706, 590],
  'DETETIVE-MALE-JOVEM': [258, 364, 625, 520], 'ERUDITO-FEMALE-JOVEM': [250, 423, 706, 557], 'ILUSIONISTA-MALE-JOVEM': [250, 340, 731, 568],
  'MAGO_CHAMAS-MALE-JOVEM': [258, 412, 695, 568], 'MAGO_ELEMENTAL-FEMALE-JOVEM': [258, 418, 711, 590], 'POETA-MALE-JOVEM': [195, 391, 781, 402],
  'SOBERANO-FEMALE-JOVEM': [258, 389, 703, 555],
};
const LUVA = /^FERREIRO-(MALE-3|FEMALE-1)$/;

/** nome: DRUIDA-FEMALE-2 ou ATLETA-MALE-JOVEM */
const maos = (nome) => {
  if (LUVA.test(nome)) return [];
  if (nome.endsWith('-JOVEM')) return MAOS[nome] ?? [];
  const pessoa = nome.replace(/-\d$/, '');
  return MAOS[pessoa] ?? MAOS[pessoa.replace(/-(FE)?MALE$/, '')] ?? COMUM;
};

/** Roda dentro da página do recorte: d são os pontos da figura, já sem o fundo */
function igualaMaos(d, W, H, jovem, marcas) {
  const mede = (p) => {
    const r = d[p], g = d[p + 1], b = d[p + 2], M = Math.max(r, g, b), c = M - Math.min(r, g, b);
    const h = !c ? 0 : M === r ? (g - b) / c * 60 : M === g ? 120 + (b - r) / c * 60 : 240 + (r - g) / c * 60;
    return [h, M ? c / M : 0, M];
  };
  const meio = (a) => a.sort((x, y) => x - y)[a.length >> 1];
  const [fx, fy, lx, ly] = jovem ? [.49, .175, .07, .045] : [.505, .345, .13, .05], hs = [], ss = [];
  for (let y = (fy - ly) * H | 0; y < (fy + ly) * H; y++) for (let x = (fx - lx) * W | 0; x < (fx + lx) * W; x++) {
    const p = (y * W + x) * 4, [h, s, v] = mede(p);
    if (d[p + 3] > 250 && h > -5 && h < 48 && s > .12 && s < .9 && v > 70) { hs.push(h); ss.push(s); }
  }
  if (!hs.length) return;
  const H0 = meio(hs), S0 = meio(ss), RX = (jovem ? .072 : .085) * W, RY = (jovem ? .055 : .058) * H;
  for (let k = 0; k < marcas.length; k += 2) {
    const mx = marcas[k] / 1000 * W, my = marcas[k + 1] / 1000 * H;
    for (let y = my - RY | 0; y < my + RY; y++) for (let x = mx - RX | 0; x < mx + RX; x++) {
      const longe = Math.hypot((x - mx) / RX, (y - my) / RY), p = (y * W + x) * 4;
      if (longe > 1 || !d[p + 3]) continue;
      const [h, s, v] = mede(p);
      // Fora disto é roupa ou objeto: dourado puro, vermelho vivo, cinza, azul, verde
      if (h < -16 || h > 50 || s < .1 || Math.abs(s - S0) > .32) continue;
      const f = Math.min(1, (1 - longe) * 5) * Math.min(1, (50 - h) / 5) * Math.min(1, (.32 - Math.abs(s - S0)) * 12);
      const h2 = h + (H0 - h) * .85 * f, s2 = s + (S0 - s) * .4 * f, c = v * s2, m = v - c;
      d[p] = v; d[p + 1] = h2 >= 0 ? m + c * h2 / 60 : m; d[p + 2] = h2 >= 0 ? m : m - c * h2 / 60;
    }
  }
}
module.exports = { maos, igualaMaos };
