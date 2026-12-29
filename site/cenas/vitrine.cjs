/** Copia para site/img/figuras as figuras que o site usa e refaz as imagens de compartilhamento (site/public/og.png e og-gestores.png). Rodar depois de recorta.cjs: node site/cenas/vitrine.cjs */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

/** Tom de pele de cada figura no site, para a turma ter gente diferente. Sem indicação, usa o claro. */
const TONS = {
  'MAGO_ELEMENTAL-FEMALE': 3, 'CURANDEIRO-MALE': 2, 'SOBERANO-FEMALE': 2, 'ATLETA-MALE': 3, 'ERUDITO-FEMALE': 3, 'ACROBATA-FEMALE': 3,
  'GUARDIAO_ANIMAIS-FEMALE': 3, 'GUARDIAO_LUZ-MALE': 2, 'POETA-MALE': 3, 'CAMPEAO-FEMALE': 3,
};

import('./palco.ts').then(({ ARQUIVOS }) => {
  const raiz = path.join(__dirname, '..', '..'), destino = path.join(raiz, 'site', 'img', 'figuras');
  fs.mkdirSync(destino, { recursive: true });
  for (const nome of ARQUIVOS) fs.copyFileSync(path.join(raiz, 'public', 'figuras', `${nome}-${TONS[nome] ?? 1}.webp`), path.join(destino, `${nome}.webp`));
  capaDosAlunos(raiz, destino);
  capaDosGestores(raiz);
  console.log(`${ARQUIVOS.length} figuras copiadas`);
});

const url = p => pathToFileURL(p).href;

/** Fotografa uma página de 1200 x 630 com o Edge */
function fotografar(raiz, saida, estilo, corpo) {
  const fonte = url(path.join(raiz, 'node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-italic.woff2'));
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'capa-'));
  const html = path.join(pasta, 'capa.html');
  fs.writeFileSync(html, `<meta charset="utf-8"><style>
@font-face{font-family:A;src:url("${fonte}");font-weight:100 900;font-stretch:62% 125%;font-style:italic}
body{margin:0;height:630px;overflow:hidden;position:relative;color:#fff;font:italic 900 40px/1 A;font-stretch:72%}
p,b,img{position:absolute;margin:0}b{left:44px;top:22px}
${estilo}</style><b>EDUCAGAME EVOLUI</b>${corpo}`);
  execFileSync(EDGE, ['--headless=new', '--hide-scrollbars', '--allow-file-access-from-files', '--user-data-dir=' + path.join(pasta, 'edge'), '--window-size=1200,630', '--screenshot=' + path.join(raiz, 'site', 'public', saida), url(html)], { stdio: 'ignore' });
}

/** A palavra atrás e cinco figuras na frente */
function capaDosAlunos(raiz, figuras) {
  const lugares = [['MAGO_ELEMENTAL-FEMALE', 170, 380], ['BARDO-MALE', 380, 330], ['DETETIVE-MALE', 600, 480], ['CURANDEIRO-MALE', 820, 330], ['SOBERANO-FEMALE', 1030, 380]];
  fotografar(raiz, 'og.png', `body{background:#d63900}
p{left:0;right:0;top:78px;text-align:center;font-size:226px;font-stretch:100%;line-height:.82;letter-spacing:-.03em}
img{bottom:14px;translate:-50% 0;filter:drop-shadow(-10px 8px 12px #0005)}`, `<p>CRESCER</p>${lugares.map(([n, x, h]) => `<img src="${url(path.join(figuras, n + '.webp'))}" style="left:${x}px;height:${h}px;z-index:${h}">`).join('')}`);
}

/** Para quem contrata: foto de gente de verdade, sem personagens */
function capaDosGestores(raiz) {
  fotografar(raiz, 'og-gestores.png', `body{background:#1a56e8}
p{left:44px;top:150px;width:560px;font-size:92px;line-height:.95;letter-spacing:-.02em;text-transform:uppercase}
img{right:0;top:0;width:620px;height:630px;object-fit:cover;object-position:52% 35%;clip-path:polygon(12% 0,100% 0,100% 100%,0 100%)}`, `<img src="${url(path.join(raiz, 'site/img/fotos/diretora-1400.webp'))}"><p>O aluno some aos poucos. Perceba antes.</p>`);
}