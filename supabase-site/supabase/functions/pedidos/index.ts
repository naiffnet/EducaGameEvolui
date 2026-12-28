// Edge Function "pedidos": recebe os pedidos de demonstração do site (ver docs/SITE.md).
// O código vem de server/site/edge.ts, empacotado por "npm run site:build-funcao".
import postgres from 'npm:postgres@3.4.7';
import { avisarPorEmail, createPedidosHandler, postgresJsClient } from './dist/edge.js';

declare const Deno: { env: { get(name: string): string | undefined }; serve(h: (req: Request) => Promise<Response>): void };

const dbUrl = Deno.env.get('SUPABASE_DB_URL');
const segredo = Deno.env.get('PEDIDOS_SEGREDO');
if (!dbUrl || !segredo) throw new Error('Defina PEDIDOS_SEGREDO (SUPABASE_DB_URL já vem do Supabase).');
const chave = Deno.env.get('RESEND_API_KEY');
const para = Deno.env.get('AVISO_PARA');

Deno.serve(createPedidosHandler({
  sql: postgresJsClient(postgres(dbUrl, { prepare: false, max: 3 })),
  segredo,
  allowedOrigins: (Deno.env.get('ALLOWED_ORIGINS') ?? 'https://naiffnet.github.io').split(',').map(o => o.trim()).filter(Boolean),
  avisar: chave && para ? avisarPorEmail(chave, para) : undefined,
}));
