import type { SchoolYear } from '../types';

/** Faixa de idade da turma, que define quanta definição o desenho do herói tem */
export type ArtAge = 1 | 2 | 3 | 4;

export const ART_AGES: { id: ArtAge; label: string; years: string }[] = [
  { id: 1, label: '1º ao 3º ano', years: '6 a 8 anos' },
  { id: 2, label: '4º ao 6º ano', years: '9 a 11 anos' },
  { id: 3, label: '7º ao 9º ano', years: '12 a 14 anos' },
  { id: 4, label: 'Ensino Médio', years: '15 a 18 anos' },
];

/** Quem não está em uma turma (professor, gestão) vê a faixa do meio do Ensino Fundamental */
export const DEFAULT_ART_AGE: ArtAge = 2;

export function artAgeFor(year: SchoolYear | null | undefined): ArtAge {
  if (!year) return DEFAULT_ART_AGE;
  if (year.startsWith('EM')) return 4;
  const n = Number(year.slice(2));
  return n <= 3 ? 1 : n <= 6 ? 2 : 3;
}
