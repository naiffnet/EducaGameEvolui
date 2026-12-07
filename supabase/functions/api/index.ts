// Edge Function "api" do EducaGame (roda no Deno do Supabase).
// O código da API vem de server/edge.ts, empacotado em ./dist/edge.js por "npm run supabase:build".
// Publicar: "npm run supabase:deploy" (ver docs/SUPABASE.md).
//
// Variáveis (já existem na função, o Supabase define sozinho): SUPABASE_DB_URL
// Opcional (supabase secrets set): ALLOWED_ORIGINS="https://naiffnet.github.io,http://localhost:5173"

import postgres from 'npm:postgres@3.4.7';
import { createEdgeHandler, postgresJsClient } from './dist/edge.js';

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (req: Request) => Response | Promise<Response>): void;
};

const dbUrl = Deno.env.get('SUPABASE_DB_URL');
if (!dbUrl) throw new Error('SUPABASE_DB_URL não definida.');

// prepare: false — a conexão do Supabase passa pelo pooler (modo transação)
const sql = postgres(dbUrl, { prepare: false, max: 3 });

const allowedOrigins = (Deno.env.get('ALLOWED_ORIGINS') ?? 'https://naiffnet.github.io')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

Deno.serve(createEdgeHandler({ sql: postgresJsClient(sql), allowedOrigins }));
