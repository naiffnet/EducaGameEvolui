import { DatabaseSync } from 'node:sqlite';
import type { DataStore, LoginFailure, SessionInfo } from './dataStore.ts';
import { DEFAULT_SCRYPT_COST, newSessionToken, protectHash, sha256, verifyProtected } from './passwords.ts';

/**
 * Banco do servidor (SQLite embutido no Node). Cada coleção é guardada como um documento JSON,
 * no mesmo formato que o app já usa; as senhas e as sessões ficam em tabelas separadas que nunca
 * vão para o navegador.
 */
export class Store implements DataStore {
  private db: DatabaseSync;
  /** Custo do scrypt (padrão do Node: 16384). Só os testes usam um valor menor. */
  private scryptCost: number;

  constructor(path: string, options: { scryptCost?: number } = {}) {
    this.scryptCost = options.scryptCost ?? DEFAULT_SCRYPT_COST;
    this.db = new DatabaseSync(path);
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS collections (key TEXT PRIMARY KEY, data TEXT NOT NULL, updated_at TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS secrets (user_id TEXT PRIMARY KEY, password TEXT NOT NULL, updated_at TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, impersonated_by TEXT, created_at TEXT NOT NULL, expires_at TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS login_failures (key TEXT PRIMARY KEY, count INTEGER NOT NULL, locked_until INTEGER NOT NULL);
    `);
  }

  get<T>(key: string): T | undefined {
    const row = this.db.prepare('SELECT data FROM collections WHERE key = ?').get(key) as { data: string } | undefined;
    return row ? (JSON.parse(row.data) as T) : undefined;
  }

  set(key: string, value: unknown) {
    this.db.prepare('INSERT INTO collections (key, data, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at')
      .run(key, JSON.stringify(value), new Date().toISOString());
  }

  keys(): string[] {
    return (this.db.prepare('SELECT key FROM collections').all() as { key: string }[]).map(r => r.key);
  }

  isEmpty(): boolean {
    return this.keys().length === 0;
  }

  /** Grava várias coleções de uma vez (tudo ou nada) */
  transaction(fn: () => void) {
    this.db.exec('BEGIN');
    try {
      fn();
      this.db.exec('COMMIT');
    } catch (e) {
      this.db.exec('ROLLBACK');
      throw e;
    }
  }

  // ── Senhas ──────────────────────────────────────────────────────────────
  /** Guarda o hash do app (SHA-256 com o e-mail) protegido com scrypt e sal aleatório */
  setPassword(userId: string, clientHash: string) {
    this.db.prepare('INSERT INTO secrets (user_id, password, updated_at) VALUES (?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET password = excluded.password, updated_at = excluded.updated_at')
      .run(userId, protectHash(clientHash, this.scryptCost), new Date().toISOString());
  }

  checkPassword(userId: string, clientHash: string): boolean {
    const row = this.db.prepare('SELECT password FROM secrets WHERE user_id = ?').get(userId) as { password: string } | undefined;
    return !!row && verifyProtected(row.password, clientHash);
  }

  hasPassword(userId: string): boolean {
    return !!this.db.prepare('SELECT 1 FROM secrets WHERE user_id = ?').get(userId);
  }

  deleteUserSecrets(userId: string) {
    this.db.prepare('DELETE FROM secrets WHERE user_id = ?').run(userId);
    this.db.prepare('DELETE FROM sessions WHERE user_id = ?').run(userId);
  }

  // ── Sessões ─────────────────────────────────────────────────────────────
  createSession(userId: string, hours: number, impersonatedBy?: string): string {
    const token = newSessionToken();
    const now = new Date();
    this.db.prepare('INSERT INTO sessions (token_hash, user_id, impersonated_by, created_at, expires_at) VALUES (?, ?, ?, ?, ?)')
      .run(sha256(token), userId, impersonatedBy ?? null, now.toISOString(), new Date(now.getTime() + hours * 3600_000).toISOString());
    return token;
  }

  sessionUser(token: string): SessionInfo | null {
    const row = this.db.prepare('SELECT user_id, impersonated_by, expires_at FROM sessions WHERE token_hash = ?').get(sha256(token)) as
      { user_id: string; impersonated_by: string | null; expires_at: string } | undefined;
    if (!row) return null;
    if (row.expires_at < new Date().toISOString()) {
      this.endSession(token);
      return null;
    }
    return { userId: row.user_id, impersonatedBy: row.impersonated_by };
  }

  endSession(token: string) {
    this.db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(sha256(token));
  }

  // ── Bloqueio de login ───────────────────────────────────────────────────
  getLoginFailure(key: string): LoginFailure | undefined {
    const row = this.db.prepare('SELECT count, locked_until FROM login_failures WHERE key = ?').get(key) as { count: number; locked_until: number } | undefined;
    return row ? { count: row.count, lockedUntil: row.locked_until } : undefined;
  }

  setLoginFailure(key: string, failure: LoginFailure) {
    this.db.prepare('INSERT INTO login_failures (key, count, locked_until) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET count = excluded.count, locked_until = excluded.locked_until')
      .run(key, failure.count, failure.lockedUntil);
  }

  clearLoginFailure(key: string) {
    this.db.prepare('DELETE FROM login_failures WHERE key = ?').run(key);
  }

  close() {
    this.db.close();
  }
}
