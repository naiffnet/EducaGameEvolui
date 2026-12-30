import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bnccFor, loadBnccLibrary } from '../src/engine/BnccLibrary';
import { islandOf, missionsOfPlace } from '../src/engine/Islands';
import { MASTER_ORDERS } from '../src/engine/MasterCatalog';
import { SCHOOL_YEARS, SUBJECTS } from '../src/engine/SkillMasteryEngine';
import type { Mission, SubjectSkill } from '../src/types';

const islands = SCHOOL_YEARS.flatMap(y => islandOf(y.id) ?? []);

describe('Ilha do ano escolar', () => {
  it('cada lugar é de uma matéria do ano, sem repetir, com um Mestre que existe', () => {
    expect(islands.length).toBeGreaterThan(0);
    for (const island of islands) {
      const stage = SCHOOL_YEARS.find(y => y.id === island.year)!.stage;
      const subjects = island.places.map(p => p.subject);
      expect(new Set(subjects).size).toBe(subjects.length);
      for (const p of island.places) {
        expect(SUBJECTS[p.subject].stages, p.name).toContain(stage);
        expect(MASTER_ORDERS.map(m => m.id), p.name).toContain(p.masterId);
      }
    }
  });

  it('todo objeto parte de uma habilidade da BNCC daquela matéria e daquele ano', async () => {
    const library = await loadBnccLibrary();
    for (const island of islands) for (const p of island.places) {
      const codes = bnccFor(library, p.subject, island.year).map(e => e.code);
      for (const o of p.objects) expect(codes, o.name).toContain(o.bncc);
    }
  });

  it('os botões ficam dentro das imagens, e toda imagem existe', () => {
    for (const island of islands) {
      for (const spot of island.places.flatMap(p => [p, ...p.objects])) for (const n of [spot.x, spot.y]) expect(n > 5 && n < 95, spot.name).toBe(true);
      expect(['', ...island.places.map(p => `-${p.subject}`)].filter(s => !existsSync(`public/ilhas/${island.year}${s}.webp`))).toEqual([]);
    }
  });

  it('mostra no lugar só as missões daquela matéria', () => {
    const skills = [{ id: 'h', subject: 'HISTORIA' }, { id: 'g', subject: 'GEOGRAFIA' }] as SubjectSkill[];
    const board = [{ id: '1', skillId: 'h' }, { id: '2', skillId: 'g' }, { id: '3' }] as Mission[];
    expect(missionsOfPlace(board, skills, 'HISTORIA').map(m => m.id)).toEqual(['1']);
  });

  it('visitar a ilha não grava nada nem dá recompensa', () => {
    const code = ['index', 'Place'].map(f => readFileSync(`src/pages/Student/Island/${f}.tsx`, 'utf8')).join('');
    expect(code).not.toMatch(/db\.(save|update|add|create|submit)|grantXp|localStorage/);
  });
});
