import type { ClassElection, ElectionBallot, LeaderTerm, User } from '../types';
import { toISODate } from '../lib/dates';
import { studentsOfClass } from './LearningMilestones';

/**
 * Eleição de líder e vice-líder: o mais votado é líder, o segundo é vice. Empate leva a um segundo turno
 * e, se empatar de novo, a sorteio. Candidatura única: a turma vota "sim" ou "não". O voto é secreto, e o
 * sistema mostra só os eleitos, sem o número de votos.
 */
export const PROPOSAL_MAX = 200;
const YES = 'YES', NO = 'NO';
export const BLANK = 'BLANK';

export const LEADER_TERMS: Record<LeaderTerm, string> = { BIMESTER: 'Dois meses', SEMESTER: 'Seis meses', YEAR: 'Até o fim do ano' };
export const DEFAULT_LEADER_TERM: LeaderTerm = 'YEAR';

/** Último dia do mandato. Quem é eleito em novembro ou dezembro fica até o fim do ano seguinte */
export function termEnd(term: LeaderTerm, now: Date): string {
  const [year, month, day] = toISODate(now).split('-').map(Number);
  if (term === 'YEAR') return `${month >= 11 ? year + 1 : year}-12-31`;
  const target = month + (term === 'BIMESTER' ? 2 : 6);
  const lastDay = new Date(Date.UTC(year, target, 0)).getUTCDate();
  return new Date(Date.UTC(year, target - 1, Math.min(day, lastDay))).toISOString().slice(0, 10);
}

/** O que a turma pode escolher nesta votação, sem o voto em branco */
export function electionOptions(e: ClassElection): string[] {
  const ids = e.candidates.map(c => c.id).filter(id => !e.finalists || e.finalists.includes(id));
  return e.candidates.length === 1 ? [YES, NO] : ids;
}

export const optionLabel = (option: string, nameOf: (id: string) => string) =>
  ({ [YES]: 'Sim, aceito esta candidatura', [NO]: 'Não aceito', [BLANK]: 'Voto em branco' })[option] ?? nameOf(option);

export const ballotId = (e: ClassElection, studentId: string) => `${e.id}:${e.round}:${studentId}`;

/** Votos em papel cabem na turma: quem já votou pelo celular não vota de novo */
export const paperFits = (paper: Record<string, number>, digital: number, classSize: number) => {
  const counts = Object.values(paper);
  return counts.every(n => Number.isInteger(n) && n >= 0) && counts.reduce((a, b) => a + b, 0) + digital <= classSize;
};

/** O voto é de um aluno da turma, numa votação aberta e numa opção que existe */
export function canVote(ballot: ElectionBallot, elections: ClassElection[], users: User[]): boolean {
  const e = elections.find(i => i.id === ballot.electionId);
  return e?.status === 'VOTING' && ballot.id === ballotId(e, ballot.studentId) && [...electionOptions(e), BLANK].includes(ballot.choice)
    && studentsOfClass(users, e.schoolClass).some(u => u.id === ballot.studentId);
}

/** Conta os votos. Sem voto nenhum, ou com papel a mais que alunos, a votação continua aberta */
function count(e: ClassElection, ballots: ElectionBallot[], classSize: number, now: Date, random: () => number): ClassElection {
  const { paper = {}, ...rest } = e;
  const open: ClassElection = { ...rest, status: 'VOTING' };
  const cast = ballots.filter(b => b.id === ballotId(e, b.studentId));
  const options = electionOptions(e);
  const votes = new Map(options.map(o => [o, cast.filter(b => b.choice === o).length + (paper[o] ?? 0)]));
  if (!paperFits(paper, cast.length, classSize) || [...votes.values()].every(n => n === 0)) return open;
  const close = (result: NonNullable<ClassElection['result']>): ClassElection => ({ ...rest, status: 'CLOSED', result, closedAt: now.toISOString() });

  if (options.includes(YES)) return close(votes.get(YES)! > votes.get(NO)! ? { leaderId: e.candidates[0].id } : {});

  // A ordem sorteada só decide quando os votos são iguais
  const order = options.map(id => ({ id, votes: votes.get(id)!, draw: random() })).sort((a, b) => b.votes - a.votes || a.draw - b.draw);
  const tiedAt = (i: number) => order.filter(o => o.votes === order[i]?.votes).map(o => o.id);
  const leaderId = e.result?.leaderId;

  if (e.round === 2) {
    if (leaderId) return close({ leaderId, viceId: order[0].id, ...(tiedAt(0).length > 1 && { byDraw: true }) });
    const byDraw = tiedAt(0).length > 1 || tiedAt(1).length > 1;
    return close({ leaderId: order[0].id, viceId: order[1]?.id, ...(byDraw && { byDraw }) });
  }
  if (tiedAt(0).length > 1) return { ...open, round: 2, finalists: tiedAt(0) };
  if (tiedAt(1).length > 1) return { ...open, round: 2, finalists: tiedAt(1), result: { leaderId: order[0].id } };
  return close({ leaderId: order[0].id, viceId: order[1].id });
}

/** Conta as votações encerradas e apaga os votos que já não servem */
export function settleElections(elections: ClassElection[], ballots: ElectionBallot[], users: User[], now: Date, random: () => number = Math.random) {
  const settled = elections.map(e => (e.status === 'COUNTING' ? count(e, ballots, studentsOfClass(users, e.schoolClass).length, now, random) : e));
  const open = new Map(settled.filter(e => e.status === 'VOTING').map(e => [e.id, e]));
  return { elections: settled, ballots: ballots.filter(b => { const e = open.get(b.electionId); return !!e && b.id === ballotId(e, b.studentId); }) };
}

/** Líder e vice em exercício: a última eleição com eleitos cujo mandato não acabou */
export function currentLeaders(elections: ClassElection[], schoolClass: string | undefined, now: Date): ClassElection | undefined {
  return elections
    .filter(e => e.schoolClass === schoolClass && e.status === 'CLOSED' && (e.result?.leaderId || e.result?.viceId) && e.termEndsOn >= toISODate(now))
    .sort((a, b) => (b.closedAt ?? '').localeCompare(a.closedAt ?? ''))[0];
}

/** Conta excluída: sai das candidaturas e dos cargos */
export const withoutCandidates = (elections: ClassElection[], gone: ReadonlySet<string>): ClassElection[] => elections.map(e => ({
  ...e,
  candidates: e.candidates.filter(c => !gone.has(c.id)),
  ...(e.finalists && { finalists: e.finalists.filter(id => !gone.has(id)) }),
  ...(e.result && {
    result: {
      ...(e.result.leaderId && !gone.has(e.result.leaderId) && { leaderId: e.result.leaderId }),
      ...(e.result.viceId && !gone.has(e.result.viceId) && { viceId: e.result.viceId }),
      ...(e.result.byDraw && { byDraw: true }),
    },
  }),
}));
