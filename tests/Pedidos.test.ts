import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { createPedidosHandler } from '../server/site/pedidos.ts';
import type { SqlClient } from '../server/postgres.ts';

/** Pedidos de demonstração do site, sobre um Postgres em memória com a migração de verdade */
const ORIGEM = 'https://naiffnet.github.io';
const BASE = 'https://site.supabase.co/functions/v1/pedidos';
const MIGRACAO = readFileSync(new URL('../supabase-site/supabase/migrations/20261227000000_pedidos.sql', import.meta.url), 'utf8');

let db: PGlite, sql: SqlClient, agora: Date, avisos: number[];
let handle: (req: Request) => Promise<Response>;
const linhas = async <T = Record<string, unknown>>(q: string) => (await db.query<T>(q)).rows;

const pedido = (extra: Record<string, unknown> = {}) => ({
  id: crypto.randomUUID(), nome: 'Pessoa Teste', escola: 'Escola Teste', cidadeUf: 'Recife, PE', email: 'Pessoa@Escola.com.br',
  telefone: '', funcao: 'direcao', mensagem: '', origem: 'seguranca', avisoVersao: '2026-12-27', tempoMs: 20_000, site: '', ...extra,
});
const enviar = async (corpo: unknown, { ip = '10.0.0.1', origem = ORIGEM, tipo = 'application/json' } = {}) => {
  const r = await handle(new Request(BASE, {
    method: 'POST', headers: { 'Content-Type': tipo, Origin: origem, 'x-forwarded-for': ip },
    body: typeof corpo === 'string' ? corpo : JSON.stringify(corpo),
  }));
  return { status: r.status, body: await r.json() as any };
};

beforeAll(async () => {
  db = new PGlite();
  await db.exec('create role anon; create role authenticated;');
  await db.exec(MIGRACAO);
  const cliente: SqlClient = {
    query: async <T>(texto: string, params: unknown[] = []) => (await db.query(texto, params)).rows as T[],
    transaction: fn => fn(cliente),
  };
  sql = cliente;
}, 60_000);
afterAll(() => db?.close());
beforeEach(async () => {
  await db.exec('reset role; truncate site.pedidos, site.limites;');
  agora = new Date('2026-12-27T12:00:00Z');
  avisos = [];
  handle = createPedidosHandler({ sql, allowedOrigins: [ORIGEM], segredo: 'teste', now: () => agora, avisar: async n => { avisos.push(n); } });
});

describe('pedidos de demonstração', () => {
  it('grava, devolve protocolo e não duplica no reenvio', async () => {
    const p = pedido();
    const r = await enviar(p);
    expect(r).toEqual({ status: 201, body: { ok: true, protocolo: p.id.slice(0, 8).toUpperCase() } });
    expect((await enviar(p)).status).toBe(201);
    const [guardado, ...resto] = await linhas('select email, origem, suspeito, etapa, guardar_ate::text as ate from site.pedidos');
    expect(resto).toEqual([]);
    expect(guardado).toEqual({ email: 'pessoa@escola.com.br', origem: 'seguranca', suspeito: false, etapa: 'novo', ate: '2027-12-27' });
    expect(avisos).toEqual([1]);
  });

  it('recusa o que está fora da regra, sem gravar', async () => {
    const r = await enviar(pedido({ nome: '', email: 'errado', telefone: '123' }));
    expect(r.status).toBe(422);
    expect(Object.keys(r.body.campos).sort()).toEqual(['email', 'nome', 'telefone']);
    expect((await enviar('{')).status).toBe(400);
    expect((await enviar(pedido({ mensagem: 'a'.repeat(9000) }))).status).toBe(413);
    expect((await enviar(pedido(), { tipo: 'text/plain' })).status).toBe(415);
    expect((await enviar(pedido(), { origem: 'https://outro.site' })).status).toBe(403);
    expect(await linhas('select 1 from site.pedidos')).toEqual([]);
  });

  it('limita por rede e no total, e volta depois de uma hora', async () => {
    for (let i = 0; i < 5; i++) expect((await enviar(pedido())).status).toBe(201);
    expect((await enviar(pedido())).status).toBe(429);
    for (let i = 0; i < 55; i++) expect((await enviar(pedido(), { ip: `10.1.0.${i}` })).status).toBe(201);
    expect((await enviar(pedido(), { ip: '10.2.0.1' })).status).toBe(429);
    agora = new Date(agora.getTime() + 61 * 60_000);
    expect((await enviar(pedido())).status).toBe(201);
    expect(JSON.stringify(await linhas('select chave from site.limites'))).not.toContain('10.0.0.1');
  });

  it('guarda o envio suspeito marcado e fora da lista de abertos', async () => {
    expect((await enviar(pedido({ site: 'robô' }))).status).toBe(201);
    expect((await enviar(pedido({ tempoMs: 500 }))).status).toBe(201);
    expect(await linhas('select suspeito from site.pedidos')).toEqual([{ suspeito: true }, { suspeito: true }]);
    expect(await linhas('select 1 from site.pedidos_abertos')).toEqual([]);
    expect(avisos).toEqual([]);
  });

  it('falha no aviso não muda a resposta; banco fora nunca vira sucesso', async () => {
    handle = createPedidosHandler({ sql, allowedOrigins: [ORIGEM], segredo: 'teste', avisar: async () => { throw new Error('fora'); } });
    expect((await enviar(pedido())).status).toBe(201);
    const fora: SqlClient = { query: async () => { throw new Error('banco fora'); }, transaction: async () => { throw new Error('banco fora'); } };
    handle = createPedidosHandler({ sql: fora, allowedOrigins: [ORIGEM], segredo: 'teste' });
    expect((await enviar(pedido())).status).toBe(500);
  });

  it('apaga o que venceu e não deixa os papéis públicos lerem', async () => {
    await enviar(pedido());
    agora = new Date('2027-12-29T12:00:00Z');
    expect((await handle(new Request(`${BASE}/saude`))).status).toBe(200);
    expect(await linhas('select 1 from site.pedidos')).toEqual([]);
    await db.exec('set role anon');
    await expect(db.query('select 1 from site.pedidos')).rejects.toThrow();
    await expect(db.query('select 1 from site.pedidos_abertos')).rejects.toThrow();
  });
});
