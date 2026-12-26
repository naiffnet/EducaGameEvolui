import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { createEdgeHandler } from '../server/edge.ts';
import { loadSnapshot, saveSnapshot, WriteConflict, type SqlClient } from '../server/postgres.ts';
import { ensureMaster, seedDemo } from '../server/seed.ts';
import { SEED_DEMO_PASSWORD } from '../src/db/seedData';
import type { AttendanceRecord, AuditLog, User } from '../src/types';

/**
 * A API rodando como na Edge Function do Supabase, sobre um Postgres de verdade (PGlite, em
 * memória), com as mesmas tabelas da migração em supabase/migrations.
 */
const MIGRATIONS_DIR = new URL('../supabase/migrations/', import.meta.url);
const MIGRATIONS = readdirSync(MIGRATIONS_DIR).filter(f => f.endsWith('.sql')).sort()
  .map(f => readFileSync(new URL(f, MIGRATIONS_DIR), 'utf8'));
const REPAIR = MIGRATIONS[1];
const ORIGIN = 'https://naiffnet.github.io';
const BASE = 'https://projeto.supabase.co/functions/v1/api';
const ANA = 'user-student';
const COST = 1024;

let db: PGlite;
let sql: SqlClient;
let handle: (req: Request) => Promise<Response>;

const pgliteClient = (q: Pick<PGlite, 'query'>): SqlClient => ({
  query: async <T>(text: string, params: unknown[] = []) => (await q.query(text, params)).rows as T[],
  transaction: <R>(fn: (tx: SqlClient) => Promise<R>) => db.transaction(tx => fn(pgliteClient(tx))),
});

const call = async (method: string, path: string, body?: unknown, token?: string, ip = '10.0.0.1') => {
  const res = await handle(new Request(`${BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Origin: ORIGIN,
      'x-forwarded-for': `${ip}, 172.16.0.1`,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  }));
  return { status: res.status, body: await res.json() as any, headers: res.headers };
};

const login = async (email: string, password = SEED_DEMO_PASSWORD) => {
  const r = await call('POST', '/login', { email, password });
  expect(r.status, email).toBe(200);
  return r.body.token as string;
};

// Criar o Postgres em memória leva vários segundos: é um só para o arquivo, esvaziado a cada teste
beforeAll(async () => {
  db = new PGlite();
  // Os papéis públicos do Supabase (a migração tira o acesso deles)
  await db.exec('create role anon; create role authenticated;');
  for (const m of MIGRATIONS) await db.exec(m);
  sql = pgliteClient(db);
}, 60_000);

afterAll(() => db?.close());

beforeEach(async () => {
  await db.exec('reset role; truncate public.collections, public.secrets, public.sessions, public.login_failures;');
  const store = await loadSnapshot(sql, { scryptCost: COST });
  seedDemo(store);
  ensureMaster(store);
  await saveSnapshot(sql, store);
  handle = createEdgeHandler({ sql, allowedOrigins: [ORIGIN], scryptCost: COST });
});

describe('API no Supabase (Postgres)', () => {
  it('entra, recebe só o que pode ver e nunca recebe senhas', async () => {
    const t = await login('ana.silva@escola.com');
    const r = await call('GET', '/sync', undefined, t);
    expect(r.status).toBe(200);
    const c = r.body.collections;
    expect((c.lms_attendance as AttendanceRecord[]).every(a => a.studentId === ANA)).toBe(true);
    expect((c.lms_users as User[]).every(u => u.passwordHash === undefined)).toBe(true);
    expect(c.lms_attendance_cases).toBeUndefined();
  });

  it('guarda as senhas só com scrypt, fora dos documentos', async () => {
    const rows = await sql.query<{ password: string }>('select password from public.secrets');
    expect(rows.length).toBeGreaterThan(3);
    expect(rows.every(r => r.password.startsWith('scrypt$'))).toBe(true);
    const users = await sql.query<{ data: string }>("select data::text as data from public.collections where key = 'lms_users'");
    expect(users[0].data).not.toContain('passwordHash');
  });

  it('o bloqueio de login vale entre requisições (fica no banco)', async () => {
    for (let i = 0; i < 5; i++) expect((await call('POST', '/login', { email: 'paulo.silva@escola.com', password: 'errada' }, undefined, '9.9.9.9')).status).toBe(401);
    expect((await call('POST', '/login', { email: 'paulo.silva@escola.com', password: SEED_DEMO_PASSWORD }, undefined, '9.9.9.9')).status).toBe(429);
    expect((await call('POST', '/login', { email: 'paulo.silva@escola.com', password: SEED_DEMO_PASSWORD }, undefined, '8.8.8.8')).status).toBe(200);
  });

  it('a conta master entra pelo nome de usuário', async () => {
    // A senha real da master não fica no repositório: troca o hash por um de teste
    const store = await loadSnapshot(sql, { scryptCost: COST });
    store.setPassword('user-master', (await import('../src/engine/AuthUtils')).hashPassword('Teste-Master-1', 'naiffnet@educagame.local'));
    await saveSnapshot(sql, store);
    const r = await call('POST', '/login', { email: 'NaiffNet', password: 'Teste-Master-1' });
    expect(r.status).toBe(200);
  });

  it('recusa a gravação proibida e registra a recusa na auditoria', async () => {
    const t = await login('ana.silva@escola.com');
    const c = (await call('GET', '/sync', undefined, t)).body.collections;
    const users = (c.lms_users as User[]).map(u => (u.id === ANA ? { ...u, schoolClass: '3ª Série A' } : u));
    expect((await call('PUT', '/collections/lms_users', users, t)).status).toBe(403);
    const after = await loadSnapshot(sql);
    expect(after.get<User[]>('lms_users')!.find(u => u.id === ANA)!.schoolClass).not.toBe('3ª Série A');
    expect(after.get<AuditLog[]>('lms_audit_logs')!.some(l => l.action === 'Gravação Recusada' && l.userId === ANA)).toBe(true);
  });

  it('grava o que a regra permite', async () => {
    const t = await login('ana.silva@escola.com');
    const users: User[] = (await call('GET', '/sync', undefined, t)).body.collections.lms_users;
    const xp = users.find(u => u.id === ANA)!.rpgCharacter!.xp;
    const next = users.map(u => (u.id === ANA ? { ...u, rpgCharacter: { ...u.rpgCharacter!, xp: xp + 50 } } : u));
    expect((await call('PUT', '/collections/lms_users', next, t)).status).toBe(200);
    const after = await loadSnapshot(sql);
    expect(after.get<User[]>('lms_users')!.find(u => u.id === ANA)!.rpgCharacter!.xp).toBe(xp + 50);
    // Os colegas que a Ana vê só pelo nome continuam completos no banco
    expect(after.get<User[]>('lms_users')!.find(u => u.id === 'user-student-pedro')!.email).toBe('pedro.alves@escola.com');
  });

  it('sair encerra a sessão; excluir a conta apaga senha e sessões', async () => {
    const t = await login('paulo.silva@escola.com');
    await call('POST', '/logout', undefined, t);
    expect((await call('GET', '/sync', undefined, t)).status).toBe(401);

    const admin = await login('mariana.admin@escola.com');
    const paulo = await login('paulo.silva@escola.com');
    const users: User[] = (await call('GET', '/sync', undefined, admin)).body.collections.lms_users;
    const r = await call('PUT', '/collections/lms_users', users.filter(u => u.id !== 'user-guardian-paulo'), admin);
    expect(r.status).toBe(200);
    expect(await sql.query("select 1 from public.secrets where user_id = 'user-guardian-paulo'")).toHaveLength(0);
    expect((await call('GET', '/sync', undefined, paulo)).status).toBe(401);
  });

  it('duas gravações da mesma coleção ao mesmo tempo não se sobrescrevem', async () => {
    const a = await loadSnapshot(sql);
    const b = await loadSnapshot(sql);
    a.set('lms_config', { ...a.get<object>('lms_config'), schoolName: 'A' });
    b.set('lms_config', { ...b.get<object>('lms_config'), schoolName: 'B' });
    await saveSnapshot(sql, a);
    await expect(saveSnapshot(sql, b)).rejects.toBeInstanceOf(WriteConflict);
    expect((await loadSnapshot(sql)).get<{ schoolName: string }>('lms_config')!.schoolName).toBe('A');
  });

  it('aceita o caminho da função e responde ao CORS só para o site autorizado', async () => {
    expect((await call('GET', '/health')).body).toEqual({ ok: true });
    const pre = await handle(new Request(`${BASE}/login`, { method: 'OPTIONS', headers: { Origin: ORIGIN } }));
    expect(pre.status).toBe(204);
    expect(pre.headers.get('Access-Control-Allow-Origin')).toBe(ORIGIN);
    const other = await handle(new Request('https://x.supabase.co/api/health', { headers: { Origin: 'https://site-estranho.com' } }));
    expect(other.status).toBe(200);
    expect(other.headers.get('Access-Control-Allow-Origin')).toBeNull();
    expect((await call('GET', '/nada')).status).toBe(404);
  });

  it('o navegador não lê as tabelas direto pela API pública do Supabase', async () => {
    await db.exec('set role anon');
    await expect(db.query('select * from public.collections')).rejects.toThrow(/permission denied/);
    await expect(db.query('select * from public.secrets')).rejects.toThrow(/permission denied/);
    await db.exec('reset role');
  });

  it('grava documentos como lista/objeto e a migração conserta os que ficaram como texto', async () => {
    const t = await login('ana.silva@escola.com');
    expect((await call('GET', '/sync', undefined, t)).status).toBe(200);
    const types = await sql.query<{ t: string }>("select jsonb_typeof(data) as t from public.collections where key = 'lms_audit_logs'");
    expect(types[0].t).toBe('array');
    // Como gravava a primeira versão da função no Supabase: o documento virava uma string JSON
    await db.query("update public.collections set data = to_jsonb(data::text) where key = 'lms_audit_logs'");
    await db.exec(REPAIR);
    const fixed = await sql.query<{ t: string }>("select jsonb_typeof(data) as t from public.collections where key = 'lms_audit_logs'");
    expect(fixed[0].t).toBe('array');
    expect((await call('POST', '/login', { email: 'ana.silva@escola.com', password: 'errada' })).status).toBe(401);
  });

  it('banco vazio avisa como carregar', async () => {
    await db.exec('delete from public.collections');
    const r = await call('GET', '/sync', undefined, 'x');
    expect(r.status).toBe(503);
  });
});
