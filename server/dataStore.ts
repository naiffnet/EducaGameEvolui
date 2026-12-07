/**
 * O que a API (server/api.ts) precisa de um banco. Duas implementações:
 * - Store (server/store.ts): SQLite embutido, para o servidor Node da escola;
 * - SnapshotStore (server/snapshotStore.ts): cópia em memória de uma requisição, gravada depois
 *   no Postgres do Supabase (server/postgres.ts).
 * Tudo é síncrono: a API inteira roda sobre dados já carregados.
 */
export interface LoginFailure {
  count: number;
  /** Até quando o login fica bloqueado (ms desde 1970); 0 = não bloqueado */
  lockedUntil: number;
}

export interface SessionInfo {
  userId: string;
  impersonatedBy: string | null;
}

export interface DataStore {
  get<T>(key: string): T | undefined;
  set(key: string, value: unknown): void;
  keys(): string[];
  isEmpty(): boolean;
  /** Grava várias coisas de uma vez (tudo ou nada) */
  transaction(fn: () => void): void;

  setPassword(userId: string, clientHash: string): void;
  checkPassword(userId: string, clientHash: string): boolean;
  hasPassword(userId: string): boolean;
  deleteUserSecrets(userId: string): void;

  createSession(userId: string, hours: number, impersonatedBy?: string): string;
  sessionUser(token: string): SessionInfo | null;
  endSession(token: string): void;

  /** Erros de login por e-mail + IP (bloqueio após várias tentativas) */
  getLoginFailure(key: string): LoginFailure | undefined;
  setLoginFailure(key: string, failure: LoginFailure): void;
  clearLoginFailure(key: string): void;
}
