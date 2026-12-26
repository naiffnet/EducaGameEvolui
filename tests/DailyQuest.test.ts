import { describe, expect, it } from 'vitest';
import { getQuests } from '../src/engine/DailyQuest';
import { buildSubjectProgress } from '../src/engine/SkillMasteryEngine';
import type { Course, SubjectSkill } from '../src/types';
import { makeCharacter, makeMission, makeStudent, makeSubmission } from './fixtures';

const DAY = 24 * 60 * 60 * 1000;
const inDays = (n: number) => new Date(Date.now() + n * DAY).toISOString();
const course = (id: string, ...lessons: string[]) => ({
  id, title: `Curso ${id}`, modules: [{ id: 'mod', title: '', lessons: lessons.map(l => ({ id: l, title: `Aula ${l}` })) }],
}) as unknown as Course;
const skill = (id: string, prerequisiteIds: string[] = []) =>
  ({ id, title: id, subject: 'ARTE', schoolYear: 'EF7', masteryThreshold: 7, xpReward: 60, prerequisiteIds }) as unknown as SubjectSkill;

const student = makeStudent({ completedLessons: ['l1'] });
const empty = { student, missions: [], submissions: [], courses: [], progress: [], journal: [] };

describe('Quest do dia', () => {
  it('sem nada pendente, não inventa tarefa', () => {
    expect(getQuests(empty)).toEqual([]);
  });

  it('a missão que vence antes vem primeiro, e os outros caminhos são de tipos diferentes', () => {
    const quests = getQuests({
      ...empty,
      missions: [makeMission({ id: 'depois', dueAt: inDays(5) }), makeMission({ id: 'antes', dueAt: inDays(1) })],
      courses: [course('course-1', 'l1', 'l2'), course('outro', 'x')],
      progress: buildSubjectProgress([skill('s1'), skill('s2', ['s1'])], [], student.id, 'EF7'),
    });
    expect(quests.map(q => [q.kind, q.refId])).toEqual([['mission', 'antes'], ['lesson', 'course-1'], ['skill', 's1']]);
    expect(quests[1].title).toBe('Aula l2');
  });

  it('missão recusada volta como primeira quest, com o comentário do professor', () => {
    const [first] = getQuests({
      ...empty,
      missions: [makeMission({ id: 'nova', dueAt: inDays(1) }), makeMission({ id: 'refazer', dueAt: inDays(5) })],
      submissions: [makeSubmission({ missionId: 'refazer', status: 'REJECTED', reviewNote: 'Falta o exemplo' })],
    });
    expect(first).toMatchObject({ kind: 'retry', refId: 'refazer', detail: 'Seu professor comentou: Falta o exemplo' });
  });

  it('missão já entregue sai da lista e curso concluído também', () => {
    expect(getQuests({
      ...empty,
      missions: [makeMission({ id: 'm' })], submissions: [makeSubmission({ missionId: 'm' })],
      courses: [course('course-1', 'l1')],
    })).toEqual([]);
  });

  it('conquista sem página no diário vira convite para refletir', () => {
    const hero = makeCharacter({ milestones: [{ id: 'x', type: 'HERO', title: 'Feira', description: '', source: 'mission_completed', achievedAt: inDays(-1), relatedEntityId: 'm1' }] });
    expect(getQuests({ ...empty, student: makeStudent({ rpgCharacter: hero }) })).toMatchObject([{ kind: 'journal', refId: 'm1' }]);
  });
});
