import { describe, it, expect, beforeEach } from 'vitest';
import { Store } from '../server/store.ts';
import { createApi } from '../server/api.ts';
import { seedDemo, seedAdmin, ensureMaster } from '../server/seed.ts';
import { hashPassword } from '../src/engine/AuthUtils';
import { MASTER_EMAIL, MASTER_USER, MASTER_USER_ID, SEED_DEMO_PASSWORD } from '../src/db/seedData';
import type { AttendanceCase, AttendanceRecord, AuditLog, DirectMessage, FamilySurveyResponse, GuardianLink, User } from '../src/types';

type Api = ReturnType<typeof createApi>;
let store: Store;
let api: Api;

const tokenFor = (email: string, password = SEED_DEMO_PASSWORD) => {
  const r = api.login(email, password, '127.0.0.1');
  expect(r.status, email).toBe(200);
  return (r.body as { token: string }).token;
};
const sync = (token: string) => (api.sync(token).body as { collections: Record<string, any> }).collections;

const ANA = 'user-student';
const PEDRO = 'user-student-pedro';

beforeEach(() => {
  store = new Store(':memory:', { scryptCost: 1024 });
  seedDemo(store);
  api = createApi(store);
});

describe('login no servidor', () => {
  it('confere a senha no servidor e nunca devolve hashes', () => {
    const t = tokenFor('carla.coordenacao@escola.com');
    const users: User[] = sync(t).lms_users;
    expect(users.length).toBeGreaterThan(3);
    expect(users.every(u => u.passwordHash === undefined)).toBe(true);
    expect(api.login('carla.coordenacao@escola.com', 'errada', '1').status).toBe(401);
    expect(api.login('ninguem@escola.com', 'x', '1').body).toEqual({ error: 'E-mail ou senha incorretos.' });
  });

  it('bloqueia depois de 5 tentativas erradas', () => {
    for (let i = 0; i < 5; i++) api.login('paulo.silva@escola.com', 'errada', '9.9.9.9');
    expect(api.login('paulo.silva@escola.com', SEED_DEMO_PASSWORD, '9.9.9.9').status).toBe(429);
    expect(api.login('paulo.silva@escola.com', SEED_DEMO_PASSWORD, '8.8.8.8').status).toBe(200);
  });

  it('sem sessão não há dados; sair encerra a sessão', () => {
    expect(api.sync(undefined).status).toBe(401);
    const t = tokenFor('paulo.silva@escola.com');
    api.logout(t);
    expect(api.sync(t).status).toBe(401);
  });

  it('escola nova começa só com a conta de administração', () => {
    const s = new Store(':memory:', { scryptCost: 1024 });
    seedAdmin(s, 'direcao@escola.gov.br', hashPassword('Senha-Forte-1', 'direcao@escola.gov.br'));
    const a = createApi(s);
    expect(a.login('direcao@escola.gov.br', 'Senha-Forte-1', '1').status).toBe(200);
  });
});

describe('o que cada perfil recebe', () => {
  it('o responsável vê o filho por completo, os outros alunos só pelo nome e herói', () => {
    const c = sync(tokenFor('paulo.silva@escola.com'));
    const links: GuardianLink[] = c.lms_guardian_links;
    const mine = new Set(links.map(l => l.studentUserId));
    expect(links.every(l => l.guardianUserId === 'user-guardian-paulo')).toBe(true);
    const attendance: AttendanceRecord[] = c.lms_attendance;
    expect(attendance.every(a => mine.has(a.studentId))).toBe(true);
    const juliana: User = c.lms_users.find((u: User) => u.email === '' && u.name.startsWith('Juliana'));
    expect(juliana).toBeDefined();
    expect(juliana.phoneNumber).toBeUndefined();
    expect(c.lms_attendance_cases).toBeUndefined();
  });

  it('o aluno não recebe a frequência dos colegas nem a busca ativa', () => {
    const c = sync(tokenFor('ana.silva@escola.com'));
    expect((c.lms_attendance as AttendanceRecord[]).every(a => a.studentId === ANA)).toBe(true);
    expect((c.lms_skill_assessments as { studentId: string }[]).every(a => a.studentId === ANA)).toBe(true);
    expect((c.lms_audit_logs as AuditLog[]).every(l => l.userId === ANA)).toBe(true);
  });

  it('mensagens só chegam a quem enviou ou recebeu', () => {
    const c = sync(tokenFor('ana.silva@escola.com'));
    expect((c.lms_direct_messages as DirectMessage[]).every(m => m.fromUserId === ANA || m.toUserId === ANA)).toBe(true);
  });
});

describe('gravações conferidas pelo servidor', () => {
  it('aluno não muda a própria turma nem a frequência', () => {
    const t = tokenFor('ana.silva@escola.com');
    const c = sync(t);
    const users: User[] = c.lms_users.map((u: User) => (u.id === ANA ? { ...u, schoolClass: '3ª Série A' } : u));
    expect(api.write(t, 'lms_users', users).status).toBe(403);
    expect(c.lms_attendance.length).toBeGreaterThan(0);
    const att: AttendanceRecord[] = c.lms_attendance.map((a: AttendanceRecord) => ({ ...a, present: !a.present }));
    expect(api.write(t, 'lms_attendance', att).status).toBe(403);
    // A recusa fica na auditoria
    const logs = store.get<AuditLog[]>('lms_audit_logs')!;
    expect(logs.some(l => l.action === 'Gravação Recusada' && l.userId === ANA)).toBe(true);
  });

  it('aluno grava o progresso do próprio herói', () => {
    const t = tokenFor('ana.silva@escola.com');
    const users: User[] = sync(t).lms_users;
    const next = users.map(u => (u.id === ANA ? { ...u, rpgCharacter: { ...u.rpgCharacter!, xp: u.rpgCharacter!.xp + 50 } } : u));
    expect(api.write(t, 'lms_users', next).status).toBe(200);
    expect(store.get<User[]>('lms_users')!.find(u => u.id === ANA)!.rpgCharacter!.xp).toBe(users.find(u => u.id === ANA)!.rpgCharacter!.xp + 50);
  });

  it('gravar a lista resumida de colegas não apaga os dados que o aluno não vê', () => {
    const t = tokenFor('ana.silva@escola.com');
    const users: User[] = sync(t).lms_users;
    expect(api.write(t, 'lms_users', users).status).toBe(200);
    const pedro = store.get<User[]>('lms_users')!.find(u => u.id === PEDRO)!;
    expect(pedro.email).toBe('pedro.alves@escola.com');
  });

  it('professor lança frequência e abre busca ativa; responsável não', () => {
    const prof = tokenFor('marcos.paulo@escola.com');
    const rec: AttendanceRecord = { id: 'a-new', studentId: PEDRO, schoolClass: '9º Ano A', date: '2026-12-07', present: false, xpGranted: false, recordedByInstructorId: 'user-instructor', recordedAt: '2026-12-07' };
    expect(api.write(prof, 'lms_attendance', [...sync(prof).lms_attendance, rec]).status).toBe(200);
    const kase = { id: 'k1', studentId: PEDRO, studentName: 'Pedro', status: 'OPEN', reason: 'faltas', openedAt: '2026-12-07', openedById: 'p', openedByName: 'P', actions: [] } as AttendanceCase;
    expect(api.write(prof, 'lms_attendance_cases', [kase]).status).toBe(200);
    const pai = tokenFor('paulo.silva@escola.com');
    expect(api.write(pai, 'lms_attendance_cases', [kase]).status).toBe(403);
  });

  it('diário do herói: só o aluno escreve, a equipe lê, colegas e família não', () => {
    const ana = tokenFor('ana.silva@escola.com');
    const page = { id: 'j1', studentId: ANA, relatedEntityId: 'm1', title: 'Missão', learned: 'Frações', wouldChange: '', createdAt: '2026-03-02T12:00:00.000Z' };
    expect(api.write(ana, 'lms_hero_journal', [page]).status).toBe(200);
    expect(api.write(ana, 'lms_hero_journal', [page, { ...page, id: 'j2', studentId: PEDRO }]).status).toBe(403);

    const prof = tokenFor('marcos.paulo@escola.com');
    expect(sync(prof).lms_hero_journal).toEqual([page]);
    expect(api.write(prof, 'lms_hero_journal', [{ ...page, learned: 'outra coisa' }]).status).toBe(403);
    expect(api.write(prof, 'lms_hero_journal', []).status).toBe(403);
    expect(sync(tokenFor('pedro.alves@escola.com')).lms_hero_journal).toEqual([]);
    expect(sync(tokenFor('paulo.silva@escola.com')).lms_hero_journal).toEqual([]);

    const coord = tokenFor('carla.coordenacao@escola.com');
    expect(api.write(coord, 'lms_users', (sync(coord).lms_users as User[]).filter(u => u.id !== ANA)).status).toBe(200);
    expect(store.get('lms_hero_journal')).toEqual([]);
  });

  it('responsável só dá o consentimento do próprio vínculo', () => {
    const t = tokenFor('paulo.silva@escola.com');
    const links: GuardianLink[] = sync(t).lms_guardian_links;
    const ok = links.map((l, i) => (i === 0 ? { ...l, privacyConsentAt: '2026-12-07T10:00:00Z' } : l));
    expect(api.write(t, 'lms_guardian_links', ok).status).toBe(200);
    const bad = links.map((l, i) => (i === 0 ? { ...l, studentUserId: 'user-student-juliana' } : l));
    expect(api.write(t, 'lms_guardian_links', bad).status).toBe(403);
  });

  it('a gestão vê as respostas da pesquisa sem saber quem respondeu', () => {
    const pai = tokenFor('paulo.silva@escola.com');
    const resp: FamilySurveyResponse = { id: 'r1', surveyId: 's1', guardianId: 'user-guardian-paulo', answers: { q1: 5 }, answeredAt: '2026-12-07' };
    expect(api.write(pai, 'lms_family_survey_responses', [resp]).status).toBe(200);
    const coord = sync(tokenFor('carla.coordenacao@escola.com'));
    expect(coord.lms_family_survey_responses).toEqual([{ ...resp, guardianId: '' }]);
    // Ninguém responde em nome de outro responsável
    expect(api.write(pai, 'lms_family_survey_responses', [resp, { ...resp, id: 'r2', guardianId: 'outro' }]).status).toBe(403);
  });

  it('módulos contratados: só o fornecedor (Manutenção) liga e desliga', () => {
    const coord = tokenFor('carla.coordenacao@escola.com');
    const cfg = sync(coord).lms_config;
    expect(api.write(coord, 'lms_config', { ...cfg, enabledModules: ['missions'] }).status).toBe(403);
    expect(api.write(coord, 'lms_config', { ...cfg, schoolCity: 'Guaíba / RS', studyGoal: { mode: 'BOTH', weeklyDays: 4 } }).status).toBe(200);
    const vendor = tokenFor('carlos.suporte@escola.com');
    const cfg2 = sync(vendor).lms_config;
    expect(api.write(vendor, 'lms_config', { ...cfg2, enabledModules: ['missions'] }).status).toBe(200);
    expect(api.write(vendor, 'lms_config', { ...cfg2, schoolCity: 'Outra' }).status).toBe(403);
  });

  it('auditoria não se apaga pelo app', () => {
    const admin = tokenFor('mariana.admin@escola.com');
    const before = store.get<AuditLog[]>('lms_audit_logs')!.length;
    expect(api.write(admin, 'lms_audit_logs', []).status).toBe(200);
    expect(store.get<AuditLog[]>('lms_audit_logs')!.length).toBe(before);
  });

  it('troca de senha: a própria pessoa ou a gestão; coordenação não mexe em administração', () => {
    const coord = tokenFor('carla.coordenacao@escola.com');
    const users: User[] = sync(coord).lms_users;
    const pai = users.find(u => u.email === 'paulo.silva@escola.com')!;
    const withPwd = users.map(u => (u.id === pai.id ? { ...u, passwordHash: hashPassword('Nova-Senha-9', pai.email) } : u));
    expect(api.write(coord, 'lms_users', withPwd).status).toBe(200);
    expect(api.login(pai.email, 'Nova-Senha-9', '2').status).toBe(200);
    expect(store.get<User[]>('lms_users')!.every(u => u.passwordHash === undefined)).toBe(true);

    const admin = users.find(u => u.role === 'ADMIN')!;
    const hack = users.map(u => (u.id === admin.id ? { ...u, passwordHash: hashPassword('x', admin.email) } : u));
    expect(api.write(coord, 'lms_users', hack).status).toBe(403);
  });

  it('excluir uma conta apaga também mensagens, vínculos e senha', () => {
    const coord = tokenFor('carla.coordenacao@escola.com');
    const users: User[] = sync(coord).lms_users;
    expect(api.write(coord, 'lms_users', users.filter(u => u.id !== 'user-guardian-paulo')).status).toBe(200);
    expect(store.get<GuardianLink[]>('lms_guardian_links')!.some(l => l.guardianUserId === 'user-guardian-paulo')).toBe(false);
    expect(store.get<DirectMessage[]>('lms_direct_messages')!.some(m => m.fromUserId === 'user-guardian-paulo' || m.toUserId === 'user-guardian-paulo')).toBe(false);
    expect(api.login('paulo.silva@escola.com', SEED_DEMO_PASSWORD, '3').status).toBe(401);
  });

  it('simular acesso: só a administração, com sessão própria e registro', () => {
    const coord = tokenFor('carla.coordenacao@escola.com');
    expect(api.impersonate(coord, ANA).status).toBe(403);
    const admin = tokenFor('mariana.admin@escola.com');
    const r = api.impersonate(admin, ANA);
    expect(r.status).toBe(200);
    const asAna = (r.body as { token: string }).token;
    expect((api.sync(asAna).body as { userId: string }).userId).toBe(ANA);
    expect(api.impersonate(asAna, PEDRO).status).toBe(403);
  });
});

describe('conta master', () => {
  // Senha só de teste: a senha real nunca fica no repositório
  const MASTER_TEST_PWD = 'Teste-Master-1';
  const masterToken = () => {
    store.setPassword(MASTER_USER_ID, hashPassword(MASTER_TEST_PWD, MASTER_EMAIL));
    return tokenFor('naiffnet', MASTER_TEST_PWD);
  };

  it('entra pelo nome de usuário, sem diferenciar maiúsculas', () => {
    masterToken();
    expect(api.login('NaiffNet', MASTER_TEST_PWD, '5').status).toBe(200);
    expect(api.login('naiffnet', 'errada', '5').status).toBe(401);
  });

  it('a senha guardada na semente é só um hash, nunca a senha', () => {
    expect(MASTER_USER.passwordHash).toMatch(/^[0-9a-f]{64}$/);
  });

  it('é invisível e intocável para a administração da escola', () => {
    const admin = tokenFor('mariana.admin@escola.com');
    const users: User[] = sync(admin).lms_users;
    expect(users.some(u => u.id === MASTER_USER_ID)).toBe(false);
    // Lista sem a master não a apaga (ela nem é vista)
    expect(api.write(admin, 'lms_users', users).status).toBe(200);
    expect(store.get<User[]>('lms_users')!.some(u => u.id === MASTER_USER_ID)).toBe(true);
    // Ninguém se promove a master, nem cria outra
    const promote = users.map(u => (u.role === 'ADMIN' ? { ...u, isMaster: true } : u));
    expect(api.write(admin, 'lms_users', promote).status).toBe(403);
    expect(api.write(admin, 'lms_users', [...users, { ...MASTER_USER, id: 'outra-master', passwordHash: undefined }]).status).toBe(403);
    // Nem troca a senha dela, nem entra nela pela simulação
    expect(api.write(admin, 'lms_users', [...users, { ...MASTER_USER, passwordHash: hashPassword('x', MASTER_EMAIL) }]).status).toBe(403);
    expect(api.impersonate(admin, MASTER_USER_ID).status).toBe(404);
    expect(api.login('naiffnet', 'x', '6').status).toBe(401);
  });

  it('governa tudo: vê todas as contas, mexe em administração e nos módulos do cliente', () => {
    const master = masterToken();
    const c = sync(master);
    expect((c.lms_users as User[]).length).toBe(store.get<User[]>('lms_users')!.length);
    const users: User[] = c.lms_users;
    const renamed = users.map(u => (u.id === 'user-admin' ? { ...u, name: 'Direção Nova' } : u));
    expect(api.write(master, 'lms_users', renamed).status).toBe(200);
    expect(api.write(master, 'lms_config', { ...c.lms_config, enabledModules: [], schoolName: 'Outra' }).status).toBe(200);
    expect(api.impersonate(master, ANA).status).toBe(200);
  });

  it('entra em todo banco, novo ou antigo, sem sobrescrever a senha que ela trocou', () => {
    const s = new Store(':memory:', { scryptCost: 1024 });
    seedAdmin(s, 'diretor@escola.com', hashPassword('Senha-Escola-1', 'diretor@escola.com'));
    expect(ensureMaster(s)).toBe(true);
    expect(s.get<User[]>('lms_users')!.map(u => u.id)).toEqual(['user-admin-inicial', MASTER_USER_ID]);
    expect(s.get<User[]>('lms_users')!.every(u => u.passwordHash === undefined)).toBe(true);
    s.setPassword(MASTER_USER_ID, hashPassword('Outra-1', MASTER_EMAIL));
    expect(ensureMaster(s)).toBe(false);
    expect(createApi(s).login('naiffnet', 'Outra-1', '7').status).toBe(200);
  });
});
