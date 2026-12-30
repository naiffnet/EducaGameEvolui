// Onde ficam as mãos de cada figura, em milésimos da largura e da altura: [x, y, x, y].
// O fundo colorido do gerador reflete na pele (o verde amarela, o rosa avermelha) e o recorte usa isto
// para igualar a cor da mão à do rosto. Os três tons de pele têm a mesma pose, então usam a mesma marca.
// O Ferreiro de luva fica de fora; nos outros tons ele saiu de mão nua. A luva azul do Alquimista já é ignorada pela cor.
const COMUM = [255, 487, 740, 637];
// Sentinela, Ferreiro e Monge (PRE e ADOLESCENTE) só têm a mão do objeto: a do bolso já sai certa, e a correção manchava a roupa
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
  'SOBERANO-FEMALE-JOVEM': [258, 389, 703, 555], 'FERREIRO-MALE-JOVEM': [239, 328], 'FERREIRO-FEMALE-JOVEM': [258, 331, 594, 499], 'GUARDA_FLORESTAL-FEMALE-JOVEM': [656, 476],
  'DETETIVE-FEMALE-JOVEM': [288, 330, 594, 501], 'MAGO_ELEMENTAL-MALE-JOVEM': [260, 418, 698, 597], 'CURANDEIRO-FEMALE-JOVEM': [260, 372, 729, 569],
  'SOBERANO-MALE-JOVEM': [254, 408, 694, 605], 'ATLETA-FEMALE-JOVEM': [229, 544, 708, 587], 'ERUDITO-MALE-JOVEM': [246, 430, 708, 570],
  'ILUSIONISTA-FEMALE-JOVEM': [244, 337, 754, 570], 'ACROBATA-MALE-JOVEM': [246, 110, 256, 185, 625, 513], 'MAGO_CHAMAS-FEMALE-JOVEM': [260, 401, 712, 569],
  'INVENTOR-MALE-JOVEM': [250, 332, 704, 609], 'GUARDIAO_ANIMAIS-MALE-JOVEM': [385, 509, 646, 504], 'GUARDIAO_LUZ-FEMALE-JOVEM': [260, 542],
  'BARDO-FEMALE-JOVEM': [385, 454, 754, 354, 738, 392], 'POETA-FEMALE-JOVEM': [208, 380, 767, 397], 'MAGO_ESTRELAS-MALE-JOVEM': [246, 351, 594, 509],
  'MAGO_ESTRELAS-FEMALE-JOVEM': [260, 354, 594, 491], 'SENTINELA-MALE-JOVEM': [235, 394, 637, 533], 'SENTINELA-FEMALE-JOVEM': [244, 403, 604, 513],
  'CAMPEAO-MALE-JOVEM': [256, 405], 'CAMPEAO-FEMALE-JOVEM': [260, 387], 'AVENTUREIRO-MALE-JOVEM': [229, 397, 688, 597],
  'AVENTUREIRO-FEMALE-JOVEM': [229, 384, 698, 590], 'NAVEGADOR-MALE-JOVEM': [222, 312, 670, 508], 'NAVEGADOR-FEMALE-JOVEM': [237, 304, 633, 468],
  'GUARDA_FLORESTAL-MALE-JOVEM': [667, 480], 'DRUIDA-MALE-JOVEM': [233, 477, 604, 501], 'DRUIDA-FEMALE-JOVEM': [242, 421, 604, 490],
  'MONGE-MALE-JOVEM': [238, 411, 615, 537], 'MONGE-FEMALE-JOVEM': [254, 398, 600, 516], 'ARQUITETO-MALE-JOVEM': [256, 404, 652, 494],
  'ARQUITETO-FEMALE-JOVEM': [254, 384, 629, 476],
  'DETETIVE-MALE-PRE': [251, 476, 677, 578], 'DETETIVE-FEMALE-PRE': [255, 466, 677, 578], 'MAGO_ELEMENTAL-MALE-PRE': [260, 495, 740, 644], 'MAGO_ELEMENTAL-FEMALE-PRE': [255, 502, 728, 644],
  'DETETIVE-MALE-ADOLESCENTE': [298, 417, 617, 570], 'DETETIVE-FEMALE-ADOLESCENTE': [294, 362, 628, 520],
  'MAGO_ELEMENTAL-MALE-ADOLESCENTE': [262, 420, 706, 618], 'MAGO_ELEMENTAL-FEMALE-ADOLESCENTE': [262, 420, 713, 611],
  'POETA-MALE-PRE': [238, 476, 767, 489], 'CAMPEAO-FEMALE-ADOLESCENTE': [296, 420, 633, 485], 'ERUDITO-MALE-PRE': [233, 585, 729, 649],
  'ERUDITO-FEMALE-PRE': [284, 515, 722, 641], 'BARDO-MALE-PRE': [318, 542, 696, 458], 'BARDO-FEMALE-PRE': [333, 534, 689, 450],
  'MAGO_CHAMAS-MALE-PRE': [258, 450, 733, 641], 'MAGO_CHAMAS-FEMALE-PRE': [260, 447, 740, 637], 'ERUDITO-MALE-ADOLESCENTE': [262, 435, 689, 580],
  'ERUDITO-FEMALE-ADOLESCENTE': [267, 443, 689, 577], 'GUARDA_FLORESTAL-MALE-PRE': [], 'GUARDA_FLORESTAL-FEMALE-PRE': [633, 539],
  'MAGO_CHAMAS-MALE-ADOLESCENTE': [260, 415, 696, 603], 'MAGO_CHAMAS-FEMALE-ADOLESCENTE': [262, 402, 713, 577], 'INVENTOR-MALE-PRE': [238, 435, 744, 649],
  'INVENTOR-MALE-ADOLESCENTE': [258, 382, 711, 626], 'INVENTOR-FEMALE-PRE': [258, 423, 747, 644], 'INVENTOR-FEMALE-ADOLESCENTE': [267, 344, 718, 583],
  'GUARDIAO_ANIMAIS-MALE-ADOLESCENTE': [391, 507, 647, 501], 'GUARDIAO_ANIMAIS-FEMALE-ADOLESCENTE': [391, 501, 647, 507], 'GUARDIAO_LUZ-MALE-PRE': [247, 568],
  'GUARDIAO_LUZ-MALE-ADOLESCENTE': [258, 560], 'GUARDIAO_LUZ-FEMALE-PRE': [251, 560], 'GUARDIAO_LUZ-FEMALE-ADOLESCENTE': [262, 545],
  'BARDO-MALE-ADOLESCENTE': [360, 489, 742, 382], 'BARDO-FEMALE-ADOLESCENTE': [387, 458, 751, 371], 'POETA-MALE-ADOLESCENTE': [202, 397, 778, 402],
  'POETA-FEMALE-PRE': [233, 420, 784, 420], 'POETA-FEMALE-ADOLESCENTE': [213, 392, 769, 402], 'MAGO_ESTRELAS-MALE-PRE': [251, 485, 749, 641],
  'MAGO_ESTRELAS-MALE-ADOLESCENTE': [260, 394, 638, 504], 'MAGO_ESTRELAS-FEMALE-PRE': [249, 482, 756, 626], 'MAGO_ESTRELAS-FEMALE-ADOLESCENTE': [264, 369, 627, 481],
  'SENTINELA-MALE-PRE': [244, 485], 'SENTINELA-MALE-ADOLESCENTE': [264, 420], 'SENTINELA-FEMALE-PRE': [258, 458],
  'SENTINELA-FEMALE-ADOLESCENTE': [264, 417], 'NAVEGADOR-MALE-PRE': [233, 400, 644, 580], 'NAVEGADOR-MALE-ADOLESCENTE': [220, 339, 667, 524],
  'NAVEGADOR-FEMALE-PRE': [233, 382, 627, 545], 'NAVEGADOR-FEMALE-ADOLESCENTE': [227, 324, 604, 487], 'CAMPEAO-MALE-PRE': [240, 473, 638, 591],
  'CAMPEAO-MALE-ADOLESCENTE': [260, 415, 622, 508], 'CAMPEAO-FEMALE-PRE': [244, 443, 613, 527], 'AVENTUREIRO-MALE-PRE': [224, 515, 702, 649],
  'AVENTUREIRO-MALE-ADOLESCENTE': [236, 412, 687, 611], 'AVENTUREIRO-FEMALE-PRE': [231, 489, 700, 644], 'AVENTUREIRO-FEMALE-ADOLESCENTE': [238, 392, 689, 606],
  'GUARDA_FLORESTAL-MALE-ADOLESCENTE': [658, 501], 'GUARDA_FLORESTAL-FEMALE-ADOLESCENTE': [631, 470], 'DRUIDA-MALE-PRE': [229, 519, 629, 592],
  'DRUIDA-MALE-ADOLESCENTE': [240, 489, 644, 516], 'DRUIDA-FEMALE-PRE': [238, 511, 622, 550], 'DRUIDA-FEMALE-ADOLESCENTE': [247, 438, 627, 492],
  'MONGE-MALE-PRE': [233, 481], 'MONGE-MALE-ADOLESCENTE': [244, 431], 'MONGE-FEMALE-PRE': [244, 481],
  'MONGE-FEMALE-ADOLESCENTE': [262, 415], 'FERREIRO-MALE-PRE': [240, 417], 'FERREIRO-MALE-ADOLESCENTE': [258, 379],
  'FERREIRO-FEMALE-PRE': [258, 402], 'FERREIRO-FEMALE-ADOLESCENTE': [260, 356], 'ARQUITETO-MALE-PRE': [260, 443, 629, 550],
  'ARQUITETO-MALE-ADOLESCENTE': [258, 415], 'ARQUITETO-FEMALE-PRE': [249, 427, 629, 531], 'ARQUITETO-FEMALE-ADOLESCENTE': [256, 389, 629, 470],
  'ATLETA-MALE-PRE': [233, 568, 729, 629, 433, 779, 600, 782], 'ATLETA-MALE-ADOLESCENTE': [211, 562, 767, 588, 411, 756, 618, 756], 'ATLETA-FEMALE-PRE': [271, 573, 724, 623, 411, 771, 600, 776],
  'ATLETA-FEMALE-ADOLESCENTE': [233, 550, 760, 577, 400, 710, 618, 710, 389, 794, 633, 794], 'CURANDEIRO-MALE-PRE': [251, 516, 762, 626], 'CURANDEIRO-MALE-ADOLESCENTE': [262, 394, 742, 591],
  'CURANDEIRO-FEMALE-PRE': [267, 504, 778, 592], 'CURANDEIRO-FEMALE-ADOLESCENTE': [269, 374, 756, 580], 'SOBERANO-MALE-PRE': [256, 481, 731, 623],
  'SOBERANO-MALE-ADOLESCENTE': [260, 423, 713, 615], 'SOBERANO-FEMALE-PRE': [256, 485, 744, 611], 'SOBERANO-FEMALE-ADOLESCENTE': [267, 397, 724, 569],
  'ILUSIONISTA-MALE-PRE': [249, 489, 751, 615], 'ILUSIONISTA-MALE-ADOLESCENTE': [256, 392, 762, 576], 'ILUSIONISTA-FEMALE-PRE': [253, 485, 756, 611],
  'ILUSIONISTA-FEMALE-ADOLESCENTE': [256, 389, 760, 573], 'ACROBATA-MALE-PRE': [200, 237, 218, 290, 271, 379, 611, 580, 716, 473], 'ACROBATA-MALE-ADOLESCENTE': [172, 120, 325, 135, 233, 95, 240, 137, 618, 515],
  'ACROBATA-FEMALE-PRE': [168, 137, 302, 165, 222, 125, 229, 168, 618, 527, 300, 328], 'ACROBATA-FEMALE-ADOLESCENTE': [187, 104, 335, 113, 244, 81, 256, 122, 611, 484],
};
const LUVA = /^FERREIRO-(MALE-3|FEMALE-1)$/;

/** nome: DRUIDA-FEMALE-2, ATLETA-MALE-JOVEM ou ATLETA-MALE-JOVEM-3 */
const maos = (nome) => {
  if (LUVA.test(nome)) return [];
  const pessoa = nome.replace(/-\d$/, '');
  if (/-(JOVEM|PRE|ADOLESCENTE)$/.test(pessoa)) return MAOS[pessoa] ?? [];
  return MAOS[pessoa] ?? MAOS[pessoa.replace(/-(FE)?MALE$/, '')] ?? COMUM;
};

/** Roda dentro da página do recorte: d são os pontos da figura, já sem o fundo */
function igualaMaos(d, W, H, fase, marcas) {
  const mede = (p) => {
    const r = d[p], g = d[p + 1], b = d[p + 2], M = Math.max(r, g, b), c = M - Math.min(r, g, b);
    const h = !c ? 0 : M === r ? (g - b) / c * 60 : M === g ? 120 + (b - r) / c * 60 : 240 + (r - g) / c * 60;
    return [h, M ? c / M : 0, M];
  };
  const meio = (a) => a.sort((x, y) => x - y)[a.length >> 1];
  const [fx, fy, lx, ly] = { JOVEM: [.49, .175, .07, .045], ADOLESCENTE: [.49, .2, .07, .04], PRE: [.51, .24, .11, .07] }[fase] ?? [.505, .345, .13, .05], hs = [], ss = [];
  for (let y = (fy - ly) * H | 0; y < (fy + ly) * H; y++) for (let x = (fx - lx) * W | 0; x < (fx + lx) * W; x++) {
    const p = (y * W + x) * 4, [h, s, v] = mede(p);
    if (d[p + 3] > 250 && h > -5 && h < 48 && s > .12 && s < .9 && v > 70) { hs.push(h); ss.push(s); }
  }
  if (!hs.length) return;
  const H0 = meio(hs), S0 = meio(ss), RX = (fase ? .072 : .085) * W, RY = (fase ? .055 : .058) * H;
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

/** Tirar o fundo rosa puxa a pele para o verde-oliva: devolve o rosto e o pescoço ao tom quente das outras figuras */
function acertaRosto(d, W, H, fase) {
  const mede = (p) => {
    const r = d[p], g = d[p + 1], b = d[p + 2], M = Math.max(r, g, b), c = M - Math.min(r, g, b);
    return [!c || M !== r ? -99 : (g - b) / c * 60, M ? c / M : 0, M];
  };
  const meio = (a) => a.sort((x, y) => x - y)[a.length >> 1];
  const [fx, fy, lx, ly, cy, RX, RY] = fase === 'PRE' ? [.51, .24, .11, .07, .25, .21, .19] : [.49, .2, .07, .04, .2, .15, .14], hs = [], ss = [], vs = [];
  for (let y = (fy - ly) * H | 0; y < (fy + ly) * H; y++) for (let x = (fx - lx) * W | 0; x < (fx + lx) * W; x++) {
    const p = (y * W + x) * 4, [h, s, v] = mede(p);
    if (d[p + 3] > 250 && h > -5 && h < 60 && s > .12 && s < .95 && v > 50) { hs.push(h); ss.push(s); vs.push(v); }
  }
  if (!hs.length) return;
  const H0 = meio(hs), S0 = meio(ss), V0 = meio(vs), muda = H0 - 35;
  if (muda <= 0) return;
  for (let y = 0; y < H * .5; y++) for (let x = 0; x < W; x++) {
    const longe = Math.hypot((x / W - fx) / RX, (y / H - cy) / RY), p = (y * W + x) * 4;
    if (longe > 1 || !d[p + 3]) continue;
    const [h, s, v] = mede(p);
    if (h < 26 || h > 62 || s < .08) continue;
    // Bochecha e boca já são quentes; cabelo loiro é mais claro e menos forte que a pele: os dois quase não mudam
    const f = Math.min(1, (1 - longe) * 5) * Math.min(1, (h - 26) / 10) * (v > V0 * 1.12 && s < S0 * .85 ? .2 : 1);
    const h2 = h - muda * f, c = v * s, m = v - c;
    d[p + 1] = m + c * h2 / 60; d[p + 2] = m;
  }
}
module.exports = { maos, igualaMaos, acertaRosto };
