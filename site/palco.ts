import { lugar } from './cenas/palco.ts';

/** Gira a roda de figuras do palco. Sem este script, a página mostra a primeira figura e continua completa. */
const palco = document.querySelector<HTMLElement>('.palco')!;
const roda = palco.querySelector<HTMLElement>('.roda')!;
const inunda = palco.querySelector<HTMLElement>('.palco-inunda')!;
const palavra = palco.querySelector<HTMLElement>('.palavra')!;
const figuras = [...roda.querySelectorAll<HTMLButtonElement>('.figura')];
const parado = matchMedia('(prefers-reduced-motion: reduce)');
let atual = 0;
let onda: Animation | undefined;

function inundar(cor: string) {
  onda?.finish();
  document.body.style.setProperty('--cor', cor);
  const pronto = () => { palco.style.backgroundColor = cor; inunda.style.backgroundColor = 'transparent'; };
  if (parado.matches) return pronto();
  const p = palco.getBoundingClientRect(), r = roda.getBoundingClientRect();
  const centro = `${r.left - p.left + r.width / 2}px ${r.bottom - p.top - 40}px`;
  inunda.style.backgroundColor = cor;
  onda = inunda.animate({ clipPath: [`circle(0 at ${centro})`, `circle(150% at ${centro})`] }, { duration: 750, easing: 'cubic-bezier(.5, 0, .2, 1)', fill: 'backwards' });
  onda.onfinish = pronto;
}

function mostrar(novo: number) {
  const n = figuras.length;
  if (novo === atual) return;
  atual = (novo + n) % n;
  figuras.forEach((f, i) => {
    const { p, x } = lugar((i - atual + n) % n, n);
    f.dataset.p = p;
    f.style.setProperty('--x', `${x}%`);
    f.tabIndex = p === 'f' ? -1 : 0;
  });
  const f = figuras[atual];
  palco.querySelector('.conta-figuras b')!.textContent = String(atual + 1).padStart(2, '0');
  palco.querySelector('.nome-atual')!.textContent = ` ${f.ariaLabel}`;
  if (!f.dataset.palavra) return;
  palavra.textContent = f.dataset.palavra;
  palavra.style.setProperty('--letras', String(f.dataset.palavra.length));
  if (!parado.matches) palavra.animate({ translate: ['0 24%', '0 0'], opacity: [0, 1] }, { duration: 500, easing: 'cubic-bezier(.2, .8, .2, 1)' });
  inundar(f.dataset.cor!);
}

/** Ensino Médio: os mesmos personagens, crescidos (site/cenas/jovens.cjs) */
const jovens = import.meta.glob<string>('./img/figuras/*-JOVEM.webp', { eager: true, query: '?url', import: 'default' });
const imagens = figuras.map(f => f.querySelector('img')!);
const pequenos = imagens.map(i => i.src);
for (const porta of document.querySelectorAll<HTMLElement>('[data-etapa]')) {
  porta.addEventListener('click', () => {
    const medio = porta.dataset.etapa === 'medio';
    palco.classList.toggle('palco-jovem', medio);
    imagens.forEach((img, i) => { img.src = (medio && jovens[`./img/figuras/${figuras[i].dataset.arquivo}-JOVEM.webp`]) || pequenos[i]; });
    // Cada etapa abre no personagem que tem a cor da sua porta
    mostrar(medio ? 1 : 0);
  });
}

let inicio: number | null = null;
let arrastou = false;
roda.addEventListener('pointerdown', e => { inicio = e.clientX; arrastou = false; });
addEventListener('pointerup', e => {
  if (inicio === null) return;
  const dx = e.clientX - inicio;
  inicio = null;
  if (Math.abs(dx) < 40) return;
  arrastou = true;
  mostrar(atual + (dx < 0 ? 1 : -1));
});
addEventListener('pointercancel', () => { inicio = null; });
figuras.forEach((f, i) => f.addEventListener('click', e => { if (!arrastou || !e.detail) mostrar(i); }));
for (const b of palco.querySelectorAll<HTMLButtonElement>('[data-passo]')) b.addEventListener('click', () => mostrar(atual + Number(b.dataset.passo)));
