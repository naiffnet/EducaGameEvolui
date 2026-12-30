import type { Subject } from '../types';

/**
 * Chefões, guildas e símbolos da loja são gravados como emoji. Aqui cada um aponta para a sua imagem 3D
 * (public/figuras, descritas em site/cenas/objetos.cjs), sem mudar o que as escolas já salvaram.
 */
export const BOSS_LOOKS = [
  { symbol: '🐉', label: 'Dragão Épico', image: 'chefao-dragao' },
  { symbol: '👾', label: 'Monstro Pixel', image: 'chefao-pixel' },
  { symbol: '👹', label: 'Oculto das Sombras', image: 'chefao-sombras' },
  { symbol: '🤖', label: 'Golem de Código', image: 'chefao-golem' },
  { symbol: '🦁', label: 'Leão Guardião', image: 'chefao-leao' },
  { symbol: '🌑', label: 'Eclipse da Distração', image: 'chefao-eclipse' },
  { symbol: '⚡', label: 'Elemental Elétrico', image: 'chefao-eletrico' },
  { symbol: '👑', label: 'Titã Rúnico', image: 'chefao-tita' },
] as const;

const IMAGES = {
  boss: Object.fromEntries(BOSS_LOOKS.map(b => [b.symbol, b.image])),
  guild: {
    '🦉': 'guilda-coruja', '🐺': 'guilda-lobo', '🦊': 'guilda-raposa', '🐢': 'guilda-tartaruga',
    '🦅': 'guilda-aguia', '🐬': 'guilda-golfinho', '🦌': 'guilda-cervo', '🐝': 'guilda-abelha',
  },
  shop: { '🐉': 'simbolo-dragao', '🦅': 'simbolo-fenix' },
} satisfies Record<string, Record<string, string>>;

export type SymbolKind = keyof typeof IMAGES;

/** Imagem do símbolo gravado; sem imagem (dado antigo), a tela mostra o próprio emoji */
export const symbolImage = (kind: SymbolKind, symbol: string): string | undefined => (IMAGES[kind] as Record<string, string>)[symbol];

export const toolImage = (subject: Subject) => `ferramenta-${subject}`;
export const relicImage = (subject: Subject) => `reliquia-${subject}`;
export const STONE_IMAGE = 'pedra-do-saber';
export const SEASON_IMAGE = 'mapa-da-temporada';
