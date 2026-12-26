import { describe, it, expect, beforeEach, vi } from 'vitest';

// O banco lê o localStorage ao ser importado: precisa existir antes. Sempre no modo local, para o
// teste nunca falar com um servidor de verdade configurado em .env.local.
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
import { SERVER_MODE } from '../src/db/serverSync';
import type { RpgCharacter, User, YearClosing } from '../src/types';
import { makeCharacter, makeMission, makeStudent, makeSubmission } from './fixtures';

const STUDENT = 'student-1';
const PROF = { id: 'prof-1', name: 'Professor Teste' };
const student = () => db.getUsers().find(u => u.id === STUDENT)!;
const guardian: User = { ...makeStudent({ id: 'guardian-1', role: 'GUARDIAN', email: 'resp@teste.local' }), rpgCharacter: undefined };

beforeEach(() => {
  expect(SERVER_MODE).toBe(false);
  localStorage.clear();
  db.resetDB();
  db.addUser(makeStudent({ enrolledCourses: [] }));
});

describe('Excluir usuário', () => {
  it('apaga os dados pessoais ligados à conta e mantém a frequência e as notas', () => {
    db.addUser(guardian);
    db.addGuardianLink({ id: 'l1', guardianUserId: guardian.id, studentUserId: STUDENT, relationship: 'Mãe', createdAt: '2026-01-01' });
    db.sendDirectMessage(guardian, student(), 'Oi');
    db.saveUserInventory(STUDENT, { coins: 999, ownedItemIds: [], unlockedSkillIds: [] });
    db.recordAttendance(STUDENT, '9º Ano A', '2026-03-02', true, PROF.id);
    db.addGrade(STUDENT, { courseId: 'c1', courseName: 'Matemática', grade: 8, concept: 'Ótimo', instructorName: PROF.name, date: '2026-03-02' });
    const name = student().name;
    const others = db.getUsers().length - 1;

    db.deleteUser(STUDENT);

    expect(student()).toBeUndefined();
    expect(db.getUsers()).toHaveLength(others);
    expect(db.getGuardianLinks().some(l => l.studentUserId === STUDENT)).toBe(false);
    expect(db.getDirectMessagesForUser(STUDENT)).toEqual([]);
    expect(db.getUserInventory(STUDENT).coins).not.toBe(999);
    expect(db.getAttendanceForStudent(STUDENT)).toHaveLength(1);
    expect(db.getAcademicRecord(STUDENT)).toMatchObject({ grades: [{ grade: 8 }], formerStudent: { name } });
  });

  it('não guarda histórico vazio', () => {
    db.addUser(guardian);
    db.deleteUser(STUDENT);
    db.deleteUser(guardian.id);
    expect(db.getAllAcademicRecords().filter(r => r.userId === STUDENT || r.userId === guardian.id)).toEqual([]);
  });
});

describe('Avaliar missão', () => {
  beforeEach(() => {
    db.addMission(makeMission({ type: 'REQUESTED', coinsReward: 30, statBonus: { strength: 2 } }));
    db.addMissionSubmission(makeSubmission({ id: 'sub-1' }));
  });
  const review = (status: 'APPROVED' | 'REJECTED') => db.reviewMissionSubmission('sub-1', status, 'ok', PROF.id, PROF.name);

  it('aprovar paga XP, moedas e atributos uma vez só', () => {
    const coins = db.getUserInventory(STUDENT).coins;
    expect(review('APPROVED')).toMatchObject({ status: 'APPROVED', xpAwarded: 120, coinsAwarded: 30, reviewedByInstructorName: PROF.name });
    expect(student().rpgCharacter).toMatchObject({ xp: 120, stats: { strength: 7, intelligence: 5, dexterity: 5 } });
    expect(db.getUserInventory(STUDENT).coins).toBe(coins + 30);
    expect(db.getUnseenHeroEvents(STUDENT)).toHaveLength(1);

    expect(review('APPROVED')).toBeNull();
    expect(student().rpgCharacter!.xp).toBe(120);
  });

  it('recusar não paga nada', () => {
    expect(review('REJECTED')).toMatchObject({ status: 'REJECTED', reviewNote: 'ok' });
    expect(student().rpgCharacter!.xp).toBe(0);
    expect(db.getUnseenHeroEvents(STUDENT)).toEqual([]);
  });

  it('missão excluída: registra a decisão sem recompensa', () => {
    db.deleteMission('mission-1');
    expect(review('APPROVED')).toMatchObject({ status: 'APPROVED' });
    expect(student().rpgCharacter!.xp).toBe(0);
  });
});

describe('Avaliar habilidade', () => {
  const skill = () => db.getSubjectSkills()[0];

  it('guarda a avaliação e recompensa o domínio', () => {
    const r = db.assessSkill(STUDENT, skill().id, 10, '  muito bem ', PROF);
    expect(r!.assessment).toMatchObject({ studentId: STUDENT, score: 10, note: 'muito bem', assessedByName: PROF.name });
    expect(student().rpgCharacter!.milestones.length).toBeGreaterThan(0);
    expect(db.getSkillAssessments()).toContainEqual(r!.assessment);
  });

  it('a sondagem diagnóstica não muda o personagem', () => {
    const before = student().rpgCharacter;
    expect(db.assessSkill(STUDENT, skill().id, 10, undefined, PROF, 'DIAGNOSTIC')!.reward).toBeNull();
    expect(student().rpgCharacter).toEqual(before);
  });

  it('recusa nota fora de 0 a 10 e aluno ou habilidade inexistente', () => {
    const total = db.getSkillAssessments().length;
    expect(db.assessSkill(STUDENT, skill().id, 11, undefined, PROF)).toBeNull();
    expect(db.assessSkill(STUDENT, skill().id, NaN, undefined, PROF)).toBeNull();
    expect(db.assessSkill('ninguém', skill().id, 5, undefined, PROF)).toBeNull();
    expect(db.assessSkill(STUDENT, 'nenhuma', 5, undefined, PROF)).toBeNull();
    expect(db.getSkillAssessments()).toHaveLength(total);
  });
});

describe('Chamada', () => {
  const mark = (present: boolean) => db.recordAttendance(STUDENT, '9º Ano A', '2026-03-02', present, PROF.id);

  it('não duplica o dia e libera o XP uma vez só, mesmo alternando presença e falta', () => {
    expect(mark(true).xpShouldBeGranted).toBe(true);
    expect(mark(false).xpShouldBeGranted).toBe(false);
    expect(mark(true).xpShouldBeGranted).toBe(false);
    expect(db.getAttendanceForStudent(STUDENT)).toHaveLength(1);
  });

  it('só falta recebe justificativa', () => {
    mark(true);
    db.justifyAbsence(STUDENT, '2026-03-02', 'Atestado');
    expect(db.getAttendanceForStudent(STUDENT)[0].justification).toBeUndefined();
    mark(false);
    db.justifyAbsence(STUDENT, '2026-03-02', ' Atestado ');
    expect(db.getAttendanceForStudent(STUDENT)[0].justification).toBe('Atestado');
  });
});

describe('Matrícula em curso', () => {
  const enroll = () => db.addEnrollment(STUDENT, { courseId: 'c1', courseName: 'Curso 1', enrolledAt: '2026-01-01', status: 'active', progressPercent: 0 });

  it('matricula sem duplicar, conclui e cancela', () => {
    enroll();
    enroll();
    expect(db.getAcademicRecord(STUDENT).enrollmentHistory).toHaveLength(1);
    expect(student().enrolledCourses).toEqual(['c1']);

    db.updateEnrollmentStatus(STUDENT, 'c1', 'completed');
    expect(db.getAcademicRecord(STUDENT).enrollmentHistory[0].completedAt).toBeTruthy();
    expect(student().enrolledCourses).toEqual(['c1']);

    db.updateEnrollmentStatus(STUDENT, 'c1', 'dropped');
    expect(student().enrolledCourses).toEqual([]);
  });
});

describe('Encerramento do ano', () => {
  const closing = (year: number): YearClosing => ({
    year, closedAt: '2026-12-20', closedById: PROF.id, closedByName: PROF.name,
    rows: [STUDENT, 'outro'].map(studentId => ({ studentId, studentName: studentId, result: 'APPROVED' as YearClosing['rows'][number]['result'], reEnrollment: 'PENDING' as const })),
  });

  it('guarda um encerramento por ano, do mais novo para o mais antigo, e altera só a linha pedida', () => {
    db.saveYearClosing(closing(2025));
    db.saveYearClosing(closing(2026));
    db.saveYearClosing(closing(2025));
    expect(db.getYearClosings().map(c => c.year)).toEqual([2026, 2025]);

    db.updateYearClosingRow(2026, STUDENT, { reEnrollment: 'RE_ENROLLED' }, { name: 'Secretaria' });
    const [mine, other] = db.getYearClosing(2026)!.rows;
    expect(mine).toMatchObject({ reEnrollment: 'RE_ENROLLED', updatedByName: 'Secretaria' });
    expect(other.reEnrollment).toBe('PENDING');
    expect(db.getYearClosing(2025)!.rows[0].reEnrollment).toBe('PENDING');
  });
});

describe('Personagens antigos, sem marcos nem progresso diário', () => {
  const legacy = () => {
    const { milestones: _m, dailyProgress: _d, ...old } = makeCharacter({ xp: 42 });
    db.updateUser({ ...student(), rpgCharacter: old as RpgCharacter });
  };
  const migrated = { xp: 42, milestones: [], dailyProgress: { xpGainedToday: 0, dailyTasksCompleted: [] } };

  it('são completados ao carregar a conta em uso', () => {
    legacy();
    db.setCurrentUser(STUDENT);
    expect(db.getCurrentUserWithEvolution()!.rpgCharacter).toMatchObject(migrated);
    expect(student().rpgCharacter).toMatchObject(migrated);
  });

  it('são completados ao abrir o app', async () => {
    legacy();
    vi.resetModules();
    await import('../src/db/database');
    expect(student().rpgCharacter).toMatchObject(migrated);
  });
});
