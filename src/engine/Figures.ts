import type { HeroAppearance, RpgGender } from '../types';
import type { ArtAge } from './ArtAge';

/** Figuras 3D prontas (public/figuras). Quem gera os arquivos, em site/cenas: personagens.cjs (1º ao 3º ano), fases.cjs (4º ao 9º) e jovens.cjs (Ensino Médio) */

export type FigureTone = 1 | 2 | 3;

/** Amostras dos três tons de pele das figuras: claro, médio e escuro */
export const FIGURE_TONES = ['#f3c3a4', '#a9683f', '#5a3220'];

/** O cadastro guarda 6 tons (0 a 5); as figuras têm 3 */
export const toneOf = (skinTone = 1): FigureTone => (Math.min(2, Math.max(0, Math.floor(skinTone / 2))) + 1) as FigureTone;

/** Tom escolhido na tela (0 a 2), no formato do cadastro */
export const skinToneFor = (index: number) => index * 2 + 1;

/** Largura e altura de toda figura, na mesma proporção */
export const FIGURE_RATIO = 1024 / 704;

/** O herói cresce com a turma: nome do arquivo e quadrado do rosto, na figura de 704 de largura, em cada idade */
const GROWTH = {
  1: { suffix: '', face: { x: 117, y: 44, side: 470 } },
  2: { suffix: '-PRE', face: { x: 182, y: 30, side: 370 } },
  3: { suffix: '-ADOLESCENTE', face: { x: 205, y: 36, side: 305 } },
  4: { suffix: '-JOVEM', face: { x: 195, y: 30, side: 300 } },
};

/** Os Mestres são adultos e não mudam com a turma de quem olha */
const growthOf = (id: string, age: ArtAge = 1) => GROWTH[id.startsWith('MASTER_') ? 1 : age];

export const figureName = (id: string, gender: RpgGender, tone: FigureTone, age?: ArtAge) => `${id}-${gender}${growthOf(id, age).suffix}-${tone}`;

export const faceBox = (id: string, age?: ArtAge) => growthOf(id, age).face;

/** Itens da loja em uso, na ordem em que aparecem ao lado da figura */
export const wornItems = (outfit: HeroAppearance['outfit']): string[] =>
  (['head', 'cape', 'hand', 'colors'] as const).flatMap(slot => outfit?.[slot] ?? []);

export const figureUrl = (name: string) => `${import.meta.env.BASE_URL}figuras/${name}.webp`;
