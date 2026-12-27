import { describe, expect, it } from 'vitest';
import { ROLE_GUIDES, guidesFor, resolveGuide, type GuideId } from '../src/components/GamificationManual/roleGuides';
import { getNavGroups } from '../src/config/navigation';
import type { User, UserRole } from '../src/types';
import { makeStudent } from './fixtures';

const user = (role: UserRole): User => ({ ...makeStudent(), role });
const topics = (id: GuideId, role: UserRole, modules?: Parameters<typeof resolveGuide>[2]) => resolveGuide(id, user(role), modules).flatMap(s => s.topics);

describe('Manual por perfil', () => {
  it('todo assunto aponta para uma tela do menu daquele perfil, com título único', () => {
    for (const id of Object.keys(ROLE_GUIDES) as GuideId[]) {
      const { menuOf, sections } = ROLE_GUIDES[id];
      const menu = getNavGroups(user(menuOf), undefined).flatMap(g => g.items.map(([tab]) => tab));
      const all = sections.flatMap(s => s.topics);
      for (const t of all) {
        expect(menu, t.title).toContain(t.tab);
        expect(t.steps.length, t.title).toBeGreaterThan(0);
      }
      expect(new Set(all.map(t => t.title)).size).toBe(all.length);
    }
  });

  it('cada pessoa abre no próprio guia, e o aluno não vê os da equipe', () => {
    expect(guidesFor('STUDENT')).toEqual(['STUDENT']);
    expect(guidesFor('GUARDIAN')[0]).toBe('FAMILY');
    expect(guidesFor('INSTRUCTOR')[0]).toBe('TEACHER');
    for (const role of ['COORDINATOR', 'DIRECTOR', 'ADMIN'] as const) expect(guidesFor(role)[0]).toBe('MANAGEMENT');
  });

  it('usa o nome do menu de quem lê e só oferece abrir as telas dele', () => {
    const goal = topics('MANAGEMENT', 'ADMIN').find(t => t.tab === 'skill-catalog');
    expect(goal).toMatchObject({ menuLabel: 'Catálogo BNCC', canOpen: true });
    expect(topics('TEACHER', 'COORDINATOR').find(t => t.tab === 'mission-editor')).toMatchObject({ menuLabel: 'Editor de Missões', canOpen: false });
    expect(topics('TEACHER', 'ADMIN').find(t => t.tab === 'master-avatar')).toMatchObject({ menuLabel: 'Meu Avatar de Mestre', canOpen: false });
  });

  it('esconde o que a escola não contratou, inclusive dentro do Portal da Família', () => {
    expect(topics('TEACHER', 'INSTRUCTOR', ['attendance', 'manual']).map(t => t.tab)).toEqual(['attendance', 'attendance-follow-up']);
    const family = topics('FAMILY', 'GUARDIAN', ['family_portal', 'manual']).map(t => t.title);
    expect(family).toContain('Ler o recado da semana');
    expect(family).not.toContain('Ver as notas');
    expect(family).not.toContain('Ver as mensalidades');
  });
});
