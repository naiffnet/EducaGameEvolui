/** Ícones do site, em SVG escrito no HTML (80 × 80). `f` é a cor da figura e `b` a do fundo. */
const FIGURAS = {
  casa: (f: string, b: string) => `<path fill="${f}" d="M12 40 40 16l28 24v26H12z"/><path fill="${b}" d="M32 66V51a8 8 0 0 1 16 0v15z"/>`,
  livro: (f: string, b: string) => `<path fill="${f}" d="M11 21c12-4 23-2 29 4 6-6 17-8 29-4v39c-12-4-23-2-29 4-6-6-17-8-29-4z"/><path stroke="${b}" stroke-width="3" d="M40 26v37"/>`,
  mochila: (f: string, b: string) => `<path fill="none" stroke="${f}" stroke-width="5" d="M30 24a10 10 0 0 1 20 0"/><path fill="${f}" d="M17 40a17 17 0 0 1 17-17h12a17 17 0 0 1 17 17v27H17z"/><path fill="${b}" d="M27 46h26v14H27z"/><path fill="${f}" d="M37 46h6v7h-6z"/>`,
  escola: (f: string, b: string) => `<path fill="${f}" d="M9 66V41h16V31l15-14 15 14v10h16v25z"/><path fill="${b}" d="M34 66V54h12v12zM15 48h7v8h-7zM58 48h7v8h-7z"/><circle fill="${b}" cx="40" cy="38" r="6"/>`,
  conversa: (f: string, b: string) => `<path fill="${f}" d="M12 17h56v36H36L22 66V53H12z"/><path fill="${b}" d="M22 28h36v4H22zM22 38h24v4H22z"/>`,
  grafico: (f: string) => `<path fill="${f}" d="M14 65V45h13v20zM33 65V31h13v34zM52 65V17h13v48z"/>`,
  agenda: (f: string, b: string) => `<path fill="${f}" d="M13 20h54v47H13zM24 12h6v12h-6zM50 12h6v12h-6z"/><path fill="none" stroke="${b}" stroke-width="5" d="m28 45 9 9 16-17"/>`,
  moedas: (f: string, b: string) => `<circle fill="${f}" cx="33" cy="46" r="21"/><circle fill="${f}" stroke="${b}" stroke-width="4" cx="50" cy="32" r="20"/><circle fill="none" stroke="${b}" stroke-width="3" cx="50" cy="32" r="10"/>`,
  escudo: (f: string, b: string) => `<path fill="${f}" d="m40 12 25 9v18c0 14-10 23-25 30-15-7-25-16-25-30V21z"/><path fill="none" stroke="${b}" stroke-width="5" d="m29 39 8 8 14-15"/>`,
  professor: (f: string, b: string) => `<path fill="${f}" d="M10 15h60v38H10zM37 53h6v14h-6zM26 65h28v4H26z"/><path fill="${b}" d="M20 25h24v4H20zM20 35h36v4H20z"/>`,
};
export type Figura = keyof typeof FIGURAS;

/** Nas cores do bloco em volta */
export const icone = (nome: Figura) =>
  `<svg class="icone" viewBox="0 0 80 80" aria-hidden="true">${FIGURAS[nome]('var(--icone)', 'var(--icone-fundo)')}</svg>`;
