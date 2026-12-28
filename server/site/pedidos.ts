import { createHmac } from 'node:crypto';
import type { SqlClient } from '../postgres.ts';

/**
 * Pedidos de demonstração do site público. Roda numa função e num banco próprios, separados do
 * banco da escola (docs/adr/0012). O visitante só vê "recebido" se o pedido foi gravado.
 */

interface PedidosOptions {
  sql: SqlClient;
  allowedOrigins: string[];
  /** Segredo do código do IP (PEDIDOS_SEGREDO) */
  segredo: string;
  /** Aviso "há pedido novo" ao dono, sem dados pessoais. Ausente = sem aviso. */
  avisar?: (quantos: number) => Promise<void>;
  now?: () => Date;
}

const MAX_BYTES = 8 * 1024;
const POR_IP_HORA = 5;
const TOTAL_HORA = 60;
const FUNCOES = ['direcao', 'coordenacao', 'mantenedora', 'professor', 'secretaria', 'rede', 'outra'];
const ORIGENS = ['direto', 'inicio', 'gestores', 'secretarias', 'seguranca', 'acesso'];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

interface Pedido {
  id: string; nome: string; escola: string; cidadeUf: string; email: string;
  telefone: string | null; funcao: string | null; mensagem: string | null;
  origem: string; avisoVersao: string; suspeito: boolean;
}

/** Tira caracteres de controle e espaços repetidos; só a mensagem mantém as quebras de linha */
function texto(v: unknown, multilinha = false): string {
  if (typeof v !== 'string') return '';
  const linhas = v.normalize('NFC').split(/\r\n|\r|\n/).map(l => l.replace(/[\p{Cc}\s]+/gu, ' ').trim());
  return linhas.join(multilinha ? '\n' : ' ').trim();
}

export function validarPedido(corpo: unknown): { pedido: Pedido } | { campos: Record<string, string> } {
  const c = (typeof corpo === 'object' && corpo !== null ? corpo : {}) as Record<string, unknown>;
  const campos: Record<string, string> = {};
  const obrigatorio = (campo: string, max: number, erro: string) => {
    const t = texto(c[campo]);
    if (t.length < 2 || t.length > max) campos[campo] = erro;
    return t;
  };
  const id = texto(c.id).toLowerCase();
  if (!UUID.test(id)) campos.id = 'Recarregue a página e tente de novo.';
  const nome = obrigatorio('nome', 100, 'Escreva o seu nome.');
  const escola = obrigatorio('escola', 150, 'Escreva o nome da escola.');
  const cidadeUf = obrigatorio('cidadeUf', 100, 'Escreva a cidade e o estado.');
  const email = texto(c.email).toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) campos.email = 'Confira o e-mail. Exemplo: nome@escola.com.br';
  const telefone = texto(c.telefone);
  const digitos = telefone.replace(/\D/g, '');
  if (telefone && (telefone.length > 20 || digitos.length < 10 || digitos.length > 13)) campos.telefone = 'Confira o telefone, com DDD, ou deixe em branco.';
  const funcao = texto(c.funcao);
  if (funcao && !FUNCOES.includes(funcao)) campos.funcao = 'Escolha uma opção da lista.';
  const mensagem = texto(c.mensagem, true);
  if (mensagem.length > 1000) campos.mensagem = 'Use até 1.000 caracteres.';
  const avisoVersao = texto(c.avisoVersao);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(avisoVersao)) campos.avisoVersao = 'Recarregue a página e tente de novo.';
  if (Object.keys(campos).length) return { campos };

  const origem = texto(c.origem);
  // Armadilha preenchida, envio em menos de 3 s ou muitos links: guarda marcado, nunca finge
  const suspeito = texto(c.site) !== '' || typeof c.tempoMs !== 'number' || c.tempoMs < 3000
    || (mensagem.match(/https?:\/\//gi)?.length ?? 0) > 1;
  return {
    pedido: {
      id, nome, escola, cidadeUf, email, telefone: telefone || null, funcao: funcao || null, mensagem: mensagem || null,
      origem: ORIGENS.includes(origem) ? origem : 'direto', avisoVersao, suspeito,
    },
  };
}

/** Lê até o limite e para: não guarda na memória um envio gigante */
async function lerCorpo(req: Request): Promise<string | null> {
  if (Number(req.headers.get('Content-Length') ?? 0) > MAX_BYTES) return null;
  const leitor = req.body?.getReader();
  if (!leitor) return '';
  const decodificador = new TextDecoder();
  let total = 0;
  let saida = '';
  for (;;) {
    const { done, value } = await leitor.read();
    if (done) return saida + decodificador.decode();
    total += value.byteLength;
    if (total > MAX_BYTES) { await leitor.cancel(); return null; }
    saida += decodificador.decode(value, { stream: true });
  }
}

export function createPedidosHandler(o: PedidosOptions): (req: Request) => Promise<Response> {
  const agora = () => o.now?.() ?? new Date();

  /** Soma 1 e devolve o total da janela; atômico, vale entre instâncias */
  const contar = async (chave: string, minutos: number): Promise<number> => {
    const t = agora();
    const expira = new Date(t.getTime() + minutos * 60_000).toISOString();
    const [linha] = await o.sql.query<{ contagem: number | string }>(
      `insert into site.limites as l (chave, contagem, expira_em) values ($1, 1, $2::timestamptz)
       on conflict (chave) do update set
         contagem = case when l.expira_em <= $3::timestamptz then 1 else l.contagem + 1 end,
         expira_em = case when l.expira_em <= $3::timestamptz then excluded.expira_em else l.expira_em end
       returning contagem`, [chave, expira, t.toISOString()]);
    return Number(linha.contagem);
  };

  /** No máximo um aviso a cada 10 minutos, com todos os pedidos ainda não avisados */
  const avisarPendentes = async () => {
    if (!o.avisar) return;
    const pendentes = await o.sql.query<{ id: string }>('select id::text as id from site.pedidos where avisado_em is null and not suspeito limit 500');
    if (!pendentes.length || (await contar('aviso', 10)) > 1) return;
    await o.avisar(pendentes.length);
    await o.sql.query('update site.pedidos set avisado_em = $1::timestamptz where id::text = any($2::text[])', [agora().toISOString(), pendentes.map(p => p.id)]);
  };

  /** Apaga o que passou do prazo, no máximo uma vez por hora */
  const faxina = async () => {
    if ((await contar('faxina', 60)) > 1) return;
    const t = agora().toISOString();
    await o.sql.query('delete from site.limites where expira_em < $1::timestamptz', [t]);
    await o.sql.query("delete from site.pedidos where guardar_ate < ($1::timestamptz)::date or (suspeito and recebido_em < $1::timestamptz - interval '30 days')", [t]);
  };

  const receber = async (req: Request): Promise<{ status: number; body: unknown }> => {
    if (!req.headers.get('Content-Type')?.toLowerCase().startsWith('application/json')) return { status: 415, body: { error: 'Formato inválido.' } };
    const bruto = await lerCorpo(req);
    if (bruto === null) return { status: 413, body: { error: 'O texto ficou grande demais.' } };
    let corpo: unknown;
    try { corpo = JSON.parse(bruto); } catch { return { status: 400, body: { error: 'Requisição inválida.' } }; }
    const r = validarPedido(corpo);
    if ('campos' in r) return { status: 422, body: { error: 'Confira os campos indicados.', campos: r.campos } };
    const p = r.pedido;

    // Reenvio do mesmo pedido (a resposta se perdeu): já está guardado e não gasta o limite
    const [existe] = await o.sql.query('select 1 as ok from site.pedidos where id = $1::uuid', [p.id]);
    if (!existe) {
      const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'sem-ip';
      const chaveIp = createHmac('sha256', o.segredo).update(`${agora().toISOString().slice(0, 10)}|${ip}`).digest('hex');
      if ((await contar(`ip:${chaveIp}`, 60)) > POR_IP_HORA || (await contar('total', 60)) > TOTAL_HORA) {
        return { status: 429, body: { error: 'Muitos envios agora. Este pedido não foi registrado. Tente de novo em uma hora.' } };
      }
      await o.sql.query(
        `insert into site.pedidos (id, nome, escola, cidade_uf, email, telefone, funcao, mensagem, origem, aviso_versao, suspeito, recebido_em, guardar_ate)
         values ($1::uuid, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::boolean, $12::timestamptz, ($12::timestamptz + interval '12 months')::date)
         on conflict (id) do nothing`,
        [p.id, p.nome, p.escola, p.cidadeUf, p.email, p.telefone, p.funcao, p.mensagem, p.origem, p.avisoVersao, p.suspeito, agora().toISOString()]);
    }
    // Daqui em diante o pedido já está salvo: falha no aviso não muda a resposta
    try { await avisarPendentes(); } catch { console.error('pedidos: aviso falhou'); }
    return { status: 201, body: { ok: true, protocolo: p.id.slice(0, 8).toUpperCase() } };
  };

  const saude = async (): Promise<{ status: number; body: unknown }> => {
    await o.sql.query('select 1 as ok from site.pedidos limit 1');
    try { await faxina(); await avisarPendentes(); } catch { console.error('pedidos: faxina ou aviso falhou'); }
    return { status: 200, body: { ok: true } };
  };

  return async req => {
    const origem = req.headers.get('Origin') ?? '';
    const permitida = o.allowedOrigins.includes(origem);
    const headers: Record<string, string> = {
      'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', Vary: 'Origin',
      ...(permitida && {
        'Access-Control-Allow-Origin': origem, 'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Max-Age': '600',
      }),
    };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    const caminho = new URL(req.url).pathname.replace(/\/$/, '');
    let r: { status: number; body: unknown };
    try {
      if (req.method === 'GET' && caminho.endsWith('/pedidos/saude')) r = await saude();
      else if (req.method === 'POST' && caminho.endsWith('/pedidos')) r = permitida ? await receber(req) : { status: 403, body: { error: 'Origem não autorizada.' } };
      else r = { status: 404, body: { error: 'Rota não encontrada.' } };
    } catch (e) {
      // Só o código: a mensagem do Postgres pode repetir dados do pedido
      console.error('pedidos: falha', (e as { code?: string }).code ?? 'sem-codigo');
      r = { status: 500, body: { error: 'Não conseguimos registrar o pedido agora.' } };
    }
    return new Response(JSON.stringify(r.body), { status: r.status, headers });
  };
}
