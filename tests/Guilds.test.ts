import { describe, expect, it } from 'vitest';
import { Store } from '../server/store.ts';
import { createApi } from '../server/api.ts';
import { seedDemo } from '../server/seed.ts';
import { SEED_DEMO_PASSWORD } from '../src/db/seedData';
import { drawGroups, guildRole, moveMember, nextGuildIdentity, withoutGuild } from '../src/engine/Guilds';
import { canSubmitMission, getSubmissionForMission, submitMission } from '../src/engine/MissionEngine';
import type { Guild } from '../src/types';
import { makeMission, makeStudent } from './fixtures';

const guild = (id: string, memberIds: string[]): Guild => ({ id, name: id, emblem: '🦉', schoolClass: '9º Ano A', memberIds, createdAt: '2026-08-01T00:00:00Z' });

describe('guildas', () => {
  it('sorteia grupos de 3 a 5 sem deixar ninguém de fora', () => {
    for (let n = 3; n <= 45; n++) {
      const ids = Array.from({ length: n }, (_, i) => `a${i}`);
      const groups = drawGroups(ids);
      expect(groups.flat().sort(), `${n} alunos`).toEqual([...ids].sort());
      expect(groups.every(g => g.length >= 3 && g.length <= 5), `${n}: ${groups.map(g => g.length)}`).toBe(true);
    }
    expect(drawGroups([])).toEqual([]);
  });

  it('nomes de guilda não se repetem na turma', () => {
    const names = Array.from({ length: 10 }, (_, i) => nextGuildIdentity(['Lobos'], i).name);
    expect(new Set(['Lobos', ...names]).size).toBe(11);
  });

  it('na semana cada um tem um papel diferente, e em n semanas passa por todos', () => {
    const ids = ['a', 'b', 'c', 'd'];
    const week = (w: number) => new Date(Date.UTC(2026, 7, 12 + 7 * w, 15));
    expect(new Set(ids.map(id => guildRole(ids, id, week(0))!.name)).size).toBe(4);
    expect(new Set([0, 1, 2, 3].map(w => guildRole(ids, 'a', week(w))!.name)).size).toBe(4);
    expect(guildRole(ids, 'fora', week(0))).toBeNull();
  });

  it('mover um aluno o tira da guilda anterior', () => {
    const guilds = [guild('x', ['a', 'b', 'c']), guild('y', ['d', 'e', 'f'])];
    expect(moveMember(guilds, 'a', 'y').map(g => [g.id, g.memberIds])).toEqual([['x', ['b', 'c']], ['y', ['d', 'e', 'f', 'a']]]);
    expect(moveMember(guilds, 'a', null)).toHaveLength(1);
    expect(moveMember(guilds, 'a', 'x')).toEqual([]);
    expect(withoutGuild([makeStudent({ id: 'a' }), makeStudent({ id: 'z' })], guilds).map(s => s.id)).toEqual(['z']);
  });

  it('a entrega de um vale para todos: ninguém entrega de novo', () => {
    const sent = submitMission(makeMission({ guild: true }), 'a', 'A pesquisou, B escreveu', undefined, ['a', 'b']);
    expect(getSubmissionForMission('mission-1', 'b', [sent])?.id).toBe(sent.id);
    expect(canSubmitMission('mission-1', 'b', [sent])).toBe(false);
    expect(canSubmitMission('mission-1', 'c', [sent])).toBe(true);
  });

  it('no servidor, a entrega em grupo só vale para uma guilda de verdade e só o grupo a vê', () => {
    const store = new Store(':memory:', { scryptCost: 1024 });
    seedDemo(store);
    const api = createApi(store);
    const enter = (email: string) => (api.login(email, SEED_DEMO_PASSWORD, '1').body as { token: string }).token;
    const ana = enter('ana.silva@escola.com');
    const group = ['user-student', 'user-student-pedro'];
    const send = () => api.write(ana, 'lms_mission_submissions', { changes: [{ item: submitMission(makeMission({ guild: true }), 'user-student', 'x', undefined, group) }], removed: [] }).status;
    expect(send()).toBe(403);
    expect(api.write(ana, 'lms_guilds', { changes: [{ item: guild('g', group) }], removed: [] }).status).toBe(403);
    expect(api.write(enter('marcos.paulo@escola.com'), 'lms_guilds', { changes: [{ item: guild('g', group) }], removed: [] }).status).toBe(200);
    expect(send()).toBe(200);
    const seenBy = (email: string) => (api.sync(enter(email)).body as { collections: Record<string, unknown[]> }).collections.lms_mission_submissions.length;
    expect([seenBy('pedro.alves@escola.com'), seenBy('juliana.santos@escola.com')]).toEqual([1, 0]);
  });
});
