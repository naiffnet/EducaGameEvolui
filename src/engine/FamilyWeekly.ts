import type { AttendanceRecord, MasterObservation, MissionSubmission } from '../types';
import { OBSERVATION_ASPECTS } from './MasterObservations';
import { latestSubmissions } from './FamilyInsights';
import { parseDate, startOfWeek } from '../lib/dates';

/**
 * Recado da semana para a família: frequência, entregas e conquistas em frases curtas (LDB, art. 12, VII).
 * De sexta a domingo fala da semana em curso; nos outros dias, da semana que terminou.
 */
const WEEK = 7 * 24 * 60 * 60 * 1000;
const FRIDAY = 4 * 24 * 60 * 60 * 1000;

interface WeeklySources {
  firstName: string;
  /** Só o que a escola contratou; ausente = não aparece no recado */
  attendance?: AttendanceRecord[];
  submissions?: MissionSubmission[];
  mastered?: { title: string; date: string }[];
  observations: MasterObservation[];
}

export interface WeeklyNote {
  from: Date;
  /** Último dia da semana (domingo) */
  to: Date;
  lines: { icon: string; text: string }[];
  /** Assunto para puxar conversa em casa */
  talk: string;
}

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function buildWeeklyNote({ firstName, attendance, submissions, mastered, observations }: WeeklySources, now = new Date()): WeeklyNote {
  const thisWeek = startOfWeek(now);
  const from = now.getTime() - thisWeek.getTime() >= FRIDAY ? thisWeek : new Date(thisWeek.getTime() - WEEK);
  const end = from.getTime() + WEEK;
  const inWeek = (iso?: string) => {
    const t = iso ? parseDate(iso).getTime() : NaN;
    return t >= from.getTime() && t < end;
  };
  const lines: WeeklyNote['lines'] = [];

  const days = attendance?.filter(a => inWeek(a.date)) ?? [];
  if (days.length) lines.push({ icon: '📅', text: `${firstName} esteve na escola em ${days.filter(a => a.present).length} de ${count(days.length, 'dia', 'dias')} de chamada.` });

  const sent = latestSubmissions(submissions ?? []).filter(s => inWeek(s.submittedAt));
  if (sent.length) {
    const approved = sent.filter(s => s.status === 'APPROVED').length;
    const redo = sent.filter(s => s.status === 'REJECTED').length;
    lines.push({ icon: '⚔️', text: `Entregou ${count(sent.length, 'missão', 'missões')}${approved ? `; ${count(approved, 'já foi aprovada', 'já foram aprovadas')}` : ''}${redo ? `; ${count(redo, 'precisa ser refeita', 'precisam ser refeitas')}` : ''}.` });
  }

  const learned = mastered?.filter(m => inWeek(m.date)) ?? [];
  if (learned.length) lines.push({ icon: '📘', text: `Dominou: ${learned.map(m => m.title).join(', ')}.` });

  const seen = observations.filter(o => inWeek(o.createdAt));
  for (const o of seen.slice(0, 2)) lines.push({ icon: OBSERVATION_ASPECTS[o.aspect].emoji, text: `${o.authorName} viu: ${o.seen}` });

  const next = seen.find(o => o.nextStep)?.nextStep;
  const talk = learned.length ? `Peça para ${firstName} explicar com as próprias palavras: ${learned[0].title}.`
    : next ? `Um próximo passo para apoiar em casa: ${next}`
      : sent.length ? `Pergunte o que ${firstName} fez na missão "${sent[0].missionTitle ?? 'desta semana'}".`
        : `Pergunte a ${firstName} qual foi a parte mais interessante da semana na escola.`;
  return { from, to: new Date(end - 1000), lines, talk };
}

/** O recado em texto simples, para copiar ou ler em voz alta */
export const weeklyNoteText = (firstName: string, { lines, talk }: WeeklyNote) =>
  [`Recado da semana de ${firstName}`, ...(lines.length ? lines.map(l => l.text) : ['Nenhum registro novo nesta semana.']), `Para conversar em casa: ${talk}`].join('\n');
