import { describe, expect, it } from 'vitest';
import { buildTraining, nextTrainingDay, questionStats, scheduleReview } from '../src/engine/HeroTraining';
import { mergeWrite, ruleFor } from '../src/engine/AccessRules';
import { INITIAL_TRAINING_QUESTIONS } from '../src/db/seedData';
import { INITIAL_SUBJECT_SKILLS } from '../src/db/subjectSkillsSeed';
import { makeStudent } from './fixtures';

const student = makeStudent({ schoolClass: '9º Ano A' });
const NOW = new Date('2026-08-10T15:00:00-03:00');
const after = (days: number) => new Date(NOW.getTime() + days * 24 * 60 * 60 * 1000);
const all = INITIAL_TRAINING_QUESTIONS;
const train = (records: ReturnType<typeof scheduleReview>[], now = NOW, who = student) => buildTraining(who, all, INITIAL_SUBJECT_SKILLS, records, now).map(q => q.id);

describe('Treino do Herói', () => {
  it('traz até 5 perguntas, só do ano escolar do aluno', () => {
    expect(train([])).toHaveLength(5);
    expect(train([], NOW, makeStudent({ schoolClass: '6º Ano B' }))).toEqual([]);
    expect(all.every(q => INITIAL_SUBJECT_SKILLS.some(s => s.id === q.skillId) && q.options[q.answer])).toBe(true);
  });

  it('acertos seguidos afastam a revisão; o erro traz a pergunta de volta amanhã', () => {
    const first = scheduleReview(student.id, 'q', undefined, true, NOW);
    expect(first).toMatchObject({ box: 1, dueOn: '2026-08-13' });
    const second = scheduleReview(student.id, 'q', first, true, NOW);
    expect(second).toMatchObject({ box: 2, dueOn: '2026-08-17' });
    expect(scheduleReview(student.id, 'q', second, false, NOW)).toMatchObject({ box: 0, dueOn: '2026-08-11' });
  });

  it('terminou as 5 do dia: as outras só vêm amanhã', () => {
    const records = train([]).map(id => scheduleReview(student.id, id, undefined, true, NOW));
    expect(train(records)).toEqual([]);
    expect(train(records, after(1))).toEqual([all[5].id]);
    expect(train(records.slice(0, 2))).toHaveLength(3);
  });

  it('revisões vencidas vêm antes das inéditas, e o que está em dia não aparece', () => {
    const records = all.map(q => scheduleReview(student.id, q.id, undefined, true, NOW));
    expect(train(records)).toEqual([]);
    expect(nextTrainingDay(student, all, INITIAL_SUBJECT_SKILLS, records)).toBe('2026-08-13');
    const missed = scheduleReview(student.id, all[5].id, undefined, false, NOW);
    expect(train([missed], after(1))[0]).toBe(all[5].id);
    expect(questionStats(all[5].id, [missed])).toEqual({ answered: 1, struggling: 1 });
  });

  it('só o próprio aluno registra respostas, e só o autor muda a pergunta', () => {
    const ctx = { linkedStudentIds: new Set<string>() };
    const viewer = (id: string, role: 'STUDENT' | 'INSTRUCTOR') => ({ id, role, isMaster: false });
    const record = scheduleReview('a', 'q', undefined, true, NOW);
    expect(mergeWrite(ruleFor('lms_training_records')!, [], [record], viewer('b', 'STUDENT'), ctx).denied).toHaveLength(1);
    expect(mergeWrite(ruleFor('lms_training_records')!, [], [record], viewer('a', 'STUDENT'), ctx).denied).toEqual([]);
    const edited = { ...all[0], prompt: 'Outra' };
    expect(mergeWrite(ruleFor('lms_training_questions')!, [all[0]], [edited], viewer('user-instructor', 'INSTRUCTOR'), ctx).denied).toEqual([]);
    expect(mergeWrite(ruleFor('lms_training_questions')!, [all[0]], [edited], viewer('outro', 'INSTRUCTOR'), ctx).denied).toHaveLength(1);
  });
});
