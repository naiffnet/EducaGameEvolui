import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { PLATFORM_MODULES } from '../src/config/modules';
import { STUDENT_BOTTOM_NAV, TAB_ICONS, canOpenTab, getNavGroups, getStartTab } from '../src/config/navigation';
import type { User, UserRole } from '../src/types';
import { makeStudent } from './fixtures';

const ROLES: UserRole[] = ['STUDENT', 'INSTRUCTOR', 'COORDINATOR', 'DIRECTOR', 'ADMIN', 'GUARDIAN', 'MAINTENANCE'];
const user = (role: UserRole, extra: Partial<User> = {}): User => ({ ...makeStudent(), role, ...extra });
const tabsOf = (u: User, modules?: Parameters<typeof getNavGroups>[1]) => getNavGroups(u, modules).flatMap(g => g.items.map(([tab]) => tab));

// Que toda aba tem tela e ícone, o compilador já garante (Record<TabId, …>)
describe('Navegação', () => {
  it('nenhum menu repete aba, e toda aba com ícone aparece em algum menu', () => {
    const users = [...ROLES.map(r => user(r)), user('ADMIN', { isMaster: true })];
    for (const u of users) {
      const tabs = tabsOf(u);
      expect(tabs.length, u.role).toBeGreaterThan(0);
      expect(new Set(tabs).size, u.role).toBe(tabs.length);
    }
    expect([...new Set(users.flatMap(u => tabsOf(u)))].sort()).toEqual(Object.keys(TAB_ICONS).sort());
  });

  it('módulo não contratado some do menu e não abre, menos para a master', () => {
    const admin = user('ADMIN'), master = user('ADMIN', { isMaster: true });
    expect(tabsOf(admin)).toContain('financial');
    expect(tabsOf(admin, [])).not.toContain('financial');
    expect(canOpenTab(admin, [], 'financial')).toBe(false);
    expect(canOpenTab(admin, [], 'profile')).toBe(true);
    expect(tabsOf(master, [])).toEqual(expect.arrayContaining(['client-modules', 'financial']));
    // Grupo sem nenhuma aba liberada não aparece
    expect(getNavGroups(admin, []).map(g => g.groupId)).toEqual(['admin-main', 'admin-system']);
  });

  it('todo atalho do celular existe também no menu do aluno', () => {
    expect(tabsOf(user('STUDENT'))).toEqual(expect.arrayContaining(STUDENT_BOTTOM_NAV.map(([tab]) => tab)));
  });

  it('cada perfil abre na tela certa', () => {
    expect(ROLES.map(getStartTab)).toEqual([
      'adventure', 'home', 'pedagogical-dashboard', 'pedagogical-dashboard', 'home', 'family-portal', 'maintenance-status',
    ]);
  });

  it('toda aba de módulo contratável pertence a um módulo só', () => {
    const moduleTabs = PLATFORM_MODULES.flatMap(m => m.tabs);
    expect(new Set(moduleTabs).size).toBe(moduleTabs.length);
  });

  it('as telas são baixadas sob demanda: nenhuma entra no pacote inicial pelas rotas', () => {
    const routes = readFileSync(new URL('../src/routes.tsx', import.meta.url), 'utf8');
    expect(routes).not.toMatch(/^import .*\.\/pages\//m);
    const files = [...routes.matchAll(/import\('\.\/([^']+)'\)/g)].map(m => m[1]);
    expect(files.length).toBeGreaterThan(25);
    expect(files.filter(f => !['.tsx', '/index.tsx'].some(end => existsSync(new URL(`../src/${f}${end}`, import.meta.url))))).toEqual([]);
  });
});
