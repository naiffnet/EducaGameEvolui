import type { SchoolYear } from '../types';

/**
 * Jornada do herói na Educação Básica (estudo "Paralelo RPG (SRD 5.2) × BNCC", 2026-12-07).
 *
 * Do SRD 5.2 (CC-BY-4.0) vem a estrutura: 20 níveis, 4 patamares e custo crescente por nível.
 * Os valores são próprios, calibrados pelo número de habilidades da BNCC em jogo em cada ano,
 * para que o aluno suba de nível todo ano e chegue ao 20 na conclusão do Ensino Médio:
 *
 *   XP do ano = habilidades em jogo no ano × XP por habilidade ÷ 0,7
 *
 * Os outros 30% vêm de frequência, missões, aulas e sequências, com teto por ano letivo,
 * para que o nível reflita aprendizagem.
 */

export const MAX_LEVEL = 20;

/** XP acumulado para alcançar cada nível (índice 0 = nível 1). Cada nível custa 15% a mais que o anterior. */
export const LEVEL_THRESHOLDS = [
  0, 3200, 6800, 11000, 15800, 21400, 27700, 35100, 43500, 53200,
  64400, 77200, 91900, 108900, 128400, 150800, 176600, 206300, 240400, 279600,
] as const;

/** XP para passar do nível informado ao seguinte (0 no nível máximo) */
export function xpToNextLevel(level: number): number {
  if (level >= MAX_LEVEL) return 0;
  const l = Math.max(1, Math.floor(level));
  return LEVEL_THRESHOLDS[l] - LEVEL_THRESHOLDS[l - 1];
}

/** Patamares do SRD com nomes próprios da jornada escolar */
export const JOURNEY_TIERS = [
  { tier: 1, name: 'Aprendiz', minLevel: 1, maxLevel: 4, years: '1º ao 3º ano' },
  { tier: 2, name: 'Explorador', minLevel: 5, maxLevel: 10, years: '4º ao 6º ano' },
  { tier: 3, name: 'Desbravador', minLevel: 11, maxLevel: 16, years: '7º ao 9º ano' },
  { tier: 4, name: 'Mestre', minLevel: 17, maxLevel: 20, years: 'Ensino Médio' },
] as const;

export function journeyTier(level: number) {
  return [...JOURNEY_TIERS].reverse().find(t => level >= t.minLevel) ?? JOURNEY_TIERS[0];
}

/** Bônus de proficiência do SRD por nível: +2 (1–4) até +6 (17–20) */
export const proficiencyBonus = (level: number) => 2 + Math.floor((Math.min(MAX_LEVEL, Math.max(1, level)) - 1) / 4);

const YEARS: SchoolYear[] = ['EF1', 'EF2', 'EF3', 'EF4', 'EF5', 'EF6', 'EF7', 'EF8', 'EF9', 'EM1', 'EM2', 'EM3'];

/** XP por habilidade dominada, por ano: cresce como o Nível de Desafio do SRD */
export const SKILL_XP_BY_YEAR: Record<SchoolYear, number> = {
  EF1: 20, EF2: 25, EF3: 30, EF4: 35, EF5: 40, EF6: 50, EF7: 60, EF8: 70, EF9: 90, EM1: 150, EM2: 170, EM3: 190,
};

/** Habilidades da BNCC em jogo por ano (códigos de bloco contados em cada ano que cobrem) */
export const BNCC_SKILLS_IN_PLAY: Record<SchoolYear, number> = {
  EF1: 155, EF2: 165, EF3: 185, EF4: 186, EF5: 186, EF6: 275, EF7: 277, EF8: 286, EF9: 282, EM1: 183, EM2: 183, EM3: 183,
};

/** Parte do XP do ano que vem do domínio de habilidades */
export const SKILL_XP_SHARE = 0.7;

export const skillXpForYear = (year: SchoolYear) => SKILL_XP_BY_YEAR[year];

/** XP previsto para o ano letivo, arredondado à centena */
export const yearXpBudget = (year: SchoolYear) =>
  Math.round((BNCC_SKILLS_IN_PLAY[year] * SKILL_XP_BY_YEAR[year]) / SKILL_XP_SHARE / 100) * 100;

/** Teto do XP que não vem de habilidades (frequência, missões, aulas, sequências) no ano */
export const otherXpCap = (year: SchoolYear) => Math.round(yearXpBudget(year) * (1 - SKILL_XP_SHARE));

/** Bônus por dominar todas as habilidades de uma disciplina no ano */
export const subjectCompleteXp = (year: SchoolYear) => SKILL_XP_BY_YEAR[year] * 5;

/** Bônus de superação (nota melhor que a anterior), metade do XP da habilidade do ano */
export const personalBestXp = (year: SchoolYear) => Math.max(10, Math.round(SKILL_XP_BY_YEAR[year] / 2));

export const SCHOOL_YEAR_ORDER = YEARS;
