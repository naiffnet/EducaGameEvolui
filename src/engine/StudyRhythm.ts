import type { DailyProgress, RpgCharacter } from '../types';
import { startOfWeek, toISODate } from '../lib/dates';

/**
 * Ritmo de estudo: uma meta por semana, em vez de dias seguidos. Descansar não custa nada: a semana nova
 * começa em branco e as semanas já cumpridas ficam. Conta quem aprende (aula, missão, treino, presença),
 * nunca quem só abre o aplicativo, para não premiar tempo de tela (ECA Digital, Lei 15.211/2025).
 */
export const WEEKLY_GOAL_DAYS = 3;

const weekOf = (now: Date) => toISODate(startOfWeek(now));
const RHYTHM_PREFIX = 'rhythm-';

/** Identifica o marco da semana, para ele ser dado uma vez só */
export const rhythmId = (now = new Date()) => `${RHYTHM_PREFIX}${weekOf(now)}`;

/** Dias desta semana em que o aluno estudou */
const daysThisWeek = (daily: DailyProgress | undefined, now: Date) => (daily?.studyDays ?? []).filter(day => day >= weekOf(now));

/** Marca hoje como dia de estudo; dias de outras semanas saem da lista */
export function markStudyDay(daily: DailyProgress, now = new Date()): DailyProgress {
  return { ...daily, studyDays: [...new Set([...daysThisWeek(daily, now), toISODate(now)])] };
}

export function getRhythm(hero: Pick<RpgCharacter, 'dailyProgress' | 'milestones'>, now = new Date()) {
  const days = daysThisWeek(hero.dailyProgress, now).length;
  return {
    days,
    goal: WEEKLY_GOAL_DAYS,
    reached: days >= WEEKLY_GOAL_DAYS,
    /** Semanas em que a meta foi cumprida: só cresce */
    weeks: hero.milestones.filter(m => m.relatedEntityId?.startsWith(RHYTHM_PREFIX)).length,
  };
}
