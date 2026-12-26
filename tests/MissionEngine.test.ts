import { describe, it, expect } from 'vitest';
import {
  getSubmissionForMission,
  canSubmitMission,
  getMissionBoard,
  reviewSubmission,
  getWeeklyCompletionBonus,
} from '../src/engine/MissionEngine';
import { makeCharacter, makeMission, makeStudent, makeSubmission } from './fixtures';

describe('reenvio após recusa', () => {
  const rejected = makeSubmission({ id: 'old', status: 'REJECTED', submittedAt: '2026-01-01T10:00:00.000Z' });
  const resent = makeSubmission({ id: 'new', status: 'PENDING', submittedAt: '2026-01-02T10:00:00.000Z' });

  it('a submissão que vale é a mais recente', () => {
    expect(getSubmissionForMission('mission-1', 'student-1', [rejected, resent])?.id).toBe('new');
    expect(getSubmissionForMission('mission-1', 'student-1', [resent, rejected])?.id).toBe('new');
  });

  it('pode reenviar só quando a última tentativa foi recusada', () => {
    expect(canSubmitMission('mission-1', 'student-1', [])).toBe(true);
    expect(canSubmitMission('mission-1', 'student-1', [rejected])).toBe(true);
    expect(canSubmitMission('mission-1', 'student-1', [rejected, resent])).toBe(false);
  });

  it('a missão some do quadro depois do reenvio', () => {
    const student = makeStudent();
    const mission = makeMission();
    expect(getMissionBoard([mission], [rejected], student)).toHaveLength(1);
    expect(getMissionBoard([mission], [rejected, resent], student)).toHaveLength(0);
  });

  it('mostra primeiro a missão recusada e depois a que vence antes', () => {
    const inDays = (n: number) => new Date(Date.now() + n * 24 * 60 * 60 * 1000).toISOString();
    const missions = [['longe', 9], ['perto', 1], ['refazer', 5]].map(([id, days]) => makeMission({ id: String(id), dueAt: inDays(Number(days)) }));
    const rejected = makeSubmission({ missionId: 'refazer', status: 'REJECTED' });
    expect(getMissionBoard(missions, [rejected], makeStudent()).map(m => m.id)).toEqual(['refazer', 'perto', 'longe']);
  });
});

describe('reviewSubmission', () => {
  it('aprovar concede o XP da missão pelo EvolutionEngine', () => {
    const mission = makeMission({ xpReward: 120 });
    const { submission, xpGrantResult } = reviewSubmission(makeSubmission(), mission, makeCharacter(), 'APPROVED');
    expect(submission.status).toBe('APPROVED');
    expect(xpGrantResult?.xpGained).toBe(120);
  });

  it('aprovar a mesma missão de novo não paga XP outra vez', () => {
    const mission = makeMission({ xpReward: 120 });
    const first = reviewSubmission(makeSubmission(), mission, makeCharacter(), 'APPROVED');
    const second = reviewSubmission(makeSubmission(), mission, first.xpGrantResult!.character, 'APPROVED');
    expect(second.xpGrantResult?.xpGained).toBe(0);
  });

  it('missão com 0 XP não vira 100 XP', () => {
    const { xpGrantResult } = reviewSubmission(makeSubmission(), makeMission({ xpReward: 0 }), makeCharacter(), 'APPROVED');
    expect(xpGrantResult?.xpGained).toBe(0);
  });

  it('recusar não concede XP', () => {
    const { xpGrantResult } = reviewSubmission(makeSubmission(), makeMission(), makeCharacter(), 'REJECTED');
    expect(xpGrantResult).toBeUndefined();
  });
});

describe('bônus semanal (Regra M3)', () => {
  const missions = [makeMission({ id: 'a', xpReward: 100 }), makeMission({ id: 'b', xpReward: 50 })];
  const approved = (missionId: string) => makeSubmission({ missionId, status: 'APPROVED' });

  it('concede a soma do XP quando todas as Comuns foram aprovadas', () => {
    const bonus = getWeeklyCompletionBonus(missions, [approved('a'), approved('b')], 'student-1', makeCharacter());
    expect(bonus?.xpGained).toBe(150);
  });

  it('não concede se alguma Comum não foi aprovada', () => {
    expect(getWeeklyCompletionBonus(missions, [approved('a')], 'student-1', makeCharacter())).toBeNull();
  });

  it('não concede duas vezes para o mesmo conjunto', () => {
    const first = getWeeklyCompletionBonus(missions, [approved('a'), approved('b')], 'student-1', makeCharacter());
    expect(getWeeklyCompletionBonus(missions, [approved('a'), approved('b')], 'student-1', first!.character)).toBeNull();
  });
});
