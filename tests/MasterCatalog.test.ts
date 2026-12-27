import { describe, expect, it } from 'vitest';
import { MASTER_ORDERS, MASTER_TIER, masterOrderOf, mastersOf } from '../src/engine/MasterCatalog';
import { buildHdHero } from '../src/engine/hd';
import { COLLECTION_RULES } from '../src/engine/AccessRules';
import type { Course, MasterAvatar, User } from '../src/types';
import { makeMission, makeStudent } from './fixtures';

const teacher = (id: string, name: string): User => ({ ...makeStudent({ id, name }), role: 'INSTRUCTOR', rpgCharacter: undefined });
const avatar: MasterAvatar = { orderId: 'MASTER_NUMEROS', gender: 'FEMALE', appearance: { skinTone: 1, hairColor: 0 } };

describe('Mestres do Reino', () => {
  it('cada figura tem id único, lugar próprio e desenho', () => {
    expect(new Set(MASTER_ORDERS.map(o => o.id)).size).toBe(MASTER_ORDERS.length);
    expect(new Set(MASTER_ORDERS.map(o => o.place)).size).toBe(MASTER_ORDERS.length);
    for (const spec of MASTER_ORDERS) expect(buildHdHero({ spec, tier: MASTER_TIER }).data.filter((v, i) => i % 4 === 3 && v === 255).length).toBeGreaterThan(1000);
    expect(masterOrderOf(avatar)?.name.FEMALE).toBe('Mestra dos Números');
    expect(masterOrderOf({ ...avatar, orderId: 'antiga' })).toBeUndefined();
  });

  it('o aluno vê os professores dos seus cursos e os que deram missão para ele ou para a turma', () => {
    const student = makeStudent({ id: 'ana', enrolledCourses: ['c1'], schoolClass: '9º Ano A' });
    const users = [student, ...['curso', 'turma', 'individual', 'outro'].map(id => teacher(id, id))];
    const courses = [{ id: 'c1', instructorId: 'curso' }, { id: 'c2', instructorId: 'outro' }] as Course[];
    const missions = [
      makeMission({ id: 'a', instructorId: 'turma', schoolClass: '9º Ano A' }),
      makeMission({ id: 'b', instructorId: 'individual', targetStudentIds: ['ana'] }),
      makeMission({ id: 'c', instructorId: 'outro', schoolClass: '9º Ano A', targetStudentIds: ['pedro'] }),
    ];
    expect(mastersOf(student, users, courses, missions).map(u => u.id)).toEqual(['curso', 'individual', 'turma']);
  });

  it('só o professor muda a própria figura, e os alunos a veem', () => {
    const rule = COLLECTION_RULES.find(r => r.key === 'lms_users')!;
    const t = teacher('t', 'T');
    const v = (id: string, role: User['role']) => ({ id, role, master: false }) as never;
    const ctx = { linkedStudentIds: new Set() } as never;
    const withAvatar = { ...t, masterAvatar: avatar };
    expect(rule.write(t, withAvatar, v('t', 'INSTRUCTOR'), ctx)).toBe('allow');
    expect(rule.write(t, withAvatar, v('t2', 'INSTRUCTOR'), ctx)).toBe('deny');
    expect(rule.write(t, withAvatar, v('ana', 'STUDENT'), ctx)).toBe('deny');
    const ana = makeStudent({ id: 'ana' });
    expect(rule.write(ana, { ...ana, masterAvatar: avatar }, v('ana', 'STUDENT'), ctx)).toBe('deny');
    expect(rule.read(withAvatar, v('ana', 'STUDENT'), ctx)).toMatchObject({ masterAvatar: avatar, email: '' });
  });
});
