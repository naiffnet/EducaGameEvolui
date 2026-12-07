import type { ClassSchedule, ClassShift, FamilySurvey, FamilySurveyResponse } from '../types';

/**
 * Jornada das turmas e escuta das famílias (Resolução CNE/CEB nº 7/2025; guia sintético do MEC,
 * 2026, p. 9 e 50). Funções puras, sem banco.
 */

/** Tempo integral: no mínimo 7 horas diárias ou 35 horas semanais */
export const FULL_TIME_MIN_DAILY_HOURS = 7;
export const FULL_TIME_MIN_WEEKLY_HOURS = 35;

export const SHIFT_LABELS: Record<ClassShift, string> = {
  MANHA: 'Manhã',
  TARDE: 'Tarde',
  NOITE: 'Noite',
  INTEGRAL: 'Tempo integral',
};

export function weeklyHours(s: Pick<ClassSchedule, 'dailyHours' | 'daysPerWeek'>): number {
  return Math.round(s.dailyHours * s.daysPerWeek * 10) / 10;
}

/** Problemas da jornada de uma turma. Lista vazia = jornada de acordo. */
export function checkSchedule(s: ClassSchedule): string[] {
  const problems: string[] = [];
  if (s.dailyHours <= 0 || s.daysPerWeek <= 0) problems.push('Informe as horas por dia e os dias por semana.');
  if (s.shift === 'INTEGRAL') {
    const week = weeklyHours(s);
    if (s.dailyHours < FULL_TIME_MIN_DAILY_HOURS && week < FULL_TIME_MIN_WEEKLY_HOURS) {
      problems.push(`Tempo integral exige pelo menos ${FULL_TIME_MIN_DAILY_HOURS}h por dia ou ${FULL_TIME_MIN_WEEKLY_HOURS}h por semana (hoje: ${s.dailyHours}h por dia, ${week}h por semana).`);
    }
    if (!s.activities.length) problems.push('Cadastre as atividades da jornada ampliada (oficinas, projetos), integradas ao currículo.');
    const activityHours = s.activities.reduce((n, a) => n + a.weeklyHours, 0);
    if (activityHours > week) problems.push(`As atividades somam ${activityHours}h, mais que a jornada de ${week}h por semana.`);
  }
  return problems;
}

/** Turmas em tempo integral: as que têm jornada de pelo menos 7h/dia ou 35h/semana */
export function isFullTime(s: ClassSchedule): boolean {
  return s.dailyHours >= FULL_TIME_MIN_DAILY_HOURS || weeklyHours(s) >= FULL_TIME_MIN_WEEKLY_HOURS;
}

/** Perguntas iniciais da escuta, com base nos temas do guia de autoavaliação participativa do MEC */
export function defaultFamilySurvey(createdByName: string, now = new Date()): FamilySurvey {
  return {
    id: `survey-${now.getTime()}`,
    title: 'Escuta das famílias',
    description: 'Sua opinião ajuda a escola a planejar o próximo período. Leva 2 minutos.',
    createdAt: now.toISOString(),
    createdByName,
    open: true,
    questions: [
      { id: 'q1', type: 'SCALE', text: 'Seu filho ou sua filha gosta de vir à escola?' },
      { id: 'q2', type: 'SCALE', text: 'A escola informa bem sobre a aprendizagem e a frequência?' },
      { id: 'q3', type: 'SCALE', text: 'As atividades e missões fazem sentido para a vida do estudante?' },
      { id: 'q4', type: 'SCALE', text: 'Você se sente ouvido(a) pela escola?' },
      { id: 'q5', type: 'TEXT', text: 'O que a escola poderia melhorar?' },
    ],
  };
}

export interface SurveyResultQuestion {
  questionId: string;
  text: string;
  type: 'SCALE' | 'TEXT';
  responses: number;
  /** Média de 1 a 5 (perguntas de escala) */
  average: number | null;
  /** Quantas respostas em cada nota, de 1 a 5 */
  distribution: number[];
  texts: string[];
}

export function summarizeSurvey(survey: FamilySurvey, responses: FamilySurveyResponse[]): { total: number; questions: SurveyResultQuestion[] } {
  const mine = responses.filter(r => r.surveyId === survey.id);
  return {
    total: mine.length,
    questions: survey.questions.map(q => {
      const answers = mine.map(r => r.answers[q.id]).filter(a => a !== undefined && a !== '');
      const numbers = answers.filter((a): a is number => typeof a === 'number' && a >= 1 && a <= 5);
      const distribution = [1, 2, 3, 4, 5].map(n => numbers.filter(a => a === n).length);
      return {
        questionId: q.id,
        text: q.text,
        type: q.type,
        responses: answers.length,
        average: numbers.length ? Math.round((numbers.reduce((a, b) => a + b, 0) / numbers.length) * 10) / 10 : null,
        distribution,
        texts: answers.filter((a): a is string => typeof a === 'string' && a.trim() !== ''),
      };
    }),
  };
}
