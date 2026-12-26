import { SYNCED_KEYS } from '../engine/AccessRules';

/**
 * Ligação do app com o servidor (server/). Com VITE_API_URL definido no build, o app entra com
 * login no servidor, recebe só os dados que a pessoa pode ver e manda cada gravação das coleções
 * protegidas para o servidor, que confere a permissão. Sem VITE_API_URL o app continua no modo
 * local (demonstração), com tudo no navegador.
 *
 * O localStorage vira um cache da sessão: ao sair, os dados protegidos são apagados do aparelho.
 */
const API = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '');
export const SERVER_MODE = !!API;

const TOKEN_KEY = 'lms_session_token';
const NOTICE_KEY = 'lms_sync_notice';
const CURRENT_USER_KEY = 'lms_current_user_id';

let applyingRemote = false;
const timers = new Map<string, ReturnType<typeof setTimeout>>();
const queues = new Map<string, Promise<void>>();

const getToken = () => localStorage.getItem(TOKEN_KEY);

/** Armazenamento usado por storage.ts: igual ao localStorage, mas avisa o servidor nas coleções protegidas */
export const store = {
  getItem: (key: string) => localStorage.getItem(key),
  setItem(key: string, value: string) {
    localStorage.setItem(key, value);
    if (SERVER_MODE && !applyingRemote && SYNCED_KEYS.has(key)) schedulePush(key);
  },
  removeItem: (key: string) => localStorage.removeItem(key),
};

function schedulePush(key: string) {
  clearTimeout(timers.get(key));
  timers.set(key, setTimeout(() => {
    timers.delete(key);
    // Uma gravação por coleção de cada vez, na ordem
    const previous = queues.get(key) ?? Promise.resolve();
    queues.set(key, previous.then(() => push(key)));
  }, 200));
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
  const value = localStorage.getItem(key);
  if (value === null) return;
  let res: ServerResponse;
  try {
    res = await request(`/collections/${key}`, { method: 'PUT', body: value });
  } catch {
    notice('Sem conexão com o servidor. A última alteração não foi salva; confira a rede e tente de novo.');
    return;
  }
  if (res.status === 401) return endLocalSession('Sua sessão expirou. Entre de novo.');
  if (res.status !== 200) {
    // Volta os dados deste aparelho ao que está no servidor, sem recarregar a página (evita laços)
    notice(res.body?.error ?? 'O servidor recusou a alteração.');
    try { await pullAll(); } catch { /* fica com o aviso */ }
    return;
  }
  // Se não há outra gravação esperando, usa a versão do servidor (sem campos ocultos, como senhas)
  if (!timers.has(key)) writeRemote(key, res.body?.items);
}

function writeRemote(key: string, data: unknown) {
  applyingRemote = true;
  try {
    if (data === undefined || data === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(data));
  } finally {
    applyingRemote = false;
  }
}

function clearProtectedData() {
  for (const key of SYNCED_KEYS) localStorage.removeItem(key);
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

/** Baixa tudo o que a pessoa pode ver. Retorna o id da conta ou null se a sessão não vale mais. */
async function pullAll(): Promise<string | null> {
  const res = await request('/sync');
  if (res.status !== 200 || !res.body?.userId) {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(CURRENT_USER_KEY);
    clearProtectedData();
    return null;
  }
  const collections: Record<string, unknown> = res.body.collections ?? {};
  for (const key of SYNCED_KEYS) writeRemote(key, collections[key]);
  localStorage.setItem(CURRENT_USER_KEY, res.body.userId);
  return res.body.userId;
}

/** Antes de abrir o app: com sessão salva, atualiza os dados; sem sessão, limpa o que sobrou */
export async function bootSync(): Promise<void> {
  if (!SERVER_MODE) return;
  if (!getToken()) {
    localStorage.removeItem(CURRENT_USER_KEY);
    clearProtectedData();
    return;
  }
  try {
    await pullAll();
  } catch {
    notice('Sem conexão com o servidor. Confira a rede e recarregue a página.');
  }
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
  const userId = await pullAll();
  return userId ? { userId } : { error: 'Não foi possível carregar os dados.' };
}

export async function serverImpersonate(userId: string): Promise<boolean> {
  const res = await request('/impersonate', { method: 'POST', body: JSON.stringify({ userId }) });
  if (res.status !== 200 || !res.body?.token) {
    notice(res.body?.error ?? 'Não foi possível simular o acesso.');
    return false;
  }
  localStorage.setItem(TOKEN_KEY, res.body.token);
  return (await pullAll()) !== null;
}

export async function serverLogout(): Promise<void> {
  try { await request('/logout', { method: 'POST' }); } catch { /* sai mesmo sem rede */ }
  localStorage.removeItem(TOKEN_KEY);
  clearProtectedData();
}
