import type { HeroAppearance, RpgGender } from '../types';

/** Figuras 3D prontas (public/figuras). Quem gera os arquivos: site/cenas/personagens.cjs */

export type FigureTone = 1 | 2 | 3;

/** Amostras dos três tons de pele das figuras: claro, médio e escuro */
export const FIGURE_TONES = ['#f3c3a4', '#a9683f', '#5a3220'];

/** O cadastro guarda 6 tons (0 a 5); as figuras têm 3 */
export const toneOf = (skinTone = 1): FigureTone => (Math.min(2, Math.max(0, Math.floor(skinTone / 2))) + 1) as FigureTone;

/** Tom escolhido na tela (0 a 2), no formato do cadastro */
export const skinToneFor = (index: number) => index * 2 + 1;

/** Largura e altura de toda figura, na mesma proporção */
export const FIGURE_RATIO = 1024 / 704;

export const figureName = (id: string, gender: RpgGender, tone: FigureTone) => `${id}-${gender}-${tone}`;

/** Itens da loja em uso, na ordem em que aparecem ao lado da figura */
export const wornItems = (outfit: HeroAppearance['outfit']): string[] =>
  (['head', 'cape', 'hand', 'colors'] as const).flatMap(slot => outfit?.[slot] ?? []);

export const figureUrl = (name: string) => `${import.meta.env.BASE_URL}figuras/${name}.webp`;
