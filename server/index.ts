import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, normalize, resolve, sep } from 'node:path';
import { Store } from './store.ts';
import { createApi, type ApiResponse } from './api.ts';
import { ensureMaster, seedAdmin, seedDemo } from './seed.ts';
import { hashPassword } from '../src/engine/AuthUtils.ts';

/**
 * Servidor do EducaGame: API com as regras por função (server/api.ts) e o app já compilado.
 *
 *   PORT            porta (padrão 8787)
 *   DB_PATH         arquivo do banco (padrão server/data/educagame.sqlite)
 *   STATIC_DIR      pasta do app compilado (padrão dist)
 *   STATIC_BASE     caminho do app (padrão /EducaGameEvolui/)
 *   CORS_ORIGIN     origem do app quando ele roda em outro endereço (ex: http://localhost:5173)
 *   SEED_DEMO=1     banco novo com os dados de demonstração
 *   ADMIN_EMAIL / ADMIN_PASSWORD   banco novo só com a conta de administração
 */
const PORT = Number(process.env.PORT ?? 8787);
const DB_PATH = resolve(process.env.DB_PATH ?? 'server/data/educagame.sqlite');
const STATIC_DIR = resolve(process.env.STATIC_DIR ?? 'dist');
const STATIC_BASE = process.env.STATIC_BASE ?? '/EducaGameEvolui/';
const CORS_ORIGIN = process.env.CORS_ORIGIN;
const MAX_BODY = 10 * 1024 * 1024;

mkdirSync(dirname(DB_PATH), { recursive: true });
const store = new Store(DB_PATH);
if (store.isEmpty()) {
  if (process.env.SEED_DEMO === '1') {
    seedDemo(store);
    console.log('Banco novo com dados de demonstração.');
  } else if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    seedAdmin(store, process.env.ADMIN_EMAIL, hashPassword(process.env.ADMIN_PASSWORD, process.env.ADMIN_EMAIL));
    console.log(`Banco novo com a conta de administração ${process.env.ADMIN_EMAIL}.`);
  } else {
    console.error('Banco vazio. Defina SEED_DEMO=1 (demonstração) ou ADMIN_EMAIL e ADMIN_PASSWORD (escola).');
    process.exit(1);
  }
}
if (ensureMaster(store)) console.log('Conta master da plataforma criada.');
const api = createApi(store);

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.webp': 'image/webp',
  '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
};

function securityHeaders(res: ServerResponse) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  if (CORS_ORIGIN) {
    res.setHeader('Access-Control-Allow-Origin', CORS_ORIGIN);
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
    res.setHeader('Vary', 'Origin');
  }
}

function send(res: ServerResponse, r: ApiResponse) {
  res.writeHead(r.status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(r.body));
}

async function readBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > MAX_BODY) throw new Error('too-large');
    chunks.push(chunk as Buffer);
  }
  const text = Buffer.concat(chunks).toString('utf8');
  return text ? JSON.parse(text) : undefined;
}

const bearer = (req: IncomingMessage) => req.headers.authorization?.match(/^Bearer (\w+)$/)?.[1];

async function handleApi(req: IncomingMessage, res: ServerResponse, path: string) {
  const token = bearer(req);
  try {
    if (req.method === 'GET' && path === '/api/health') return send(res, api.health());
    if (req.method === 'GET' && path === '/api/sync') return send(res, api.sync(token));
    if (req.method === 'POST' && path === '/api/login') {
      const body = (await readBody(req)) as { email?: unknown; password?: unknown } | undefined;
      return send(res, api.login(body?.email, body?.password, req.socket.remoteAddress ?? ''));
    }
    if (req.method === 'POST' && path === '/api/logout') return send(res, api.logout(token));
    if (req.method === 'POST' && path === '/api/impersonate') {
      const body = (await readBody(req)) as { userId?: unknown } | undefined;
      return send(res, api.impersonate(token, body?.userId));
    }
    const m = path.match(/^\/api\/collections\/([a-z_]+)$/);
    if (req.method === 'PUT' && m) return send(res, api.write(token, m[1], await readBody(req)));
    return send(res, { status: 404, body: { error: 'Rota não encontrada.' } });
  } catch (e) {
    const tooLarge = e instanceof Error && e.message === 'too-large';
    return send(res, { status: tooLarge ? 413 : 400, body: { error: tooLarge ? 'Envio grande demais.' : 'Requisição inválida.' } });
  }
}

function serveStatic(res: ServerResponse, path: string) {
  const rel = path.startsWith(STATIC_BASE) ? path.slice(STATIC_BASE.length) : path.replace(/^\//, '');
  const file = normalize(join(STATIC_DIR, decodeURIComponent(rel)));
  const inside = file.startsWith(STATIC_DIR + sep);
  const target = inside && existsSync(file) && statSync(file).isFile() ? file : join(STATIC_DIR, 'index.html');
  if (!existsSync(target)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('App não compilado. Rode "npm run build:server-app".');
  }
  const isIndex = target.endsWith('index.html');
  res.writeHead(200, { 'Content-Type': MIME[extname(target)] ?? 'application/octet-stream', 'Cache-Control': isIndex ? 'no-cache' : 'public, max-age=31536000, immutable' });
  res.end(readFileSync(target));
}

createServer((req, res) => {
  securityHeaders(res);
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  const path = new URL(req.url ?? '/', 'http://localhost').pathname;
  if (path.startsWith('/api/')) return void handleApi(req, res, path);
  if (path === '/') { res.writeHead(302, { Location: STATIC_BASE }); return res.end(); }
  return serveStatic(res, path);
}).listen(PORT, () => {
  console.log(`EducaGame em http://localhost:${PORT}${STATIC_BASE} (banco: ${DB_PATH})`);
});
