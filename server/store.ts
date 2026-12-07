import { DatabaseSync } from 'node:sqlite';
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

/**
 * Banco do servidor (SQLite embutido no Node). Cada coleção é guardada como um documento JSON,
 * no mesmo formato que o app já usa; as senhas e as sessões ficam em tabelas separadas que nunca
 * vão para o navegador.
 */
export class Store {
  private db: DatabaseSync;
  /** Custo do scrypt (padrão do Node: 16384). Só os testes usam um valor menor. */
  private scryptCost: number;

  constructor(path: string, options: { scryptCost?: number } = {}) {
    this.scryptCost = options.scryptCost ?? 16384;
    this.db = new DatabaseSync(path);
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS collections (key TEXT PRIMARY KEY, data TEXT NOT NULL, updated_at TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS secrets (user_id TEXT PRIMARY KEY, password TEXT NOT NULL, updated_at TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, impersonated_by TEXT, created_at TEXT NOT NULL, expires_at TEXT NOT NULL);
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
    const token = randomBytes(32).toString('hex');
    const now = new Date();
    this.db.prepare('INSERT INTO sessions (token_hash, user_id, impersonated_by, created_at, expires_at) VALUES (?, ?, ?, ?, ?)')
      .run(sha256(token), userId, impersonatedBy ?? null, now.toISOString(), new Date(now.getTime() + hours * 3600_000).toISOString());
    return token;
  }

  sessionUser(token: string): { userId: string; impersonatedBy: string | null } | null {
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

  close() {
    this.db.close();
  }
}

const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

function protectHash(clientHash: string, cost: number): string {
  const salt = randomBytes(16);
  return `scrypt$${cost}$${salt.toString('hex')}$${scryptSync(clientHash, salt, 32, { N: cost }).toString('hex')}`;
}

function verifyProtected(stored: string, clientHash: string): boolean {
  const [scheme, costText, saltHex, keyHex] = stored.split('$');
  const cost = Number(costText);
  if (scheme !== 'scrypt' || !Number.isInteger(cost) || !saltHex || !keyHex) return false;
  const expected = Buffer.from(keyHex, 'hex');
  const actual = scryptSync(clientHash, Buffer.from(saltHex, 'hex'), expected.length, { N: cost });
  return timingSafeEqual(expected, actual);
}
