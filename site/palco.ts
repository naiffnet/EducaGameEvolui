import { conviteDe } from './cenas/convites.ts';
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

/** O convite do personagem : a janela é a mesma e muda de conteúdo */
const janela = palco.querySelector<HTMLDialogElement>('#convite-heroi');
let espera = 0;
function preencher() {
  const f = figuras[atual], c = conviteDe(f.dataset.arquivo!)!, poe = (classe: string, texto: string) => { janela!.querySelector(`.convite-${classe}`)!.textContent = texto; };
  janela!.scrollTop = 0;
  janela!.querySelector('img')!.src = f.querySelector('img')!.src;
  janela!.querySelector('h2')!.textContent = f.ariaLabel;
  poe('pergunta', c.pergunta); poe('historia', c.historia); poe('materias', c.materias); poe('desafio', c.desafio); poe('acao', `Quero ser ${f.ariaLabel}`);
  janela!.querySelector('ul')!.replaceChildren(...c.qualidades.map(q => Object.assign(document.createElement('li'), { textContent: q })));
}
/** Se a roda ainda vai girar, espera a figura chegar ao centro */
function convidar(girou: boolean) {
  if (!janela) return;
  clearTimeout(espera);
  espera = window.setTimeout(() => { preencher(); if (!janela.open) janela.showModal(); }, girou && !parado.matches ? 550 : 0);
}
if (janela) {
  palco.querySelector('[data-conhecer]')!.addEventListener('click', () => convidar(false));
  janela.querySelector('[data-fechar]')!.addEventListener('click', () => janela.close());
  janela.addEventListener('click', e => { if (e.target === janela) janela.close(); }); // toque fora da janela
  for (const b of janela.querySelectorAll<HTMLButtonElement>('[data-convite]')) b.addEventListener('click', () => { mostrar(atual + Number(b.dataset.convite)); preencher(); });
}

figuras.forEach((f, i) => f.addEventListener('click', e => {
  if (arrastou && e.detail) return;
  const girou = i !== atual;
  mostrar(i);
  convidar(girou);
}));
for (const b of palco.querySelectorAll<HTMLButtonElement>('[data-passo]')) b.addEventListener('click', () => mostrar(atual + Number(b.dataset.passo)));
