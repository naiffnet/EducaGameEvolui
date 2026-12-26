import type { UserRole } from '../src/types';
import { canManageAccount } from '../src/engine/AccessRules';
import { describe, expect, it } from 'vitest';
import { changeHeroClass, createHero } from '../src/engine/HeroFactory';
import { deadline, endOfDay, formatDate, parseDate, toISODate } from '../src/lib/dates';
import { newId } from '../src/lib/ids';

describe('HeroFactory', () => {
  it('cria o herói de nível 1 com atributos e habilidade da classe', () => {
    expect(createHero('SCHOLAR')).toMatchObject({
      selectedClass: 'SCHOLAR', level: 1, xp: 0, milestones: [],
      unlockedSkills: ['Leitura Arcana'], stats: { strength: 6, intelligence: 32, dexterity: 12 },
    });
  });

  it('heróis da mesma classe não compartilham atributos', () => {
    const a = createHero('MAGE');
    a.stats.strength += 5;
    expect(createHero('MAGE').stats.strength).toBe(8);
  });

  it('trocar de classe mantém nível, XP e habilidades, sem repetir a inicial', () => {
    const hero = { ...createHero('MAGE'), level: 7, xp: 120, unlockedSkills: ['Faísca de Ideias', 'Arrancada Final'] };
    expect(changeHeroClass(hero, 'WARRIOR')).toMatchObject({
      selectedClass: 'WARRIOR', level: 7, xp: 120,
      unlockedSkills: ['Arrancada Final', 'Faísca de Ideias'], stats: { strength: 30, intelligence: 10, dexterity: 16 },
    });
    expect(changeHeroClass(undefined, 'WARRIOR')).toMatchObject({ level: 1, unlockedSkills: ['Arrancada Final'] });
  });
});

describe('Datas e ids', () => {
  it('um dia sem hora aparece como o mesmo dia', () => {
    expect(formatDate('2026-03-01')).toBe('01/03/2026');
    expect(parseDate('2026-03-01').getDate()).toBe(1);
    expect(formatDate()).toBe('—');
    expect(toISODate(new Date('2026-03-01T15:00:00.000Z'))).toBe('2026-03-01');
  });

  it('o dia é o de Brasília, inclusive entre 21h e meia-noite', () => {
    expect(toISODate(new Date('2026-03-02T02:30:00.000Z'))).toBe('2026-03-01');
    expect(toISODate(new Date('2026-03-02T03:00:00.000Z'))).toBe('2026-03-02');
  });

  it('um prazo só com o dia vale até o fim dele, e editar não muda o dia', () => {
    expect(deadline('2026-03-01').toISOString()).toBe('2026-03-02T02:59:59.000Z');
    expect(toISODate(deadline(endOfDay('2026-03-01').toISOString()))).toBe('2026-03-01');
  });

  it('ids criados no mesmo instante não se repetem', () => {
    const ids = Array.from({ length: 5 }, () => newId('user'));
    expect(ids.every(id => id.startsWith('user-'))).toBe(true);
    expect(new Set(ids).size).toBe(5);
  });
});

describe('Quem gerencia contas nas telas', () => {
  const manages = (viewer: UserRole, target: UserRole, isMaster = false) =>
    canManageAccount({ id: 'alvo', role: target, isMaster }, { id: 'eu', role: viewer });

  it('a administração gerencia todas, menos a master', () => {
    expect((['STUDENT', 'INSTRUCTOR', 'GUARDIAN', 'COORDINATOR', 'ADMIN'] as const).every(r => manages('ADMIN', r))).toBe(true);
    expect(manages('ADMIN', 'ADMIN', true)).toBe(false);
  });

  it('a coordenação não altera contas de administração', () => {
    expect(manages('COORDINATOR', 'INSTRUCTOR')).toBe(true);
    expect(manages('COORDINATOR', 'ADMIN')).toBe(false);
  });

  it('o professor só gerencia alunos, e cada pessoa edita a própria conta', () => {
    expect(manages('INSTRUCTOR', 'STUDENT')).toBe(true);
    expect(manages('INSTRUCTOR', 'GUARDIAN')).toBe(false);
    expect(canManageAccount({ id: 'eu', role: 'GUARDIAN' }, { id: 'eu', role: 'GUARDIAN' })).toBe(true);
  });
});
