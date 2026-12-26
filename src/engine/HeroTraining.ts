import type { SubjectSkill, TrainingQuestion, TrainingRecord, User } from '../types';
import { parseSchoolYear } from './SkillMasteryEngine';
import { toISODate } from '../lib/dates';

/**
 * Treino do Herói: poucas perguntas por dia, que voltam em intervalos cada vez maiores (revisão espaçada).
 * Errar só traz a pergunta de volta no dia seguinte. Não gera nota nem XP: conta como dia de estudo.
 */
export const TRAINING_SIZE = 5;

/** Dias até a próxima revisão, por número de acertos seguidos (0 = errou) */
const INTERVALS = [1, 3, 7, 14, 30, 60];

const recordId = (studentId: string, questionId: string) => `${studentId}:${questionId}`;

/** Perguntas do ano escolar do aluno */
export function questionsFor(student: User, questions: TrainingQuestion[], skills: SubjectSkill[]): TrainingQuestion[] {
  const year = parseSchoolYear(student.schoolClass);
  const ids = new Set(skills.filter(s => s.schoolYear === year).map(s => s.id));
  return questions.filter(q => ids.has(q.skillId));
}

/** Treino de hoje, até `size` perguntas no dia inteiro: primeiro as revisões vencidas, das mais atrasadas às mais novas; depois perguntas inéditas */
export function buildTraining(student: User, questions: TrainingQuestion[], skills: SubjectSkill[], records: TrainingRecord[], now = new Date(), size = TRAINING_SIZE): TrainingQuestion[] {
  const today = toISODate(now);
  const mine = new Map(records.filter(r => r.studentId === student.id).map(r => [r.questionId, r]));
  const answeredToday = [...mine.values()].filter(r => r.answeredOn === today).length;
  return questionsFor(student, questions, skills)
    .map(question => ({ question, dueOn: mine.get(question.id)?.dueOn ?? '9999' }))
    .filter(({ question, dueOn }) => !mine.has(question.id) || dueOn <= today)
    .sort((a, b) => a.dueOn.localeCompare(b.dueOn))
    .slice(0, Math.max(0, size - answeredToday))
    .map(({ question }) => question);
}

/** Dia da próxima revisão marcada, quando não há nada para hoje */
export function nextTrainingDay(student: User, questions: TrainingQuestion[], skills: SubjectSkill[], records: TrainingRecord[]): string | null {
  const ids = new Set(questionsFor(student, questions, skills).map(q => q.id));
  return records.filter(r => r.studentId === student.id && ids.has(r.questionId)).map(r => r.dueOn).sort()[0] ?? null;
}

export function scheduleReview(studentId: string, questionId: string, previous: TrainingRecord | undefined, correct: boolean, now = new Date()): TrainingRecord {
  const box = correct ? Math.min((previous?.box ?? 0) + 1, INTERVALS.length - 1) : 0;
  const due = new Date(now.getTime() + INTERVALS[box] * 24 * 60 * 60 * 1000);
  return { id: recordId(studentId, questionId), studentId, questionId, box, dueOn: toISODate(due), answeredOn: toISODate(now) };
}

/** Para o professor: quantos já responderam e quantos erraram na última vez. Sem nomes: não é avaliação */
export function questionStats(questionId: string, records: TrainingRecord[]) {
  const answered = records.filter(r => r.questionId === questionId);
  return { answered: answered.length, struggling: answered.filter(r => r.box === 0).length };
}
