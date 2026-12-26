import { itemsOf, ruleFor, SYNCED_KEYS, type ChangeSet } from '../engine/AccessRules';
import { sameJson } from '../engine/SyncMerge';

/**
 * Ligação do app com o servidor (server/). Com VITE_API_URL definido no build, o app entra com
 * login no servidor, recebe só os dados que a pessoa pode ver e manda cada gravação das coleções
 * protegidas para o servidor, que confere a permissão. Sem VITE_API_URL o app continua no modo
 * local (demonstração), com tudo no navegador.
 *
 * Cada coleção guarda também a última versão vinda do servidor (a "base"). A diferença entre as duas é
 * o que este aparelho mudou: só ela é enviada, e continua guardada se a rede cair.
 *
 * O localStorage vira um cache da sessão: ao sair, os dados protegidos são apagados do aparelho.
 */
const API = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '');
export const SERVER_MODE = !!API;

const TOKEN_KEY = 'lms_session_token';
const NOTICE_KEY = 'lms_sync_notice';
const CURRENT_USER_KEY = 'lms_current_user_id';

const timers = new Map<string, ReturnType<typeof setTimeout>>();
const queues = new Map<string, Promise<void>>();

const getToken = () => localStorage.getItem(TOKEN_KEY);

/** Armazenamento usado por storage.ts: igual ao localStorage, mas avisa o servidor nas coleções protegidas */
export const store = {
  getItem: (key: string) => localStorage.getItem(key),
  setItem(key: string, value: string) {
    localStorage.setItem(key, value);
    if (SERVER_MODE && SYNCED_KEYS.has(key)) schedulePush(key);
  },
  removeItem: (key: string) => localStorage.removeItem(key),
};

const baseKey = (key: string) => `lms_sync_base:${key}`;

function enqueuePush(key: string): Promise<void> {
  clearTimeout(timers.get(key));
  timers.delete(key);
  // Uma gravação por coleção de cada vez, na ordem
  const next = (queues.get(key) ?? Promise.resolve()).then(() => push(key));
  queues.set(key, next);
  return next;
}

function schedulePush(key: string) {
  clearTimeout(timers.get(key));
  timers.set(key, setTimeout(() => void enqueuePush(key), 200));
}

/** O que este aparelho mudou desde a última versão do servidor; null = nada a enviar */
function pendingChanges(key: string): ChangeSet | unknown {
  const value = localStorage.getItem(key);
  const base = localStorage.getItem(baseKey(key));
  if (value === null || base === null || value === base) return null;
  const rule = ruleFor(key)!;
  const now = JSON.parse(value) as unknown;
  const before = JSON.parse(base) as unknown;
  if (rule.singleton) return sameJson(now, before) ? null : now;
  const known = new Map(itemsOf(rule, before).map(i => [rule.idOf(i), i]));
  const current = itemsOf(rule, now);
  const ids = new Set(current.map(rule.idOf));
  const set: ChangeSet = {
    changes: current.filter(i => !sameJson(known.get(rule.idOf(i)), i)).map(item => ({ item, base: known.get(rule.idOf(item)) })),
    removed: [...known.keys()].filter(id => !ids.has(id)),
  };
  return set.changes.length || set.removed.length ? set : null;
}

/** Campos que as respostas do servidor podem trazer */
interface ServerBody {
  error?: string;
  items?: unknown;
  collections?: Record<string, unknown>;
  userId?: string;
  token?: string;
}

interface ServerResponse { status: number; body: ServerBody | null }

async function request(path: string, init: RequestInit = {}): Promise<ServerResponse> {
  const token = getToken();
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(init.headers ?? {}) },
  });
  let body: ServerBody | null = null;
  try { body = await res.json(); } catch { /* resposta sem corpo */ }
  return { status: res.status, body };
}

async function push(key: string) {
  if (!getToken()) return;
  const sent = localStorage.getItem(key);
  const payload = pendingChanges(key);
  if (payload === null || sent === null) return;
  let res: ServerResponse;
  try {
    res = await request(`/collections/${key}`, { method: 'PUT', body: JSON.stringify(payload) });
  } catch {
    notice('Sem conexão com o servidor. A alteração está guardada neste aparelho e será enviada quando a rede voltar.');
    return;
  }
  if (res.status === 401) return endLocalSession('Sua sessão expirou. Entre de novo.');
  if (res.status >= 500 || res.status === 409) return notice(res.body?.error ?? 'O servidor não respondeu. A alteração será enviada de novo em instantes.');
  if (res.status !== 200) {
    // Volta os dados deste aparelho ao que está no servidor, sem recarregar a página (evita laços)
    notice(res.body?.error ?? 'O servidor recusou a alteração.');
    localStorage.setItem(key, localStorage.getItem(baseKey(key))!);
    try { await pullAll(); } catch { /* fica com o aviso */ }
    dispatchData();
    return;
  }
  // Mudou de novo durante o envio: o que já foi vira a base, e a próxima gravação leva o resto
  if (localStorage.getItem(key) !== sent) localStorage.setItem(baseKey(key), sent);
  else if (writeRemote(key, res.body?.items)) dispatchData();
}

/** Grava a versão do servidor e a sua base; devolve se o conteúdo mudou */
function writeRemote(key: string, data: unknown): boolean {
  const old = localStorage.getItem(key);
  const value = JSON.stringify(data ?? null);
  localStorage.setItem(baseKey(key), value);
  if (data === undefined || data === null) localStorage.removeItem(key);
  else localStorage.setItem(key, value);
  return old !== value && !sameJson(old === null ? null : JSON.parse(old), data ?? null);
}

function clearProtectedData() {
  for (const key of SYNCED_KEYS) {
    localStorage.removeItem(key);
    localStorage.removeItem(baseKey(key));
  }
}

/** Chegaram dados novos do servidor: as telas abertas releem (AuthContext) */
export const SYNC_DATA_EVENT = 'educagame:sync-data';

function dispatchData() {
  window.dispatchEvent(new CustomEvent(SYNC_DATA_EVENT));
  window.dispatchEvent(new Event('hero-events-changed'));
}

export const SYNC_NOTICE_EVENT = 'educagame:sync-notice';

function notice(message: string) {
  sessionStorage.setItem(NOTICE_KEY, message);
  window.dispatchEvent(new CustomEvent(SYNC_NOTICE_EVENT));
}

/** Aviso deixado pela última sincronização (mostrado uma vez na tela) */
export function takeSyncNotice(): string | null {
  const m = sessionStorage.getItem(NOTICE_KEY);
  if (m) sessionStorage.removeItem(NOTICE_KEY);
  return m;
}


function endLocalSession(message?: string) {
  if (message) notice(message);
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(CURRENT_USER_KEY);
  clearProtectedData();
  location.reload();
}

/**
 * Baixa tudo o que a pessoa pode ver. Retorna o id da conta ou null se a sessão não vale mais; falha
 * passageira do servidor gera erro e mantém a sessão. O que ainda não foi enviado não é sobrescrito.
 */
async function pullAll(onChange?: () => void): Promise<string | null> {
  const res = await request('/sync');
  if (res.status === 401) {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(CURRENT_USER_KEY);
    clearProtectedData();
    return null;
  }
  if (res.status !== 200 || !res.body?.userId) throw new Error(res.body?.error ?? 'Servidor indisponível');
  const collections: Record<string, unknown> = res.body.collections ?? {};
  let changed = false;
  for (const key of SYNCED_KEYS) {
    if (pendingChanges(key) === null) changed = writeRemote(key, collections[key]) || changed;
  }
  localStorage.setItem(CURRENT_USER_KEY, res.body.userId);
  if (changed) onChange?.();
  return res.body.userId;
}

/** Envia o que ficou guardado sem rede */
const flushPending = () => Promise.all([...SYNCED_KEYS].filter(k => pendingChanges(k) !== null).map(enqueuePush));

/** Antes de abrir o app: com sessão salva, atualiza os dados; sem sessão, limpa o que sobrou */
export async function bootSync(): Promise<void> {
  if (!SERVER_MODE) return;
  if (!getToken()) {
    localStorage.removeItem(CURRENT_USER_KEY);
    clearProtectedData();
  } else {
    try {
      await flushPending();
      await pullAll();
    } catch {
      notice('Sem conexão com o servidor. Confira a rede e recarregue a página.');
    }
  }
  keepFresh();
}

const REFRESH_MS = 120_000;

/** Com o app à vista, busca novidades de tempos em tempos e ao voltar para ele (missão nova, entrega aprovada) */
function keepFresh() {
  let last = Date.now();
  const refresh = async () => {
    if (document.hidden || !getToken() || Date.now() - last < REFRESH_MS / 6) return;
    last = Date.now();
    try {
      await flushPending();
      if (getToken() && (await pullAll(dispatchData)) === null) endLocalSession('Sua sessão expirou. Entre de novo.');
    } catch { /* sem rede: tenta na próxima vez */ }
  };
  setInterval(() => void refresh(), REFRESH_MS);
  document.addEventListener('visibilitychange', () => void refresh());
}

export async function serverLogin(email: string, password: string): Promise<{ userId: string } | { error: string }> {
  let res: ServerResponse;
  try {
    res = await request('/login', { method: 'POST', body: JSON.stringify({ email, password }) });
  } catch {
    return { error: 'Sem conexão com o servidor da escola.' };
  }
  if (res.status !== 200 || !res.body?.token) return { error: res.body?.error ?? 'Não foi possível entrar.' };
  localStorage.setItem(TOKEN_KEY, res.body.token);
  clearProtectedData();
  const userId = await pullAll().catch(() => null);
  return userId ? { userId } : { error: 'Não foi possível carregar os dados.' };
}

export async function serverImpersonate(userId: string): Promise<boolean> {
  const res = await request('/impersonate', { method: 'POST', body: JSON.stringify({ userId }) });
  if (res.status !== 200 || !res.body?.token) {
    notice(res.body?.error ?? 'Não foi possível simular o acesso.');
    return false;
  }
  await flushPending();
  localStorage.setItem(TOKEN_KEY, res.body.token);
  clearProtectedData();
  return (await pullAll().catch(() => null)) !== null;
}

export async function serverLogout(): Promise<void> {
  await flushPending();
  try { await request('/logout', { method: 'POST' }); } catch { /* sai mesmo sem rede */ }
  localStorage.removeItem(TOKEN_KEY);
  clearProtectedData();
}
