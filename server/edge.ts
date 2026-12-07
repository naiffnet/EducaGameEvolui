import { createApi, loginFailureKey, type ApiResponse } from './api.ts';
import { deleteExpiredSessions, loadSnapshot, saveSnapshot, WriteConflict, type LoadOptions, type SqlClient } from './postgres.ts';

export { postgresJsClient } from './postgres.ts';

/**
 * API do EducaGame como função web padrão (Request → Response), para rodar na Edge Function do
 * Supabase (supabase/functions/api). Mesmas rotas e regras do servidor Node (server/index.ts):
 *
 *   GET  …/api/health
 *   GET  …/api/sync
 *   POST …/api/login         { email, password }
 *   POST …/api/logout
 *   POST …/api/impersonate   { userId }
 *   PUT  …/api/collections/<chave>
 *
 * Cada requisição carrega os dados do Postgres, roda a API e grava tudo numa transação. Se outra
 * gravação mexeu na mesma coleção no meio do caminho, a requisição é refeita (até 3 vezes).
 */
export interface EdgeOptions {
  sql: SqlClient;
  /** Origens que podem chamar a API (ex: https://naiffnet.github.io) */
  allowedOrigins: string[];
  scryptCost?: number;
  now?: () => Date;
}

const MAX_BODY = 10 * 1024 * 1024;
const MAX_ATTEMPTS = 3;

class HttpError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function createEdgeHandler(options: EdgeOptions): (req: Request) => Promise<Response> {
  const { sql, allowedOrigins } = options;
  let lastCleanup = 0;

  const headersFor = (req: Request): Record<string, string> => {
    const h: Record<string, string> = {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      Vary: 'Origin',
    };
    const origin = req.headers.get('Origin');
    if (origin && allowedOrigins.includes(origin)) {
      h['Access-Control-Allow-Origin'] = origin;
      h['Access-Control-Allow-Headers'] = 'Content-Type, Authorization';
      h['Access-Control-Allow-Methods'] = 'GET, POST, PUT, OPTIONS';
      h['Access-Control-Max-Age'] = '600';
    }
    return h;
  };

  const readJson = async (req: Request): Promise<unknown> => {
    const text = await req.text();
    if (text.length > MAX_BODY) throw new HttpError(413, 'Envio grande demais.');
    if (!text) return undefined;
    try {
      return JSON.parse(text);
    } catch {
      throw new HttpError(400, 'Requisição inválida.');
    }
  };

  /** Carrega, roda a API e grava; refaz se houver conflito de gravação */
  const run = async (load: LoadOptions, op: (api: ReturnType<typeof createApi>) => ApiResponse): Promise<ApiResponse> => {
    for (let attempt = 1; ; attempt++) {
      const store = await loadSnapshot(sql, { ...load, scryptCost: options.scryptCost, now: options.now });
      if (store.isEmpty()) return { status: 503, body: { error: 'Banco ainda vazio. Rode "npm run supabase:seed" uma vez.' } };
      const result = op(createApi(store, options.now));
      try {
        await saveSnapshot(sql, store);
        return result;
      } catch (e) {
        if (e instanceof WriteConflict && attempt < MAX_ATTEMPTS) continue;
        if (e instanceof WriteConflict) return { status: 409, body: { error: 'Muitas alterações ao mesmo tempo. Tente de novo.' } };
        throw e;
      }
    }
  };

  const route = async (req: Request, path: string): Promise<ApiResponse> => {
    const token = req.headers.get('Authorization')?.match(/^Bearer (\w+)$/)?.[1];
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || '';

    if (req.method === 'GET' && path === '/health') return { status: 200, body: { ok: true } };
    if (req.method === 'GET' && path === '/sync') return run({ token }, api => api.sync(token));
    if (req.method === 'POST' && path === '/login') {
      const body = (await readJson(req)) as { email?: unknown; password?: unknown } | undefined;
      const email = typeof body?.email === 'string' ? body.email : '';
      return run({ allSecrets: true, loginFailureKey: loginFailureKey(email, ip) }, api => api.login(body?.email, body?.password, ip));
    }
    if (req.method === 'POST' && path === '/logout') return run({ token }, api => api.logout(token));
    if (req.method === 'POST' && path === '/impersonate') {
      const body = (await readJson(req)) as { userId?: unknown } | undefined;
      return run({ token }, api => api.impersonate(token, body?.userId));
    }
    const m = path.match(/^\/collections\/([a-z_]+)$/);
    if (req.method === 'PUT' && m) {
      const body = await readJson(req);
      // Trocar senhas grava em "secrets" sem precisar ler as atuais: não carrega todas
      return run({ token }, api => api.write(token, m[1], body));
    }
    return { status: 404, body: { error: 'Rota não encontrada.' } };
  };

  return async (req: Request): Promise<Response> => {
    const headers = headersFor(req);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });

    // Na função do Supabase o caminho chega como /api/…; aceita também …/functions/v1/api/…
    const pathname = new URL(req.url).pathname;
    const match = pathname.match(/\/api(\/.*)?$/);
    const path = match ? match[1] ?? '/' : pathname;

    let result: ApiResponse;
    try {
      result = await route(req, path);
    } catch (e) {
      result = e instanceof HttpError
        ? { status: e.status, body: { error: e.message } }
        : { status: 500, body: { error: 'Erro no servidor. Tente de novo em instantes.' } };
      if (!(e instanceof HttpError)) console.error(e);
    }

    // Faxina das sessões vencidas, no máximo uma vez por hora por instância
    const nowMs = (options.now?.() ?? new Date()).getTime();
    if (nowMs - lastCleanup > 3600_000) {
      lastCleanup = nowMs;
      try { await deleteExpiredSessions(sql, new Date(nowMs)); } catch { /* não atrapalha a resposta */ }
    }

    return new Response(JSON.stringify(result.body), { status: result.status, headers });
  };
}
