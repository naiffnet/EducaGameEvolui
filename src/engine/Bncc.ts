import type { SchoolYear, Subject } from '../types';

/**
 * Referências da BNCC (versão final, MEC, 2018) usadas pelo catálogo de habilidades.
 *
 * Código do Ensino Fundamental (BNCC, p. 30): EF + ano ou bloco de anos + componente + número.
 * Ex: EF04MA10 = 10ª habilidade de Matemática do 4º ano; EF67EF01 = 1ª de Educação Física do 6º–7º.
 * A numeração "não representa uma ordem ou hierarquia esperada das aprendizagens" (p. 31): a
 * ordem das trilhas (pré-requisitos) é escolha do currículo da escola.
 */

/** As 10 competências gerais da Educação Básica (BNCC, p. 9–10), com o nome curto usado pelo MEC */
export const BNCC_GENERAL_COMPETENCIES: { id: number; name: string; summary: string }[] = [
  { id: 1, name: 'Conhecimento', summary: 'Usar os conhecimentos construídos para entender a realidade e continuar aprendendo.' },
  { id: 2, name: 'Pensamento científico, crítico e criativo', summary: 'Investigar, testar hipóteses e criar soluções.' },
  { id: 3, name: 'Repertório cultural', summary: 'Valorizar e fruir manifestações artísticas e culturais.' },
  { id: 4, name: 'Comunicação', summary: 'Usar diferentes linguagens para se expressar e se entender com os outros.' },
  { id: 5, name: 'Cultura digital', summary: 'Usar tecnologias digitais de forma crítica, ética e criativa.' },
  { id: 6, name: 'Trabalho e projeto de vida', summary: 'Entender o mundo do trabalho e fazer escolhas para o próprio projeto de vida.' },
  { id: 7, name: 'Argumentação', summary: 'Argumentar com base em fatos e dados confiáveis, com ética.' },
  { id: 8, name: 'Autoconhecimento e autocuidado', summary: 'Conhecer-se e cuidar da saúde física e emocional.' },
  { id: 9, name: 'Empatia e cooperação', summary: 'Dialogar, cooperar e respeitar a diversidade.' },
  { id: 10, name: 'Responsabilidade e cidadania', summary: 'Agir com autonomia, responsabilidade e princípios éticos.' },
];

/** Componentes curriculares do Ensino Fundamental na BNCC (p. 30) */
export const BNCC_EF_COMPONENTS: Record<string, Subject> = {
  AR: 'ARTE',
  CI: 'CIENCIAS',
  EF: 'EDUCACAO_FISICA',
  ER: 'ENSINO_RELIGIOSO',
  GE: 'GEOGRAFIA',
  HI: 'HISTORIA',
  LI: 'INGLES',
  LP: 'PORTUGUES',
  MA: 'MATEMATICA',
};

/** Áreas do Ensino Médio nos códigos EM13 (ex: EM13MAT101) */
const BNCC_EM_AREAS: Record<string, Subject[]> = {
  LGG: ['PORTUGUES', 'ARTE', 'EDUCACAO_FISICA', 'INGLES'],
  LP: ['PORTUGUES'],
  MAT: ['MATEMATICA'],
  CNT: ['FISICA', 'QUIMICA', 'BIOLOGIA'],
  CHS: ['HISTORIA', 'GEOGRAFIA', 'FILOSOFIA', 'SOCIOLOGIA'],
};

/** Blocos de anos usados nos códigos (Língua Portuguesa, Arte, Educação Física) */
const YEAR_BLOCKS: Record<string, number[]> = {
  '12': [1, 2], '15': [1, 2, 3, 4, 5], '35': [3, 4, 5], '67': [6, 7], '69': [6, 7, 8, 9], '89': [8, 9],
};

export interface ParsedBnccCode {
  stage: 'EF' | 'EM';
  /** Anos do Ensino Fundamental cobertos (1–9) ou séries do Ensino Médio (1–3) */
  years: number[];
  subjects: Subject[];
  number: number;
}

export function parseBnccCode(raw: string): ParsedBnccCode | null {
  const code = raw.trim().toUpperCase();
  const ef = code.match(/^EF(\d{2})(AR|CI|EF|ER|GE|HI|LI|LP|MA)(\d{2})$/);
  if (ef) {
    const [, y, comp, n] = ef;
    const single = Number(y);
    const years = YEAR_BLOCKS[y] ?? (y[0] === '0' && single >= 1 && single <= 9 ? [single] : null);
    if (!years) return null;
    return { stage: 'EF', years, subjects: [BNCC_EF_COMPONENTS[comp]], number: Number(n) };
  }
  const em = code.match(/^EM13(LGG|LP|MAT|CNT|CHS)(\d{2,3})$/);
  if (em) return { stage: 'EM', years: [1, 2, 3], subjects: BNCC_EM_AREAS[em[1]], number: Number(em[2]) };
  return null;
}

const yearNumber = (y: SchoolYear) => Number(y.slice(2));

/**
 * Confere se o código combina com a disciplina e o ano da habilidade.
 * Devolve null se estiver certo, ou a mensagem do problema.
 */
export function validateBnccCode(code: string, subject: Subject, schoolYear: SchoolYear): string | null {
  if (!code.trim()) return null;
  const parsed = parseBnccCode(code);
  if (!parsed) return 'Formato inválido. Use, por exemplo, EF04MA10 (Fundamental) ou EM13MAT101 (Médio).';
  const stage = schoolYear.startsWith('EF') ? 'EF' : 'EM';
  if (parsed.stage !== stage) return `O código é do ${parsed.stage === 'EF' ? 'Ensino Fundamental' : 'Ensino Médio'}, mas a habilidade é do ${stage === 'EF' ? 'Ensino Fundamental' : 'Ensino Médio'}.`;
  if (!parsed.subjects.includes(subject)) return 'O componente do código não corresponde à disciplina da habilidade.';
  if (stage === 'EF' && !parsed.years.includes(yearNumber(schoolYear))) {
    return `O código é do ${parsed.years.length > 1 ? `bloco do ${parsed.years[0]}º ao ${parsed.years[parsed.years.length - 1]}º ano` : `${parsed.years[0]}º ano`}, não do ${yearNumber(schoolYear)}º ano.`;
  }
  return null;
}

/** Ensino Religioso é de matrícula facultativa (Constituição, art. 210, §1º) */
export const OPTIONAL_SUBJECTS: Subject[] = ['ENSINO_RELIGIOSO'];
