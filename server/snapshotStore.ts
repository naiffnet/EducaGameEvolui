import type { DataStore, LoginFailure, SessionInfo } from './dataStore.ts';
import { DEFAULT_SCRYPT_COST, newSessionToken, protectHash, sha256, verifyProtected } from './passwords.ts';

export interface LoadedSession {
  userId: string;
  impersonatedBy: string | null;
  /** ISO 8601 */
  expiresAt: string;
}

export interface SnapshotInput {
  /** Coleções com a versão lida do banco (para detectar gravação simultânea) */
  collections: Map<string, { data: unknown; version: number }>;
  /** Senhas protegidas carregadas (só as necessárias: no login, todas) */
  secrets: Map<string, string>;
  /** Sessões carregadas, pela hash do token */
  sessions: Map<string, LoadedSession>;
  /** Erros de login carregados */
  loginFailures: Map<string, LoginFailure>;
}

/** O que mudou durante a requisição e precisa ser gravado no banco */
export interface SnapshotChanges {
  collections: { key: string; data: unknown; expectedVersion: number | null }[];
  secretUpserts: { userId: string; password: string }[];
  /** Contas excluídas: apagar senha e todas as sessões */
  deletedUsers: string[];
  sessionInserts: { tokenHash: string; userId: string; impersonatedBy: string | null; createdAt: string; expiresAt: string }[];
  sessionDeletes: string[];
  failureUpserts: { key: string; count: number; lockedUntil: number }[];
  failureDeletes: string[];
}

interface State {
  collections: Map<string, { data: unknown; version: number | null }>;
  dirty: Set<string>;
  secrets: Map<string, string>;
  secretUpserts: Map<string, string>;
  deletedUsers: Set<string>;
  sessions: Map<string, LoadedSession>;
  sessionInserts: Map<string, { userId: string; impersonatedBy: string | null; createdAt: string; expiresAt: string }>;
  sessionDeletes: Set<string>;
  failures: Map<string, LoginFailure>;
  failureUpserts: Set<string>;
  failureDeletes: Set<string>;
}

const copyState = (s: State): State => ({
  collections: new Map(s.collections),
  dirty: new Set(s.dirty),
  secrets: new Map(s.secrets),
  secretUpserts: new Map(s.secretUpserts),
  deletedUsers: new Set(s.deletedUsers),
  sessions: new Map(s.sessions),
  sessionInserts: new Map(s.sessionInserts),
  sessionDeletes: new Set(s.sessionDeletes),
  failures: new Map(s.failures),
  failureUpserts: new Set(s.failureUpserts),
  failureDeletes: new Set(s.failureDeletes),
});

/**
 * Banco de uma requisição, em memória: carregado do Postgres antes (server/postgres.ts), usado
 * pela API como se fosse o SQLite (síncrono) e gravado no fim, de uma vez. Assim a mesma API e as
 * mesmas regras rodam no servidor da escola e na função do Supabase.
 *
 * get() devolve uma cópia, como o SQLite (que lê o JSON de novo a cada vez): quem altera o objeto
 * lido não muda o banco sem chamar set().
 */
export class SnapshotStore implements DataStore {
  private s: State;
  private scryptCost: number;
  private now: () => Date;

  constructor(input: SnapshotInput, options: { scryptCost?: number; now?: () => Date } = {}) {
    this.scryptCost = options.scryptCost ?? DEFAULT_SCRYPT_COST;
    this.now = options.now ?? (() => new Date());
    this.s = {
      collections: new Map([...input.collections].map(([k, v]) => [k, { data: v.data, version: v.version }])),
      dirty: new Set(),
      secrets: new Map(input.secrets),
      secretUpserts: new Map(),
      deletedUsers: new Set(),
      sessions: new Map(input.sessions),
      sessionInserts: new Map(),
      sessionDeletes: new Set(),
      failures: new Map(input.loginFailures),
      failureUpserts: new Set(),
      failureDeletes: new Set(),
    };
  }

  get<T>(key: string): T | undefined {
    const entry = this.s.collections.get(key);
    return entry ? (structuredClone(entry.data) as T) : undefined;
  }

  set(key: string, value: unknown) {
    const previous = this.s.collections.get(key);
    this.s.collections.set(key, { data: structuredClone(value), version: previous ? previous.version : null });
    this.s.dirty.add(key);
  }

  keys(): string[] {
    return [...this.s.collections.keys()];
  }

  isEmpty(): boolean {
    return this.s.collections.size === 0;
  }

  transaction(fn: () => void) {
    const before = copyState(this.s);
    try {
      fn();
    } catch (e) {
      this.s = before;
      throw e;
    }
  }

  // ── Senhas ──────────────────────────────────────────────────────────────
  setPassword(userId: string, clientHash: string) {
    const stored = protectHash(clientHash, this.scryptCost);
    this.s.secrets.set(userId, stored);
    this.s.secretUpserts.set(userId, stored);
    this.s.deletedUsers.delete(userId);
  }

  checkPassword(userId: string, clientHash: string): boolean {
    const stored = this.s.secrets.get(userId);
    return !!stored && verifyProtected(stored, clientHash);
  }

  hasPassword(userId: string): boolean {
    return this.s.secrets.has(userId);
  }

  deleteUserSecrets(userId: string) {
    this.s.secrets.delete(userId);
    this.s.secretUpserts.delete(userId);
    this.s.deletedUsers.add(userId);
    for (const [hash, session] of this.s.sessions) if (session.userId === userId) this.s.sessions.delete(hash);
    for (const [hash, session] of this.s.sessionInserts) if (session.userId === userId) this.s.sessionInserts.delete(hash);
  }

  // ── Sessões ─────────────────────────────────────────────────────────────
  createSession(userId: string, hours: number, impersonatedBy?: string): string {
    const token = newSessionToken();
    const now = this.now();
    const row = {
      userId, impersonatedBy: impersonatedBy ?? null,
      createdAt: now.toISOString(), expiresAt: new Date(now.getTime() + hours * 3600_000).toISOString(),
    };
    const hash = sha256(token);
    this.s.sessions.set(hash, row);
    this.s.sessionInserts.set(hash, row);
    return token;
  }

  sessionUser(token: string): SessionInfo | null {
    const session = this.s.sessions.get(sha256(token));
    if (!session) return null;
    if (session.expiresAt < this.now().toISOString()) {
      this.endSession(token);
      return null;
    }
    return { userId: session.userId, impersonatedBy: session.impersonatedBy };
  }

  endSession(token: string) {
    const hash = sha256(token);
    this.s.sessions.delete(hash);
    if (this.s.sessionInserts.has(hash)) this.s.sessionInserts.delete(hash);
    else this.s.sessionDeletes.add(hash);
  }

  // ── Bloqueio de login ───────────────────────────────────────────────────
  getLoginFailure(key: string): LoginFailure | undefined {
    const f = this.s.failures.get(key);
    return f ? { ...f } : undefined;
  }

  setLoginFailure(key: string, failure: LoginFailure) {
    this.s.failures.set(key, { ...failure });
    this.s.failureUpserts.add(key);
    this.s.failureDeletes.delete(key);
  }

  clearLoginFailure(key: string) {
    if (!this.s.failures.has(key)) return;
    this.s.failures.delete(key);
    this.s.failureUpserts.delete(key);
    this.s.failureDeletes.add(key);
  }

  /** Tudo o que precisa ir para o banco */
  changes(): SnapshotChanges {
    const s = this.s;
    return {
      collections: [...s.dirty].map(key => {
        const entry = s.collections.get(key)!;
        return { key, data: entry.data, expectedVersion: entry.version };
      }),
      secretUpserts: [...s.secretUpserts].map(([userId, password]) => ({ userId, password })),
      deletedUsers: [...s.deletedUsers],
      sessionInserts: [...s.sessionInserts].map(([tokenHash, r]) => ({ tokenHash, ...r })),
      sessionDeletes: [...s.sessionDeletes],
      failureUpserts: [...s.failureUpserts].map(key => ({ key, ...s.failures.get(key)! })),
      failureDeletes: [...s.failureDeletes],
    };
  }
}
