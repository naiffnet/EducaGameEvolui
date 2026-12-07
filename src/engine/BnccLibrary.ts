import type { SchoolYear, Subject, SubjectSkill } from '../types';
import { parseBnccCode } from './Bncc';
import { skillXpForYear } from './HeroJourney';

/**
 * Biblioteca completa da BNCC (1.487 habilidades) para o catálogo da escola.
 * O texto fica em `data/bnccHabilidades.ts` e só é baixado quando a coordenação abre o catálogo.
 * A escola escolhe quais habilidades entram no catálogo: a BNCC não impõe ordem (p. 31),
 * e cada rede monta o próprio currículo a partir dela.
 */

export type BnccLibrary = Record<string, string>;

export interface BnccEntry {
  code: string;
  text: string;
}

let cache: Promise<BnccLibrary> | null = null;

/** Carrega a biblioteca uma vez por sessão (arquivo separado do pacote principal) */
export function loadBnccLibrary(): Promise<BnccLibrary> {
  cache ??= import('../data/bnccHabilidades').then(m => m.BNCC_HABILIDADES);
  return cache;
}

const yearNumber = (y: SchoolYear) => Number(y.slice(2));

/**
 * Habilidades da BNCC que valem para a disciplina no ano escolar. Códigos de bloco
 * (EF15LP, EF69AR…) entram em todos os anos do bloco; no Ensino Médio, os códigos EM13
 * valem para as três séries e entram nas disciplinas da área (ex.: CNT em Física, Química e Biologia).
 */
export function bnccFor(lib: BnccLibrary, subject: Subject, schoolYear: SchoolYear): BnccEntry[] {
  const stage = schoolYear.startsWith('EF') ? 'EF' : 'EM';
  const year = yearNumber(schoolYear);
  const out: BnccEntry[] = [];
  for (const [code, text] of Object.entries(lib)) {
    const parsed = parseBnccCode(code);
    if (!parsed || parsed.stage !== stage || !parsed.subjects.includes(subject)) continue;
    if (stage === 'EF' && !parsed.years.includes(year)) continue;
    out.push({ code, text });
  }
  // Primeiro as do próprio ano, depois as de bloco; dentro de cada grupo, pela numeração
  const single = (c: string) => (c.startsWith('EF0') ? 0 : 1);
  return out.sort((a, b) => single(a.code) - single(b.code) || a.code.localeCompare(b.code));
}

/** Título curto a partir do texto oficial: a primeira oração, ou o começo do texto */
export function titleFromBncc(text: string, max = 70): string {
  const first = text.split(/[,;:]|\s[–-]\s/)[0].trim().replace(/\.$/, '');
  if (first.length >= 30 && first.length <= max) return first;
  const whole = text.trim().replace(/\.$/, '');
  if (whole.length <= max) return whole;
  const words = whole.split(/\s+/);
  let title = '';
  for (const w of words) {
    if ((title + ' ' + w).trim().length > max - 1) break;
    title = (title + ' ' + w).trim();
  }
  return `${title.replace(/[,;:]$/, '')}…`;
}

/** Id estável de uma habilidade importada: o mesmo código pode entrar em vários anos e disciplinas */
export const bnccSkillId = (code: string, subject: Subject, schoolYear: SchoolYear) =>
  `sk-${schoolYear.toLowerCase()}-${subject.toLowerCase()}-${code.toLowerCase()}`;

/**
 * Competência geral de partida por componente (o que a área mais mobiliza, segundo as
 * competências específicas de cada componente na BNCC). Chave: sigla do código.
 */
const COMPONENT_COMPETENCY: Record<string, number> = {
  LP: 4, LI: 4, LGG: 4, AR: 3, EF: 8, MA: 2, MAT: 2, CI: 2, CNT: 2, HI: 1, GE: 1, CHS: 1, ER: 9,
};

/** Palavras do texto da habilidade que indicam outra competência geral */
const COMPETENCY_HINTS: { id: number; re: RegExp }[] = [
  { id: 7, re: /argument|posicion|debat|ponto[s]? de vista|defend|refuta/i },
  { id: 5, re: /digita|tecnolog|software|aplicativ|internet|mídia|redes sociais|multimodal/i },
  { id: 8, re: /saúde|corpo|corporal|aliment|bem-estar|emoç|autocuidado|higiene/i },
  { id: 9, re: /respeit|diversidade|coopera|colabora|preconceito|empatia|convívio|diálogo|alteridade/i },
  { id: 6, re: /projeto[s]? de vida|mundo do trabalho|profiss|empreend|trabalho/i },
  { id: 10, re: /cidadania|direitos|ética|ético|democr|sustentáve|responsab|ambient|consumo consciente/i },
  { id: 3, re: /artístic|cultura|cultural|literári|música|teatro|dança|patrimônio/i },
  { id: 2, re: /investig|hipótes|experiment|resolver e elaborar problemas|modelo|dados|estatístic|previs/i },
  { id: 4, re: /\bler\b|leitura|texto|escrit|oral|comunica|produzir/i },
  { id: 1, re: /histórico|compreender|conhecimento/i },
];

/**
 * Sugere até 3 competências gerais para uma habilidade: a do componente e as que o texto indica.
 * A BNCC não liga cada habilidade a competências gerais; a sugestão é um ponto de partida que a
 * coordenação confere no catálogo.
 */
export function suggestCompetencies(code: string, text: string): number[] {
  const comp = code.match(/^EF\d{2}([A-Z]{2})|^EM13([A-Z]{2,3})/);
  const key = comp?.[1] ?? comp?.[2] ?? '';
  const out: number[] = [];
  const base = COMPONENT_COMPETENCY[key];
  if (base) out.push(base);
  for (const h of COMPETENCY_HINTS) {
    if (out.length >= 3) break;
    if (!out.includes(h.id) && h.re.test(text)) out.push(h.id);
  }
  return out.sort((a, b) => a - b);
}

/** Habilidade do catálogo criada a partir do texto oficial, sem pré-requisitos, com o XP do ano */
export function skillFromBncc(entry: BnccEntry, subject: Subject, schoolYear: SchoolYear, xpReward = skillXpForYear(schoolYear)): SubjectSkill {
  const competencies = suggestCompetencies(entry.code, entry.text);
  return {
    id: bnccSkillId(entry.code, subject, schoolYear),
    subject,
    schoolYear,
    title: titleFromBncc(entry.text),
    description: entry.text,
    prerequisiteIds: [],
    masteryThreshold: 7,
    xpReward,
    bnccCode: entry.code,
    ...(competencies.length ? { competencies, competenciesSuggested: true } : {}),
  };
}

/**
 * Acrescenta ao catálogo as habilidades da BNCC escolhidas que ainda não estão nele
 * (mesmo código, disciplina e ano). Devolve o catálogo novo e quantas entraram.
 */
export function addBnccSkills(
  catalog: SubjectSkill[],
  entries: BnccEntry[],
  subject: Subject,
  schoolYear: SchoolYear,
): { skills: SubjectSkill[]; added: number } {
  const present = new Set(catalog.filter(s => s.subject === subject && s.schoolYear === schoolYear).map(s => s.bnccCode));
  const ids = new Set(catalog.map(s => s.id));
  const fresh = entries.filter(e => !present.has(e.code)).map(e => skillFromBncc(e, subject, schoolYear)).filter(s => !ids.has(s.id));
  return { skills: [...catalog, ...fresh], added: fresh.length };
}
