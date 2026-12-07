import { SnapshotStore, type LoadedSession } from './snapshotStore.ts';
import type { LoginFailure } from './dataStore.ts';
import { sha256 } from './passwords.ts';

/**
 * Ligação da API com o Postgres (Supabase). A API é síncrona: cada requisição carrega o que precisa
 * num SnapshotStore, roda e grava as mudanças numa transação só.
 *
 * SqlClient é o mínimo de um driver Postgres; há adaptadores para o "postgres" (porsager, usado na
 * função do Supabase e no script de carga) e para o PGlite (testes).
 */
export interface SqlClient {
  query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<T[]>;
  transaction<R>(fn: (tx: SqlClient) => Promise<R>): Promise<R>;
}

/** Outra gravação mudou a mesma coleção entre a leitura e a gravação: rode a requisição de novo */
export class WriteConflict extends Error {
  constructor(key: string) {
    super(`Conflito de gravação em ${key}`);
    this.name = 'WriteConflict';
  }
}

export interface LoadOptions {
  /** Token da sessão (cabeçalho Authorization) */
  token?: string;
  /** No login: carrega todas as senhas (uma linha por conta) */
  allSecrets?: boolean;
  /** No login: erro de login desta chave (e-mail + IP) */
  loginFailureKey?: string;
  scryptCost?: number;
  now?: () => Date;
}

export async function loadSnapshot(sql: SqlClient, options: LoadOptions = {}): Promise<SnapshotStore> {
  const collections = new Map<string, { data: unknown; version: number }>();
  for (const row of await sql.query<{ key: string; data: string; version: number | string }>('select key, data::text as data, version from public.collections')) {
    collections.set(row.key, { data: JSON.parse(row.data), version: Number(row.version) });
  }

  const secrets = new Map<string, string>();
  if (options.allSecrets) {
    for (const row of await sql.query<{ user_id: string; password: string }>('select user_id, password from public.secrets')) secrets.set(row.user_id, row.password);
  }

  const sessions = new Map<string, LoadedSession>();
  if (options.token) {
    const hash = sha256(options.token);
    const rows = await sql.query<{ user_id: string; impersonated_by: string | null; expires_at: string }>(
      'select user_id, impersonated_by, expires_at from public.sessions where token_hash = $1', [hash]);
    if (rows[0]) sessions.set(hash, { userId: rows[0].user_id, impersonatedBy: rows[0].impersonated_by, expiresAt: rows[0].expires_at });
  }

  const loginFailures = new Map<string, LoginFailure>();
  if (options.loginFailureKey) {
    const rows = await sql.query<{ count: number | string; locked_until: number | string }>(
      'select count, locked_until from public.login_failures where key = $1', [options.loginFailureKey]);
    if (rows[0]) loginFailures.set(options.loginFailureKey, { count: Number(rows[0].count), lockedUntil: Number(rows[0].locked_until) });
  }

  return new SnapshotStore({ collections, secrets, sessions, loginFailures }, { scryptCost: options.scryptCost, now: options.now });
}

/** Grava as mudanças da requisição numa transação. Lança WriteConflict se outra gravação chegou antes. */
export async function saveSnapshot(sql: SqlClient, store: SnapshotStore): Promise<void> {
  const c = store.changes();
  const nothing = !c.collections.length && !c.secretUpserts.length && !c.deletedUsers.length && !c.sessionInserts.length
    && !c.sessionDeletes.length && !c.failureUpserts.length && !c.failureDeletes.length;
  if (nothing) return;

  await sql.transaction(async tx => {
    // O documento vai como texto ($2::text::jsonb): o driver "postgres" transformaria um parâmetro
    // jsonb de novo em JSON, gravando o documento inteiro como uma string.
    for (const col of c.collections) {
      const json = JSON.stringify(col.data);
      const rows = col.expectedVersion === null
        ? await tx.query('insert into public.collections (key, data) values ($1, $2::text::jsonb) on conflict (key) do nothing returning key', [col.key, json])
        : await tx.query('update public.collections set data = $2::text::jsonb, version = version + 1, updated_at = now() where key = $1 and version = $3 returning key', [col.key, json, col.expectedVersion]);
      if (!rows.length) throw new WriteConflict(col.key);
    }
    if (c.deletedUsers.length) {
      await tx.query('delete from public.secrets where user_id = any($1::text[])', [c.deletedUsers]);
      await tx.query('delete from public.sessions where user_id = any($1::text[])', [c.deletedUsers]);
    }
    for (const s of c.secretUpserts) {
      await tx.query('insert into public.secrets (user_id, password, updated_at) values ($1, $2, now()) on conflict (user_id) do update set password = excluded.password, updated_at = excluded.updated_at', [s.userId, s.password]);
    }
    if (c.sessionDeletes.length) await tx.query('delete from public.sessions where token_hash = any($1::text[])', [c.sessionDeletes]);
    for (const s of c.sessionInserts) {
      await tx.query('insert into public.sessions (token_hash, user_id, impersonated_by, created_at, expires_at) values ($1, $2, $3, $4, $5)', [s.tokenHash, s.userId, s.impersonatedBy, s.createdAt, s.expiresAt]);
    }
    if (c.failureDeletes.length) await tx.query('delete from public.login_failures where key = any($1::text[])', [c.failureDeletes]);
    for (const f of c.failureUpserts) {
      await tx.query('insert into public.login_failures (key, count, locked_until) values ($1, $2, $3) on conflict (key) do update set count = excluded.count, locked_until = excluded.locked_until', [f.key, f.count, f.lockedUntil]);
    }
  });
}

/** Sessões vencidas não servem para nada: limpa de vez em quando */
export async function deleteExpiredSessions(sql: SqlClient, now: Date = new Date()): Promise<void> {
  await sql.query('delete from public.sessions where expires_at < $1', [now.toISOString()]);
}

// ── Adaptadores ────────────────────────────────────────────────────────────

/** Forma mínima do driver "postgres" (porsager) que usamos */
export interface PostgresJs {
  unsafe(query: string, params?: unknown[]): Promise<unknown>;
  begin<R>(fn: (tx: { unsafe(query: string, params?: unknown[]): Promise<unknown> }) => Promise<R>): Promise<unknown>;
}

export function postgresJsClient(sql: PostgresJs): SqlClient {
  const wrap = (run: (q: string, p?: unknown[]) => Promise<unknown>): SqlClient => ({
    query: async <T>(text: string, params: unknown[] = []) => (await run(text, params)) as T[],
    transaction: async <R>(fn: (tx: SqlClient) => Promise<R>) =>
      (await sql.begin(tx => fn(wrap((q, p) => tx.unsafe(q, p))))) as R,
  });
  return wrap((q, p) => sql.unsafe(q, p));
}
