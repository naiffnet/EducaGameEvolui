// Tira o fundo verde ou rosa das figuras do gerador e grava em WebP transparente.
//   node site/cenas/recorta.cjs PASTA_ORIGEM PASTA_DESTINO [altura] [nome nome ...]
const fs = require('fs'), path = require('path'), os = require('os');
const { execFileSync } = require('child_process');
const { lista, tons, VERDE } = require('./personagens.cjs');
const { jovens, jovensTons } = require('./jovens.cjs');
const { fases, fasesTons } = require('./fases.cjs');
const { maos, igualaMaos, acertaRosto } = require('./maos.cjs');
const [origem, destino, altura = '720', ...nomes] = process.argv.slice(2);
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'recorta-'));

// Metal que reflete o fundo: nesta caixa (milésimos: x0, y0, x1, y1) só a cor quase pura do fundo sai
const metal = (nome) => (/^MAGO_ELEMENTAL-(FE)?MALE-ADOLESCENTE/.test(nome) ? [165, 176, 258, 250] : null);

// Bichos e objetos ficam soltos no ar: nada encosta na borda de baixo. Madeira e dourado no fundo verde perdem o tom esverdeado
const solta = (nome) => /^(guilda|simbolo|ferramenta|reliquia|pedra|mapa)-/.test(nome);
const comChao = (nome) => /^(guilda-raposa|simbolo-fenix|ferramenta-(FILOSOFIA|QUIMICA|ENSINO_RELIGIOSO)|reliquia-INGLES)$/.test(nome); // saíram com luz no chão
const terra = (nome) => /^ferramenta-(MATEMATICA|HISTORIA|GEOGRAFIA|ARTE|INGLES|FISICA|FILOSOFIA|SOCIOLOGIA|ENSINO_RELIGIOSO)$|^reliquia-(GEOGRAFIA|INGLES)$|^mapa-/.test(nome);

const pagina = (png, verde, h, item, fase, marcas, brilho, solto3d, terroso, chao3d, jovem = !!fase) => `<body><pre id="r"></pre><script>
const img = new Image(); img.onload = () => {
  const W = img.width, H = img.height, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
  const im = x.getImageData(0, 0, W, H), d = im.data, n = W * H, k = new Float32Array(n);
  // Quanto cada ponto tem da cor do fundo: 0 nada, 1 puro. Vale também na sombra, que só escurece
  for (let i = 0; i < n; i++) {
    const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
    const cor = ${verde ? 'g' : 'Math.min(r, b)'}, resto = ${verde ? 'Math.max(r, b)' : 'g'};
    // Base preta com reflexo da cor: escura demais para ser fundo
    k[i] = cor - resto < 18 ? 0 : (cor - resto) / cor * Math.min(1, Math.max(0, (cor - ${item ? 15 : verde ? 50 : 25}) / ${item ? 25 : verde ? 70 : 40}));
  }
  // Fundo que saiu desbotado: a cor da borda passa a valer como fundo puro
  const borda = []; for (let y = 0; y < H; y += 4) borda.push(k[y * W + 3], k[y * W + W - 4]);
  const puro = Math.max(.6, borda.sort((a, b) => a - b)[borda.length >> 3]); for (let i = 0; i < n; i++) k[i] = Math.min(1, k[i] / puro);
  ${brilho ? `for (let i = 0; i < n; i++) { const a = i % W / W * 1000, b = (i / W | 0) / H * 1000; if (a > ${brilho[0]} && b > ${brilho[1]} && a < ${brilho[2]} && b < ${brilho[3]}) k[i] = Math.max(0, (k[i] - .65) / .35); }` : ''}
  // Cor parecida dentro da figura só some se estiver ligada ao fundo ou for a cor pura
  const fora = new Uint8Array(n), pilha = [];
  const poe = (i) => { if (!fora[i] && k[i] > .3) { fora[i] = 1; pilha.push(i); } };
  for (let i = 0; i < n; i++) if (k[i] > ${item || (verde && !jovem) ? .8 : .5}) poe(i); // no rosa ninguém veste roxo, nem os jovens vestem verde no verde: a sombra presa entre o braço e o corpo também sai
  while (pilha.length) { const i = pilha.pop(), a = i % W; if (a) poe(i - 1); if (a < W - 1) poe(i + 1); if (i >= W) poe(i - W); if (i < n - W) poe(i + W); }
  ${!verde && (fase === 'PRE' || fase === 'ADOLESCENTE') ? `// No rosa, sombra colorida no tecido não é fundo: fica o fundo de verdade e dois pontos de borda em volta dele
  const visto = new Uint8Array(n), certo = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    if (visto[i] || !fora[i] || k[i] <= .55) continue;
    const grupo = [i]; visto[i] = 1; let beira = false;
    for (let q = 0; q < grupo.length; q++) {
      const j = grupo[q], a = j % W; if (!a || a === W - 1 || j < W || j >= n - W) beira = true;
      for (const v of [a ? j - 1 : j, a < W - 1 ? j + 1 : j, j >= W ? j - W : j, j < n - W ? j + W : j]) if (!visto[v] && fora[v] && k[v] > .55) { visto[v] = 1; grupo.push(v); }
    }
    if (beira || grupo.length > 60) for (const j of grupo) certo[j] = 1;
  }
  for (let volta = 0; volta < 2; volta++) {
    const novos = [];
    for (let i = W; i < n - W; i++) if (!certo[i] && fora[i] && (certo[i - 1] || certo[i + 1] || certo[i - W] || certo[i + W])) novos.push(i);
    for (const i of novos) certo[i] = 1;
  }
  fora.set(certo);` : ''}
  ${verde && (fase === 'PRE' || fase === 'ADOLESCENTE') ? `// No verde, reflexo na manga abria furinhos: ilha pequena que não é da cor pura do fundo volta a ser figura
  const visto = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    if (visto[i] || !fora[i]) continue;
    const grupo = [i]; visto[i] = 1; let soma = 0;
    for (let q = 0; q < grupo.length; q++) {
      const j = grupo[q], a = j % W; soma += k[j];
      for (const v of [a ? j - 1 : j, a < W - 1 ? j + 1 : j, j >= W ? j - W : j, j < n - W ? j + W : j]) if (!visto[v] && fora[v]) { visto[v] = 1; grupo.push(v); }
    }
    if (grupo.length < 900 && soma / grupo.length < .72) for (const j of grupo) fora[j] = 0;
  }` : ''}
  ${chao3d ? `// Luz amarelada do chão, ligada à borda de baixo
  const chao = new Uint8Array(n), fila = [];
  const pisa = (i) => { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; if (!chao[i] && i >= n * .895 && (fora[i] || (g > r - 4 && g - b > 20))) { chao[i] = 1; fila.push(i); } };
  for (let i = n - W; i < n; i++) pisa(i);
  while (fila.length) { const i = fila.pop(), a = i % W; if (a) pisa(i - 1); if (a < W - 1) pisa(i + 1); pisa(i - W); if (i < n - W) pisa(i + W); }
  for (let i = 0; i < n; i++) if (chao[i]) { fora[i] = 1; k[i] = 1; }` : ''}
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let i = 0; i < n; i++) {
    const p = i * 4, a = fora[i] ? 1 - Math.min(1, Math.max(0, (k[i] - .3) / .4)) : 1;
    // Nenhuma figura usa a cor do próprio fundo, então o reflexo dela sai de toda parte
    ${verde ? 'd[p + 1] = Math.min(d[p + 1], Math.max(d[p], d[p + 2]))' : '{ d[p] = Math.min(d[p], Math.max(d[p + 1], d[p] - (Math.min(d[p], d[p + 2]) - d[p + 1]))); d[p + 2] = Math.min(d[p + 2], Math.max(d[p + 1], d[p + 2] - 60)); }'};
    ${terroso ? `if (d[p] > d[p + 2]) d[p + 1] = Math.min(d[p + 1], d[p + 2] + (d[p] - d[p + 2]) * ${terroso});` : ''}
    d[p + 3] = 255 * ${item ? 'a' : `(${jovem} || i < n * .8 ? Math.max(0, (a - .4) / .6) : a)`}; // some a névoa do fundo; a base preta fica como está
    if (a > .5) { const u = i % W, v = i / W | 0; if (u < x0) x0 = u; if (u > x1) x1 = u; if (v < y0) y0 = v; if (v > y1) y1 = v; }
  }
  ${solto3d || fase === 'PRE' || fase === 'ADOLESCENTE' ? `// Cisco solto longe do corpo, ou risco encostado na beira da imagem, sai. Raposa, lobo e cristal são grandes e ficam
  const solto = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    if (solto[i] || d[i * 4 + 3] < 10) continue;
    const grupo = [i]; solto[i] = 1; let beira = false;
    for (let q = 0; q < grupo.length; q++) {
      const j = grupo[q], a = j % W; if (!a || a === W - 1 || j < W || j >= n - W) beira = true;
      for (const v of [a ? j - 1 : j, a < W - 1 ? j + 1 : j, j >= W ? j - W : j, j < n - W ? j + W : j]) if (!solto[v] && d[v * 4 + 3] >= 10) { solto[v] = 1; grupo.push(v); }
    }
    if (grupo.length < (beira ? 800 : 110)) for (const j of grupo) d[j * 4 + 3] = 0;
  }` : ''}
  ${!verde && (fase === 'PRE' || fase === 'ADOLESCENTE') ? `(${acertaRosto})(d, W, H, '${fase}');` : ''}
  ${marcas.length ? `(${igualaMaos})(d, W, H, '${fase}', ${JSON.stringify(marcas)});` : ''}
  x.putImageData(im, 0, 0);
  // Mesma escala para todos: corta só a sobra dos lados e de cima
  const o = document.createElement('canvas'), s = ${h} / H; o.width = Math.round(W * s); o.height = ${h};
  const y = o.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(c, 0, 0, o.width, o.height);
  document.getElementById('r').textContent = o.toDataURL('image/webp', .88) + '|' + [x0, y0, x1, y1].map((v) => Math.round(v * s)).join();
}; img.src = 'data:image/png;base64,${png}';</script>`;

fs.mkdirSync(destino, { recursive: true });
// As pessoas saem nos três tons; o tom original usa a própria figura
for (const { nome, base, original, fundo, item, altura: propria = 320 } of [...lista.filter((x) => x.item), ...tons, ...jovens, ...jovensTons, ...fases, ...fasesTons]) {
  const png = path.join(origem, (original ? base : nome) + '.png');
  if ((nomes.length && !nomes.includes(nome)) || !fs.existsSync(png)) continue;
  const html = path.join(tmp, 'p.html');
  fs.writeFileSync(html, pagina(fs.readFileSync(png).toString('base64'), fundo === VERDE, item ? propria : +altura, item && !/^(chefao|guilda|simbolo)-/.test(nome), nome.match(/-(JOVEM|PRE|ADOLESCENTE)/)?.[1] ?? '', item ? [] : maos(nome), metal(nome), solta(nome), terra(nome) && (/FISICA|SOCIOLOGIA|ARTE/.test(nome) ? .58 : .74), comChao(nome)));
  const dom = execFileSync(EDGE, ['--headless=new', '--disable-gpu', '--virtual-time-budget=8000', '--user-data-dir=' + path.join(tmp, 'edge'), '--dump-dom', 'file:///' + html.replaceAll('\\', '/')], { encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore'] });
  const m = dom.match(/data:image\/webp;base64,([^|]+)\|([\d,]+)/);
  if (!m) { console.log(nome, 'FALHOU'); continue; }
  const buf = Buffer.from(m[1], 'base64');
  fs.writeFileSync(path.join(destino, nome + '.webp'), buf);
  console.log(nome, Math.round(buf.length / 1024) + ' KB', 'caixa', m[2]);
}
