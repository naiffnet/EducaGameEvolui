/** Copia para site/img/figuras as figuras que o site usa e refaz a imagem de compartilhamento (site/public/og.png). Rodar depois de recorta.cjs: node site/cenas/vitrine.cjs */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

/** Tom de pele de cada figura no site, para a turma ter gente diferente. Sem indicação, usa o claro. */
const TONS = {
  'MAGO_ELEMENTAL-FEMALE': 3, 'CURANDEIRO-MALE': 2, 'SOBERANO-FEMALE': 2, 'ATLETA-MALE': 3, 'ERUDITO-FEMALE': 3, 'ACROBATA-FEMALE': 3,
  'GUARDIAO_ANIMAIS-FEMALE': 3, 'GUARDIAO_LUZ-MALE': 2, 'POETA-MALE': 3, 'MASTER_NUMEROS-FEMALE': 2, 'MASTER_PALAVRAS-FEMALE': 3,
  'MASTER_CHAMA-FEMALE': 2, 'MASTER_ENGENHOS-MALE': 2, 'MASTER_MOVIMENTO-MALE': 3, 'MASTER_ERAS-FEMALE': 2, 'MASTER_MAPAS-MALE': 3, 'CAMPEAO-FEMALE': 3,
};

import('./palco.ts').then(({ ARQUIVOS }) => {
  const raiz = path.join(__dirname, '..', '..'), destino = path.join(raiz, 'site', 'img', 'figuras');
  fs.mkdirSync(destino, { recursive: true });
  for (const nome of ARQUIVOS) fs.copyFileSync(path.join(raiz, 'public', 'figuras', `${nome}-${TONS[nome] ?? 1}.webp`), path.join(destino, `${nome}.webp`));
  capa(raiz, destino);
  console.log(`${ARQUIVOS.length} figuras copiadas`);
});

/** 1200 x 630, com a palavra atrás e cinco figuras na frente */
function capa(raiz, figuras) {
  const url = p => pathToFileURL(p).href;
  const fonte = url(path.join(raiz, 'node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-italic.woff2'));
  const lugares = [['MAGO_ELEMENTAL-FEMALE', 170, 380], ['BARDO-MALE', 380, 330], ['DETETIVE-MALE', 600, 480], ['CURANDEIRO-MALE', 820, 330], ['SOBERANO-FEMALE', 1030, 380]];
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'capa-'));
  const html = path.join(pasta, 'capa.html');
  fs.writeFileSync(html, `<meta charset="utf-8"><style>
@font-face{font-family:A;src:url("${fonte}");font-weight:100 900;font-stretch:62% 125%;font-style:italic}
body{margin:0;height:630px;overflow:hidden;position:relative;background:#d63900;color:#fff;font:italic 900 40px/1 A;font-stretch:72%}
p,b,img{position:absolute;margin:0}p{left:0;right:0;top:78px;text-align:center;font-size:226px;font-stretch:100%;line-height:.82;letter-spacing:-.03em}b{left:44px;top:22px}
img{bottom:14px;translate:-50% 0;filter:drop-shadow(-10px 8px 12px #0005)}</style><b>EDUCAGAME EVOLUI</b><p>CRESCER</p>${lugares.map(([n, x, h]) => `<img src="${url(path.join(figuras, n + '.webp'))}" style="left:${x}px;height:${h}px;z-index:${h}">`).join('')}`);
  execFileSync(EDGE, ['--headless=new', '--hide-scrollbars', '--allow-file-access-from-files', '--user-data-dir=' + path.join(pasta, 'edge'), '--window-size=1200,630', '--screenshot=' + path.join(raiz, 'site', 'public', 'og.png'), url(html)], { stdio: 'ignore' });
}
