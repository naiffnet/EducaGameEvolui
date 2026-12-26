import { beforeEach, describe, expect, it } from 'vitest';
import { Store } from '../server/store.ts';
import { createApi } from '../server/api.ts';
import { seedDemo } from '../server/seed.ts';
import { SEED_DEMO_PASSWORD } from '../src/db/seedData';
import { currentLeaders, settleElections, termEnd } from '../src/engine/ClassElection';
import type { ClassElection, ElectionBallot, User } from '../src/types';
import { makeStudent } from './fixtures';

const NOW = new Date('2026-05-05T12:00:00Z');
const election = (extra: Partial<ClassElection> = {}): ClassElection => ({
  id: 'e', schoolClass: '9º Ano A', status: 'COUNTING', round: 1, candidates: ['a', 'b', 'c'].map(id => ({ id, proposal: 'x' })),
  termEndsOn: '2026-12-31', createdBy: 'p', createdAt: NOW.toISOString(), ...extra,
});
const klass = Array.from({ length: 12 }, (_, i) => makeStudent({ id: `v${i}`, schoolClass: '9º Ano A' }));
const votes = (choices: string, round = 1): ElectionBallot[] => [...choices].map((c, i) => ({ id: `e:${round}:v${i}`, electionId: 'e', studentId: `v${i}`, choice: c }));
const run = (e: ClassElection, ballots: ElectionBallot[], random = () => 0.5) => settleElections([e], ballots, klass, NOW, random);

describe('Contagem', () => {
  it('o mais votado é líder, o segundo é vice, e nenhum voto fica guardado', () => {
    const { elections: [e], ballots } = run(election(), votes('aaabbc'));
    expect(e).toMatchObject({ status: 'CLOSED', result: { leaderId: 'a', viceId: 'b' } });
    expect(ballots).toEqual([]);
    expect(JSON.stringify(e)).not.toMatch(/paper|votes/);
  });

  it('empate no topo ou na vice leva a segundo turno; novo empate, a sorteio', () => {
    expect(run(election(), votes('aabbc')).elections[0]).toMatchObject({ status: 'VOTING', round: 2, finalists: ['a', 'b'] });
    const vice = run(election(), votes('aaabbcc')).elections[0];
    expect(vice).toMatchObject({ status: 'VOTING', round: 2, finalists: ['b', 'c'], result: { leaderId: 'a' } });
    expect(run({ ...vice, status: 'COUNTING' }, votes('bcc', 2)).elections[0].result).toEqual({ leaderId: 'a', viceId: 'c' });
    const draws = [0.9, 0.1];
    expect(run({ ...vice, status: 'COUNTING' }, votes('bc', 2), () => draws.shift()!).elections[0].result).toEqual({ leaderId: 'a', viceId: 'c', byDraw: true });
  });

  it('candidatura única: sim ou não', () => {
    const single = election({ candidates: [{ id: 'a', proposal: 'x' }] });
    const answer = (yes: number, no: number) => run({ ...single, paper: { YES: yes, NO: no } }, []).elections[0].result;
    expect(answer(3, 1)).toEqual({ leaderId: 'a' });
    expect(answer(2, 2)).toEqual({});
  });

  it('soma o papel, mas não aceita mais votos do que alunos; sem votos, continua aberta', () => {
    expect(run(election({ paper: { b: 5, a: 1, c: 1 } }), votes('aab')).elections[0].result).toEqual({ leaderId: 'b', viceId: 'a' });
    expect(run(election({ paper: { b: 50 } }), votes('aab')).elections[0]).toMatchObject({ status: 'VOTING', round: 1 });
    expect(run(election(), []).elections[0].status).toBe('VOTING');
  });

  it('o mandato acaba na data escolhida pela gestão', () => {
    expect([termEnd('YEAR', NOW), termEnd('YEAR', new Date('2026-12-26T12:00:00Z')), termEnd('SEMESTER', NOW), termEnd('BIMESTER', new Date('2026-12-31T12:00:00Z'))])
      .toEqual(['2026-12-31', '2027-12-31', '2026-11-05', '2027-02-28']);
    const closed = election({ status: 'CLOSED', result: { leaderId: 'a' }, termEndsOn: '2026-05-05' });
    expect(currentLeaders([closed], '9º Ano A', NOW)).toBe(closed);
    expect(currentLeaders([closed], '9º Ano A', new Date('2026-05-06T12:00:00Z'))).toBeUndefined();
  });
});

describe('Eleição no servidor', () => {
  const ANA = 'user-student', PEDRO = 'user-student-pedro';
  let store: Store;
  let api: ReturnType<typeof createApi>;
  let ana: string, pedro: string, prof: string;
  const enter = (name: string) => (api.login(`${name}@escola.com`, SEED_DEMO_PASSWORD, '1').body as { token: string }).token;
  const send = (token: string, key: string, item: object, base?: object) => api.write(token, key, { changes: [{ item, base }], removed: [] }).status;
  const see = (token: string, key: string) => (api.sync(token).body as { collections: Record<string, any[]> }).collections[key] ?? [];
  const saved = () => store.get<ClassElection[]>('lms_class_elections')![0];
  const candidacy = election({ status: 'CANDIDACY', candidates: [] });
  const vote = (studentId: string, choice: string) => ({ id: `e:${saved().round}:${studentId}`, electionId: 'e', studentId, choice });

  beforeEach(() => {
    store = new Store(':memory:', { scryptCost: 1024 });
    seedDemo(store);
    api = createApi(store);
    store.set('lms_users', store.get<User[]>('lms_users')!.map(u => (u.role === 'STUDENT' ? { ...u, schoolClass: u.id === ANA || u.id === PEDRO ? '9º Ano A' : '9º Ano B' } : u)));
    [ana, pedro, prof] = ['ana.silva', 'pedro.alves', 'marcos.paulo'].map(enter);
    expect(send(prof, 'lms_class_elections', candidacy)).toBe(200);
  });
  const openVoting = () => {
    for (const [token, id] of [[ana, ANA], [pedro, PEDRO]]) {
      const now = saved();
      expect(send(token, 'lms_class_elections', { ...now, candidates: [...now.candidates, { id, proposal: 'Ajudar' }] }, now)).toBe(200);
    }
    expect(send(prof, 'lms_class_elections', { ...saved(), status: 'VOTING' }, saved())).toBe(200);
  };

  it('cada aluno só mexe na própria candidatura, e ninguém declara o vencedor', () => {
    expect(send(ana, 'lms_class_elections', { ...candidacy, candidates: [{ id: PEDRO, proposal: 'x' }] }, candidacy)).toBe(403);
    expect(send(ana, 'lms_class_elections', { ...candidacy, status: 'VOTING' }, candidacy)).toBe(403);
    openVoting();
    expect(send(prof, 'lms_class_elections', { ...saved(), status: 'CLOSED', result: { leaderId: ANA } }, saved())).toBe(403);
    expect(see(enter('juliana.santos'), 'lms_class_elections')).toEqual([]);
  });

  it('um voto por aluno, secreto até para a equipe, contado no servidor e apagado', () => {
    openVoting();
    expect(send(ana, 'lms_election_ballots', vote(PEDRO, PEDRO))).toBe(403);
    expect(send(ana, 'lms_election_ballots', vote(ANA, 'inventado'))).toBe(403);
    expect(send(enter('juliana.santos'), 'lms_election_ballots', vote('user-student-juliana', ANA))).toBe(403);
    expect(send(ana, 'lms_election_ballots', vote(ANA, PEDRO))).toBe(200);
    expect(send(ana, 'lms_election_ballots', vote(ANA, ANA))).toBe(403);
    expect(see(prof, 'lms_election_ballots')).toEqual([{ ...vote(ANA, ''), choice: '' }]);
    expect(see(pedro, 'lms_election_ballots')).toEqual([]);
    expect(send(prof, 'lms_class_elections', { ...saved(), status: 'COUNTING', paper: { [PEDRO]: 1 } }, saved())).toBe(200);
    expect(saved()).toMatchObject({ status: 'CLOSED', result: { leaderId: PEDRO, viceId: ANA } });
    expect(saved().paper).toBeUndefined();
    expect(store.get('lms_election_ballots')).toEqual([]);
    expect(send(prof, 'lms_class_elections', { ...saved(), result: { leaderId: ANA } }, saved())).toBe(403);
  });

  it('a administração não vota ao simular o acesso, e conta excluída sai do cargo', () => {
    openVoting();
    const admin = enter('mariana.admin');
    const asAna = (api.impersonate(admin, ANA).body as { token: string }).token;
    expect(send(asAna, 'lms_election_ballots', vote(ANA, ANA))).toBe(403);
    send(prof, 'lms_class_elections', { ...saved(), status: 'COUNTING', paper: { [PEDRO]: 2 } }, saved());
    api.write(admin, 'lms_users', { changes: [], removed: [PEDRO] });
    expect(JSON.stringify(saved())).not.toContain(PEDRO);
  });
});
