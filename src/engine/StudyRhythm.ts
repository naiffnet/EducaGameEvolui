import type { DailyProgress, RpgCharacter, StudyGoal, StudyGoalMode } from '../types';
import { startOfWeek, toISODate } from '../lib/dates';

/**
 * Meta de estudo, escolhida pela gestão da escola: diária, semanal ou as duas. Não há sequência de dias:
 * o dia ou a semana seguinte começa em branco e nada do que foi feito se perde. Conta quem aprende (aula,
 * missão, treino, presença), nunca quem só abre o aplicativo, para não premiar tempo de tela (ECA Digital,
 * Lei 15.211/2025).
 */
export const DEFAULT_STUDY_GOAL: StudyGoal = { mode: 'WEEKLY', weeklyDays: 3 };
export const WEEKLY_DAYS_OPTIONS = [2, 3, 4, 5];

export const STUDY_GOAL_MODES: Record<StudyGoalMode, { label: string; hint: string }> = {
  DAILY: { label: 'Diária', hint: 'Uma atividade de estudo por dia, de segunda a sexta. Ajuda a criar rotina.' },
  WEEKLY: { label: 'Semanal', hint: 'Alguns dias de estudo na semana, à escolha do aluno. Dá mais flexibilidade.' },
  BOTH: { label: 'Diária e semanal', hint: 'As duas metas juntas. O aluno vê o dia de hoje e o andamento da semana.' },
};

const hasDaily = (goal: StudyGoal) => goal.mode !== 'WEEKLY';
const hasWeekly = (goal: StudyGoal) => goal.mode !== 'DAILY';

const weekOf = (now: Date) => toISODate(startOfWeek(now));
const RHYTHM_PREFIX = 'rhythm-';

/** Identifica o marco da semana, para ele ser dado uma vez só */
export const rhythmId = (now = new Date()) => `${RHYTHM_PREFIX}${weekOf(now)}`;

/** Segunda a sexta. No fim de semana não há meta diária, mas estudar conta na semanal */
export function isSchoolDay(now = new Date()): boolean {
  const weekday = new Date(`${toISODate(now)}T12:00:00Z`).getUTCDay();
  return weekday >= 1 && weekday <= 5;
}

/** Dias desta semana em que o aluno estudou */
const daysThisWeek = (daily: DailyProgress | undefined, now: Date) => (daily?.studyDays ?? []).filter(day => day >= weekOf(now));

/** Marca hoje como dia de estudo; dias de outras semanas saem da lista */
export function markStudyDay(daily: DailyProgress, now = new Date()): DailyProgress {
  return { ...daily, studyDays: [...new Set([...daysThisWeek(daily, now), toISODate(now)])] };
}

export function getRhythm(hero: Pick<RpgCharacter, 'dailyProgress' | 'milestones'>, goal: StudyGoal = DEFAULT_STUDY_GOAL, now = new Date()) {
  const studied = daysThisWeek(hero.dailyProgress, now);
  return {
    /** null = a escola não usa a meta diária */
    today: hasDaily(goal) ? (studied.includes(toISODate(now)) ? 'done' as const : isSchoolDay(now) ? 'pending' as const : 'free' as const) : null,
    weekly: hasWeekly(goal),
    days: studied.length,
    goal: goal.weeklyDays,
    reached: hasWeekly(goal) && studied.length >= goal.weeklyDays,
    /** Semanas em que a meta foi cumprida: só cresce */
    weeks: hero.milestones.filter(m => m.relatedEntityId?.startsWith(RHYTHM_PREFIX)).length,
  };
}

/** A meta da escola em uma frase, para o aluno */
export function describeStudyGoal(goal: StudyGoal = DEFAULT_STUDY_GOAL): string {
  const daily = 'fazer uma atividade de estudo por dia, de segunda a sexta';
  const weekly = `estudar em ${goal.weeklyDays} dias da semana, os que você escolher`;
  return goal.mode === 'DAILY' ? daily : goal.mode === 'WEEKLY' ? weekly : `${daily}, e ${weekly}`;
}
