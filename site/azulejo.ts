/**
 * Desenhos do site: painéis de azulejo e ícones, em SVG escrito no HTML. Sem imagem de fora e sem
 * tela do sistema. Cada azulejo tem 80 × 80; `f` é a cor da figura e `b` a do fundo.
 */
const FIGURAS = {
  quarto: (f: string) => `<path fill="${f}" d="M0 0h80A80 80 0 0 1 0 80z"/>`,
  folha: (f: string) => `<path fill="${f}" d="M0 80A80 80 0 0 1 80 0 80 80 0 0 1 0 80z"/>`,
  arcos: (f: string, b: string) => `<path fill="${f}" d="M0 0h80A80 80 0 0 1 0 80z"/><path fill="${b}" d="M0 0h54A54 54 0 0 1 0 54z"/><path fill="${f}" d="M0 0h28A28 28 0 0 1 0 28z"/>`,
  meias: (f: string) => `<path fill="${f}" d="M0 40a40 40 0 0 1 80 0zM0 80a40 40 0 0 1 80 0z"/>`,
  diagonal: (f: string) => `<path fill="${f}" d="M0 0h80L0 80z"/>`,
  casa: (f: string, b: string) => `<path fill="${f}" d="M12 40 40 16l28 24v26H12z"/><path fill="${b}" d="M32 66V51a8 8 0 0 1 16 0v15z"/>`,
  livro: (f: string, b: string) => `<path fill="${f}" d="M11 21c12-4 23-2 29 4 6-6 17-8 29-4v39c-12-4-23-2-29 4-6-6-17-8-29-4z"/><path stroke="${b}" stroke-width="3" d="M40 26v37"/>`,
  mochila: (f: string, b: string) => `<path fill="none" stroke="${f}" stroke-width="5" d="M30 24a10 10 0 0 1 20 0"/><path fill="${f}" d="M17 40a17 17 0 0 1 17-17h12a17 17 0 0 1 17 17v27H17z"/><path fill="${b}" d="M27 46h26v14H27z"/><path fill="${f}" d="M37 46h6v7h-6z"/>`,
  escola: (f: string, b: string) => `<path fill="${f}" d="M9 66V41h16V31l15-14 15 14v10h16v25z"/><path fill="${b}" d="M34 66V54h12v12zM15 48h7v8h-7zM58 48h7v8h-7z"/><circle fill="${b}" cx="40" cy="38" r="6"/>`,
  conversa: (f: string, b: string) => `<path fill="${f}" d="M12 17h56v36H36L22 66V53H12z"/><path fill="${b}" d="M22 28h36v4H22zM22 38h24v4H22z"/>`,
  sol: (f: string) => `<circle fill="${f}" cx="40" cy="40" r="15"/><path stroke="${f}" stroke-width="5" stroke-linecap="round" d="M40 11v6M40 63v6M11 40h6M63 40h6M19.500 19.500l4 4M56.500 56.500l4 4M60.500 19.500l-4 4M23.500 56.500l-4 4"/>`,
  grafico: (f: string) => `<path fill="${f}" d="M14 65V45h13v20zM33 65V31h13v34zM52 65V17h13v48z"/>`,
  agenda: (f: string, b: string) => `<path fill="${f}" d="M13 20h54v47H13zM24 12h6v12h-6zM50 12h6v12h-6z"/><path fill="none" stroke="${b}" stroke-width="5" d="m28 45 9 9 16-17"/>`,
  moedas: (f: string, b: string) => `<circle fill="${f}" cx="33" cy="46" r="21"/><circle fill="${f}" stroke="${b}" stroke-width="4" cx="50" cy="32" r="20"/><circle fill="none" stroke="${b}" stroke-width="3" cx="50" cy="32" r="10"/>`,
  escudo: (f: string, b: string) => `<path fill="${f}" d="m40 12 25 9v18c0 14-10 23-25 30-15-7-25-16-25-30V21z"/><path fill="none" stroke="${b}" stroke-width="5" d="m29 39 8 8 14-15"/>`,
  professor: (f: string, b: string) => `<path fill="${f}" d="M10 15h60v38H10zM37 53h6v14h-6zM26 65h28v4H26z"/><path fill="${b}" d="M20 25h24v4H20zM20 35h36v4H20z"/>`,
};
export type Figura = keyof typeof FIGURAS;

/** Ícone solto, nas cores do texto em volta */
export const icone = (nome: Figura) =>
  `<svg class="icone" viewBox="0 0 80 80" aria-hidden="true">${FIGURAS[nome]('var(--icone)', 'var(--icone-fundo)')}</svg>`;

/** Pares de cor do painel: fundo e figura */
const CORES: Record<string, [string, string]> = {
  a: ['#1c5fb8', '#fff'], b: ['#fff', '#1c5fb8'], c: ['#cfe0f4', '#12305c'], m: ['#12305c', '#cfe0f4'], o: ['#f0b13a', '#12305c'], n: ['#12305c', '#f0b13a'], t: ['#c4532d', '#fff'],
};

/** Cada peça: figura, cor e giro em quartos de volta, como "quarto a 1" */
function painel(linhas: string[][], classe: string): string {
  const [colunas, altura] = [linhas[0].length, linhas.length];
  const pecas = linhas.flatMap((linha, y) => linha.map((peca, x) => {
    const [figura, cor, giro = '0'] = peca.split(' ');
    const [b, f] = CORES[cor];
    return `<g transform="translate(${x * 80} ${y * 80})"><path fill="${b}" d="M-.4-.4h80.8v80.800H-.4z"/><g transform="rotate(${Number(giro) * 90} 40 40)">${FIGURAS[figura as Figura](f, b)}</g></g>`;
  }));
  return `<svg class="${classe}" viewBox="0 0 ${colunas * 80} ${altura * 80}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${pecas.join('')}</svg>`;
}

export const PAINEL_FAMILIA = painel([
  ['quarto a 2', 'casa c', 'folha b', 'arcos o 1', 'quarto a 3'],
  ['folha n', 'arcos a', 'quarto o 1', 'mochila m', 'meias c'],
  ['conversa o', 'quarto b 3', 'sol a', 'folha t 1', 'quarto c 2'],
  ['arcos c 3', 'meias a', 'folha c 1', 'quarto n', 'livro b'],
  ['quarto t 1', 'livro m', 'arcos b 2', 'escola a', 'folha o'],
], 'painel');

export const PAINEL_GESTAO = painel([
  ['arcos m 2', 'escola c', 'quarto a 3', 'folha m', 'quarto c 1'],
  ['quarto o', 'meias a', 'grafico m', 'arcos c', 'folha a 1'],
  ['folha c', 'agenda b', 'quarto n 2', 'moedas c', 'arcos a 3'],
  ['escudo a', 'arcos n 1', 'folha a', 'quarto c 3', 'livro m'],
  ['quarto m 1', 'folha o 1', 'conversa c', 'arcos m', 'quarto a 2'],
], 'painel');

/** Faixa fina que fecha as páginas */
export const FAIXA = painel([
  ['quarto a 2', 'quarto a 3', 'folha m', 'arcos c', 'quarto o 1', 'folha a 1', 'meias c', 'quarto m', 'arcos a 2', 'folha c', 'quarto n 3', 'quarto a', 'arcos m 1', 'folha b', 'meias a', 'quarto c 2'],
], 'faixa');
