import { beforeEach, describe, expect, it } from 'vitest';
import { Store } from '../server/store.ts';
import { createApi } from '../server/api.ts';
import { seedDemo } from '../server/seed.ts';
import { SEED_DEMO_PASSWORD } from '../src/db/seedData';
import { merge3, sameJson } from '../src/engine/SyncMerge';
import type { Mission, MissionSubmission, User } from '../src/types';
import { makeMission, makeSubmission } from './fixtures';

const ANA = 'user-student', PEDRO = 'user-student-pedro', PROF = 'user-instructor';
let store: Store;
let api: ReturnType<typeof createApi>;
const enter = (email: string) => (api.login(email, SEED_DEMO_PASSWORD, '1').body as { token: string }).token;
const see = (token: string) => (api.sync(token).body as { collections: Record<string, any> }).collections;
const send = (token: string, key: string, changes: { item: object; base?: object }[], removed: string[] = []) => api.write(token, key, { changes, removed });

beforeEach(() => {
  store = new Store(':memory:', { scryptCost: 1024 });
  seedDemo(store);
  api = createApi(store);
});

describe('merge3', () => {
  it('soma ganhos simultâneos e junta listas sem perder nem repetir', () => {
    const base = { xp: 100, name: 'A', milestones: [{ id: '1' }, { id: '2' }] };
    const mine = { xp: 150, name: 'A', milestones: [{ id: '1' }, { id: '2' }, { id: 'aula' }] };
    const theirs = { name: 'B', xp: 220, milestones: [{ id: '1' }, { id: '2' }, { id: 'missão' }] };
    expect(merge3(base, mine, theirs)).toEqual({ xp: 270, name: 'B', milestones: [{ id: '1' }, { id: '2' }, { id: 'missão' }, { id: 'aula' }] });
  });
  it('respeita exclusões dos dois lados e, no mesmo campo, fica com a mudança do aparelho', () => {
    expect(merge3([1, 2, 3], [1, 3], [1, 2, 3, 4])).toEqual([1, 3, 4]);
    expect(merge3({ grade: 5 }, { grade: 7 }, { grade: 8 })).toEqual({ grade: 7 });
    expect(sameJson({ a: 1, b: undefined }, { a: 1 })).toBe(true);
    expect(sameJson([1], [1, 2])).toBe(false);
  });
});

describe('missões e chefão entre aparelhos', () => {
  it('a missão do professor chega ao aluno, e a entrega do aluno chega ao professor', () => {
    const prof = enter('marcos.paulo@escola.com'), ana = enter('ana.silva@escola.com');
    const mission = makeMission({ id: 'm-nova', instructorId: PROF, courseId: 'course-react' });
    expect(send(prof, 'lms_missions', [{ item: mission }]).status).toBe(200);
    expect(see(ana).lms_missions.map((m: Mission) => m.id)).toContain('m-nova');
    expect(send(ana, 'lms_mission_submissions', [{ item: makeSubmission({ id: 's1', missionId: 'm-nova', studentId: ANA }) }]).status).toBe(200);
    expect(see(prof).lms_mission_submissions.map((s: MissionSubmission) => s.id)).toEqual(['s1']);
    expect(see(enter('pedro.alves@escola.com')).lms_mission_submissions).toEqual([]);
  });

  it('quem recebeu missão individual não aparece para colegas, e quem não recebeu não a vê', () => {
    send(enter('marcos.paulo@escola.com'), 'lms_missions', [{ item: makeMission({ id: 'm-ind', instructorId: PROF, type: 'REQUESTED', targetStudentIds: [ANA, PEDRO] }) }]);
    const find = (email: string) => see(enter(email)).lms_missions.find((m: Mission) => m.id === 'm-ind');
    expect(find('ana.silva@escola.com').targetStudentIds).toEqual([ANA]);
    // O Paulo é responsável pelos dois
    expect(find('paulo.silva@escola.com').targetStudentIds).toEqual([ANA, PEDRO]);
    expect(find('juliana.santos@escola.com')).toBeUndefined();
  });

  it('o aluno não aprova a própria entrega, não cria missão nem mexe nas moedas de colega', () => {
    const ana = enter('ana.silva@escola.com');
    const own = (missionId: string, status: 'APPROVED' | 'PENDING') => send(ana, 'lms_mission_submissions', [{ item: makeSubmission({ missionId, studentId: ANA, status }) }]).status;
    expect(own('mission-seed-common-1', 'APPROVED')).toBe(403);
    expect(own('mission-seed-blitz-1', 'APPROVED')).toBe(200);
    expect(send(ana, 'lms_mission_submissions', [{ item: makeSubmission({ studentId: PEDRO }) }]).status).toBe(403);
    expect(send(ana, 'lms_missions', [{ item: makeMission({ id: 'minha' }) }]).status).toBe(403);
    expect(send(ana, 'lms_user_inventories', [{ item: { id: PEDRO, value: { coins: 9999 } } }]).status).toBe(403);
    expect(send(ana, 'lms_user_inventories', [{ item: { id: ANA, value: { coins: 9999 } } }]).status).toBe(403);
    expect(send(ana, 'lms_user_inventories', [{ item: { id: ANA, value: { coins: 100 } } }]).body).toEqual({ items: { [ANA]: { coins: 100 } } });
  });

  it('aprovação do professor e aula do aluno ao mesmo tempo: os dois XP contam', () => {
    const prof = enter('marcos.paulo@escola.com'), ana = enter('ana.silva@escola.com');
    const mine: User = see(ana).lms_users.find((u: User) => u.id === ANA);
    const seen: User = see(prof).lms_users.find((u: User) => u.id === ANA);
    const plus = (u: User, xp: number): User => ({ ...u, rpgCharacter: { ...u.rpgCharacter!, xp: u.rpgCharacter!.xp + xp } });
    expect(send(prof, 'lms_users', [{ item: plus(seen, 120), base: seen }]).status).toBe(200);
    expect(send(ana, 'lms_users', [{ item: plus(mine, 50), base: mine }]).status).toBe(200);
    expect(see(ana).lms_users.find((u: User) => u.id === ANA).rpgCharacter.xp).toBe(mine.rpgCharacter!.xp + 170);
  });

  it('lista desatualizada de um professor não apaga a entrega que ele ainda não viu', () => {
    const prof = enter('marcos.paulo@escola.com'), ana = enter('ana.silva@escola.com');
    const first = makeSubmission({ id: 's1', missionId: 'mission-seed-common-1', studentId: ANA });
    send(ana, 'lms_mission_submissions', [{ item: first }]);
    send(enter('pedro.alves@escola.com'), 'lms_mission_submissions', [{ item: makeSubmission({ id: 's2', missionId: 'mission-seed-common-1', studentId: PEDRO }) }]);
    send(prof, 'lms_mission_submissions', [{ item: { ...first, status: 'APPROVED' }, base: first }]);
    expect(see(prof).lms_mission_submissions.map((s: MissionSubmission) => [s.id, s.status])).toEqual([['s1', 'APPROVED'], ['s2', 'PENDING']]);
  });

  it('o chefão só cai quando a conta do servidor confirma', () => {
    const ana = enter('ana.silva@escola.com');
    const boss = see(ana).lms_boss_fights[0];
    expect((send(ana, 'lms_boss_fights', [{ item: { ...boss, status: 'VICTORIOUS' }, base: boss }]).body as any).items[0].status).toBe('ACTIVE');
    store.set('lms_boss_fights', [{ ...boss, currentHp: 0 }]);
    expect((send(ana, 'lms_boss_fights', [{ item: { ...boss, currentHp: 0, status: 'VICTORIOUS' }, base: { ...boss, currentHp: 0 } }]).body as any).items[0].status).toBe('VICTORIOUS');
  });

  it('colegas veem que houve conquista, mas não qual; excluir a conta apaga entregas e moedas', () => {
    const c = see(enter('pedro.alves@escola.com'));
    expect(c.lms_users.find((u: User) => u.id === ANA).rpgCharacter.milestones[0]).toMatchObject({ title: '', source: 'lesson_completed' });
    const ana = enter('ana.silva@escola.com');
    send(ana, 'lms_user_inventories', [{ item: { id: ANA, value: { coins: 1 } } }]);
    expect(send(enter('mariana.admin@escola.com'), 'lms_users', [], [ANA]).status).toBe(200);
    expect(store.get('lms_user_inventories')).toEqual({});
  });
});
