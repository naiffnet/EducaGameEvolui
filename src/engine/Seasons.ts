import type { MissionSubmission, Season, SeasonChapter } from '../types';
import { getSubmissionForMission } from './MissionEngine';
import { toISODate } from '../lib/dates';

/**
 * Mapa e temporadas. Os capítulos abrem pelo calendário, para a turma toda ao mesmo tempo: quem se
 * atrasou lê a história junto com os colegas. Depois do fim, o mapa continua aberto e nada se perde.
 */
export const SEASON_WEEKS = [6, 7, 8];
export const MIN_CHAPTERS = 3;
export const MAX_CHAPTERS = 8;

const plusDays = (day: string, days: number) => {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

/** Último dia da temporada */
export const seasonEnd = (season: Season) => plusDays(season.startsOn, season.weeks * 7 - 1);

/** Dia em que o capítulo abre: eles se espalham por igual pelas semanas */
export const chapterOpensOn = (season: Season, index: number) =>
  plusDays(season.startsOn, Math.floor((index * season.weeks) / season.chapters.length) * 7);

/** done = missão aprovada, ou capítulo de leitura já aberto */
export type ChapterStatus = 'done' | 'open' | 'coming';
export interface MapStop { chapter: SeasonChapter; status: ChapterStatus; opensOn: string }

export function buildSeasonMap(season: Season, studentId: string, submissions: MissionSubmission[], now = new Date()) {
  const today = toISODate(now);
  const stops: MapStop[] = season.chapters.map((chapter, i) => {
    const opensOn = chapterOpensOn(season, i);
    const done = !chapter.missionId || getSubmissionForMission(chapter.missionId, studentId, submissions)?.status === 'APPROVED';
    return { chapter, opensOn, status: opensOn > today ? 'coming' : done ? 'done' : 'open' };
  });
  /** Capítulo em que a turma está */
  const current = stops.filter(s => s.status !== 'coming').length - 1;
  return { stops, current, finished: today > seasonEnd(season) };
}

/** Temporada da turma: a que começou por último */
export function seasonOf(schoolClass: string | undefined, seasons: Season[], now = new Date()): Season | undefined {
  const today = toISODate(now);
  return seasons
    .filter(s => s.schoolClass === schoolClass && s.startsOn <= today && s.chapters.length > 0)
    .sort((a, b) => b.startsOn.localeCompare(a.startsOn))[0];
}

/** Rascunho com começo, meio e fim, para o professor adaptar ao tema da matéria */
export function draftChapters(theme: string): Omit<SeasonChapter, 'id'>[] {
  const t = theme.trim() || 'o tema da temporada';
  return [
    { title: 'O chamado', story: `Uma carta antiga chega à escola. Ela guarda segredos sobre ${t} e termina com uma pergunta que ninguém soube responder. O que vocês já sabem sobre isso?` },
    { title: 'A trilha', story: `O grupo parte em busca de pistas. Cada descoberta sobre ${t} acende uma parte do mapa.` },
    { title: 'O enigma', story: `No meio do caminho há uma porta fechada. Só passa quem consegue explicar ${t} com as próprias palavras.` },
    { title: 'A ponte', story: `Falta ligar o que foi aprendido com a vida real. Onde ${t} aparece no bairro, em casa ou na cidade?` },
    { title: 'O retorno', story: `O grupo volta com a resposta da carta. É hora de mostrar a todos o que descobriu sobre ${t}.` },
  ];
}
