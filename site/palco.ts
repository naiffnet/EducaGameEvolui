import { conviteDe } from './cenas/convites.ts';
import { lugar } from './cenas/palco.ts';

/** Gira a roda de figuras do palco. Sem este script, a página mostra a primeira figura e continua completa. */
const palco = document.querySelector<HTMLElement>('.palco')!;
const roda = palco.querySelector<HTMLElement>('.roda')!;
const inunda = palco.querySelector<HTMLElement>('.palco-inunda')!;
const palavra = palco.querySelector<HTMLElement>('.palavra')!;
const figuras = [...roda.querySelectorAll<HTMLButtonElement>('.figura')];
const pensamento = roda.querySelector<HTMLDialogElement>('#pensamento')!;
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
  if (pensamento.open) pensar();
  if (!f.dataset.palavra) return;
  palavra.textContent = f.dataset.palavra;
  palavra.style.setProperty('--letras', String(f.dataset.palavra.length));
  if (!parado.matches) palavra.animate({ translate: ['0 24%', '0 0'], opacity: [0, 1] }, { duration: 500, easing: 'cubic-bezier(.2, .8, .2, 1)' });
  inundar(f.dataset.cor!);
}

let inicio: number | null = null;
let arrastou = false;
roda.addEventListener('pointerdown', e => { if (!pensamento.contains(e.target as Node)) inicio = e.clientX; arrastou = false; });
addEventListener('pointerup', e => {
  if (inicio === null) return;
  const dx = e.clientX - inicio;
  inicio = null;
  if (Math.abs(dx) < 40) return;
  arrastou = true;
  mostrar(atual + (dx < 0 ? 1 : -1));
});
addEventListener('pointercancel', () => { inicio = null; });

/** O pensamento do personagem que está no centro: o balão é o mesmo e muda de conteúdo */
function pensar() {
  const f = figuras[atual], c = conviteDe(f.dataset.arquivo!)!, parte = (seletor: string) => pensamento.querySelector(seletor)!;
  parte('.pensamento-pergunta').textContent = c.pergunta;
  parte('h2').textContent = f.ariaLabel;
  parte('.pensamento-historia').textContent = c.historia;
  parte('ul').replaceChildren(...c.qualidades.map(q => Object.assign(document.createElement('li'), { textContent: q })));
  if (!pensamento.open) pensamento.show();
  palco.style.setProperty('--balao', `${pensamento.offsetHeight}px`); // no celular, abre lugar acima do personagem
  if (!parado.matches) pensamento.animate({ scale: [.6, 1], opacity: [0, 1] }, { duration: 420, easing: 'cubic-bezier(.2, 1.3, .4, 1)' });
}
let espera = 0;
/** Se a roda ainda vai girar, espera a figura chegar ao centro */
function abrir(girou: boolean) {
  clearTimeout(espera);
  espera = window.setTimeout(() => {
    pensar();
    pensamento.scrollIntoView({ block: 'nearest', behavior: parado.matches ? 'auto' : 'smooth' });
  }, girou && !parado.matches ? 550 : 0);
}
function fechar() {
  clearTimeout(espera);
  if (!pensamento.open) return;
  const foco = pensamento.contains(document.activeElement);
  pensamento.close();
  if (foco) figuras[atual].focus({ preventScroll: true });
}
palco.querySelector('[data-conhecer]')!.addEventListener('click', () => (pensamento.open ? fechar() : abrir(false)));
pensamento.querySelector('[data-fechar]')!.addEventListener('click', fechar);
addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });
palco.addEventListener('click', e => { if (!arrastou && !(e.target as Element).closest('dialog, button, a')) fechar(); }); // toque no fundo

figuras.forEach((f, i) => f.addEventListener('click', e => {
  if (arrastou && e.detail) return;
  const girou = i !== atual;
  if (!girou && pensamento.open) return fechar();
  const aberto = pensamento.open;
  mostrar(i);
  if (!aberto) abrir(girou);
}));
for (const b of palco.querySelectorAll<HTMLButtonElement>('[data-passo]')) b.addEventListener('click', () => mostrar(atual + Number(b.dataset.passo)));
