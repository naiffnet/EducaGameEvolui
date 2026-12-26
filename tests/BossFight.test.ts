import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.hoisted(() => {
  const data = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => { data.set(k, String(v)); },
    removeItem: (k: string) => { data.delete(k); },
    clear: () => data.clear(),
  });
  vi.stubEnv('VITE_API_URL', '');
});

import { db } from '../src/db/database';
import { BOSS_DAMAGE, getBossProgress } from '../src/engine/BossFightEngine';
import { getPendingReflections, newJournalEntry } from '../src/engine/HeroJournal';
import { countLearning, studentsOfClass } from '../src/engine/LearningMilestones';
import { startOfWeek } from '../src/lib/dates';
import type { BossFight, Milestone } from '../src/types';
import { makeCharacter, makeMission, makeStudent, makeSubmission } from './fixtures';

const TURMA = '7º Ano T';
const PROF = { id: 'prof-1', name: 'Professor Teste' };
const START = '2026-03-01T12:00:00.000Z';
const boss = (o: Partial<BossFight> = {}): BossFight => ({
  id: 'boss-1', schoolClass: TURMA, courseId: 'c', courseName: 'c', title: 't', bossName: 'Dragão', description: '',
  maxHp: 200, currentHp: 200, rewardXp: 300, rewardCoins: 50, status: 'ACTIVE', avatarSymbol: '🐉', createdAt: START, ...o,
});
const mark = (source: Milestone['source'], relatedEntityId: string, achievedAt = '2026-03-02T12:00:00.000Z'): Milestone =>
  ({ id: `${source}-${relatedEntityId}`, type: 'PERSONAL', title: '', description: '', source, achievedAt, relatedEntityId });
const pupil = (id: string, milestones: Milestone[], schoolClass = TURMA) => makeStudent({ id, schoolClass, rpgCharacter: makeCharacter({ milestones }) });

describe('Dano ao chefão', () => {
  it('vem de habilidade dominada e missão aprovada pela turma', () => {
    const users = [pupil('a', [mark('skill_mastered', 's1')]), pupil('b', [mark('mission_completed', 'm1')])];
    expect(getBossProgress(boss(), users, [])).toMatchObject({ skills: 1, missions: 1, hp: 200 - BOSS_DAMAGE.skill - BOSS_DAMAGE.mission });
  });

  it('não conta presença, aula, bônus, missão marcada pelo próprio aluno, outra turma nem o que veio antes', () => {
    const users = [
      pupil('a', [
        mark('attendance_confirmed', 'd1'), mark('lesson_completed', 'l1'), mark('mission_completed', 'mission-weekly-bonus-m1'),
        mark('skill_mastered', 'subject-complete-ARTE-EF7'), mark('mission_completed', 'blitz'), mark('skill_mastered', 'antiga', '2026-02-01T12:00:00.000Z'),
      ]),
      pupil('b', [mark('skill_mastered', 's1')], '8º Ano T'),
    ];
    expect(getBossProgress(boss(), users, [makeMission({ id: 'blitz', requiresValidation: false })]).hp).toBe(200);
  });

  it('a vida restaurada conta a partir de hpSince e nunca fica negativa', () => {
    const users = [pupil('a', ['1', '2', '3', '4', '5'].map(s => mark('skill_mastered', s)))];
    expect(getBossProgress(boss(), users, []).hp).toBe(0);
    expect(getBossProgress(boss({ hpSince: '2026-03-03T12:00:00.000Z' }), users, []).hp).toBe(200);
  });
});

describe('Mural da turma', () => {
  it('a semana começa na segunda-feira, no horário de Brasília', () => {
    const monday = '2026-03-02T03:00:00.000Z';
    expect(startOfWeek(new Date('2026-03-02T03:00:00.000Z')).toISOString()).toBe(monday);
    expect(startOfWeek(new Date('2026-03-05T15:00:00.000Z')).toISOString()).toBe(monday);
    // 23h de domingo em Brasília já é segunda em UTC
    expect(startOfWeek(new Date('2026-03-09T02:00:00.000Z')).toISOString()).toBe(monday);
  });

  it('soma só a turma do aluno e separa uma semana da outra', () => {
    const a = pupil('a', [mark('skill_mastered', 's1', '2026-03-02T03:00:00.000Z'), mark('skill_mastered', 's2', '2026-03-02T02:59:59.000Z')]);
    const mates = studentsOfClass([a, pupil('b', [mark('mission_completed', 'm1')]), pupil('c', [mark('skill_mastered', 's1')], '8º Ano T')], TURMA);
    const week = startOfWeek(new Date('2026-03-04T12:00:00.000Z'));
    expect(countLearning(mates, [], week)).toEqual({ skills: 1, missions: 1 });
    expect(countLearning([a], [], new Date('2026-02-23T03:00:00.000Z'), week)).toEqual({ skills: 1, missions: 0 });
    expect(studentsOfClass([a], undefined)).toEqual([]);
  });
});

describe('Diário do Herói', () => {
  it('convida a refletir sobre missões e chefões, uma página por conquista', () => {
    const user = pupil('a', [
      mark('mission_completed', 'm1'), mark('boss_defeated', 'b1', '2026-03-05T12:00:00.000Z'),
      mark('skill_mastered', 's1'), mark('mission_completed', 'mission-weekly-bonus-m1'),
    ]);
    const pending = getPendingReflections(user, []);
    expect(pending.map(m => m.relatedEntityId)).toEqual(['b1', 'm1']);
    const page = newJournalEntry('a', pending[0]);
    expect(getPendingReflections(user, [page]).map(m => m.relatedEntityId)).toEqual(['m1']);
    expect(getPendingReflections(user, [{ ...page, studentId: 'outro' }])).toHaveLength(2);
  });

  it('sai junto com a conta do aluno', () => {
    localStorage.clear();
    db.resetDB();
    db.addUser(makeStudent({ id: 'a' }));
    db.saveJournalEntry(newJournalEntry('a', mark('mission_completed', 'm1')));
    db.saveJournalEntry(newJournalEntry('b', mark('mission_completed', 'm1')));
    db.deleteUser('a');
    expect(db.getJournalEntries().map(e => e.studentId)).toEqual(['b']);
  });
});

describe('Vitória da turma', () => {
  const find = (id: string) => db.getUsers().find(u => u.id === id)!;
  const approve = () => db.reviewMissionSubmission('e1', 'APPROVED', 'ok', PROF.id, PROF.name);

  beforeEach(() => {
    localStorage.clear();
    db.resetDB();
    db.addUser(makeStudent({ id: 'a', schoolClass: TURMA }));
    db.addUser(makeStudent({ id: 'b', schoolClass: TURMA }));
    db.addUser(makeStudent({ id: 'fora', schoolClass: '8º Ano T' }));
    db.addMission(makeMission({ id: 'm1', type: 'REQUESTED', xpReward: 10 }));
    db.addMissionSubmission(makeSubmission({ id: 'e1', missionId: 'm1', studentId: 'a' }));
    db.saveBossFight(boss({ maxHp: 100, currentHp: BOSS_DAMAGE.mission }));
  });

  it('não há recompensa antes da vitória', () => {
    expect(db.claimBossReward('boss-1', 'a')).toBeNull();
  });

  it('a missão aprovada derrota o chefão e cada aluno da turma recebe uma única vez', () => {
    approve();
    const coins = db.getUserInventory('b').coins;

    expect(db.claimBossReward('boss-1', 'b')).toEqual({ xp: 300, coins: 50 });
    expect(find('b').rpgCharacter!.xp).toBe(300);
    expect(db.getUserInventory('b').coins).toBe(coins + 50);
    expect(db.getUnseenHeroEvents('b').map(e => e.kind)).toContain('boss_defeated');

    expect(db.claimBossReward('boss-1', 'b')).toBeNull();
    expect(find('b').rpgCharacter!.xp).toBe(300);
    expect(db.claimBossReward('boss-1', 'a')).not.toBeNull();
    expect(db.claimBossReward('boss-1', 'fora')).toBeNull();
  });

  it('a vitória fica gravada mesmo que o aluno saia da escola', () => {
    approve();
    db.getBossFightProgress();
    db.deleteUser('a');
    expect(db.getBossFightProgress().find(p => p.boss.id === 'boss-1')).toMatchObject({ hp: 0, boss: { status: 'VICTORIOUS' } });
  });
});
