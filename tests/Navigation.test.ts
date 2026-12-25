import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { PLATFORM_MODULES } from '../src/config/modules';

/**
 * Uma aba sem tela cai no "default" do App e abre o catálogo sem avisar. Enquanto o menu e as telas
 * não forem uma tabela só (fase 4 do plano de refatoração), a conferência é feita no código-fonte.
 */
const read = (path: string) => readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8');
const all = (text: string, re: RegExp) => new Set([...text.matchAll(re)].map(m => m[1]));

const screens = all(read('App.tsx'), /case '([\w-]+)':/g);
const menu = all(read('layouts/DashboardLayout.tsx'), /\{ id: '([\w-]+)', label:/g);
const moduleTabs = PLATFORM_MODULES.flatMap(m => m.tabs);

describe('Navegação', () => {
  it('todo item do menu abre uma tela', () => {
    expect(menu.size).toBeGreaterThan(20);
    expect([...menu].filter(id => !screens.has(id))).toEqual([]);
  });

  it('toda aba de módulo contratável tem tela e pertence a um módulo só', () => {
    expect(moduleTabs.filter(id => !screens.has(id))).toEqual([]);
    expect(new Set(moduleTabs).size).toBe(moduleTabs.length);
  });
});
