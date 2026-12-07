import { writeFileSync } from 'node:fs';
import { hashPassword } from '../src/engine/AuthUtils.ts';
import { SnapshotStore } from './snapshotStore.ts';
import { ensureMaster, seedAdmin, seedDemo } from './seed.ts';

/**
 * Gera supabase/seed.generated.sql com a carga inicial do banco ("npm run supabase:seed").
 * O Supabase CLI aplica o arquivo com "db push --include-seed", usando o login do próprio CLI:
 * ninguém precisa digitar a senha do banco.
 *
 *   SEED_DEMO=1 (padrão)            dados de demonstração (contas de teste)
 *   ADMIN_EMAIL + ADMIN_PASSWORD    banco da escola, só com a conta de administração
 *
 * Tudo usa "on conflict do nothing": rodar de novo não apaga nem substitui o que já existe.
 * O arquivo gerado tem hashes de senha (protegidos com scrypt) e fica fora do git.
 */
const OUT = 'supabase/seed.generated.sql';

const store = new SnapshotStore({ collections: new Map(), secrets: new Map(), sessions: new Map(), loginFailures: new Map() });
const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (ADMIN_EMAIL && ADMIN_PASSWORD) {
  seedAdmin(store, ADMIN_EMAIL, hashPassword(ADMIN_PASSWORD, ADMIN_EMAIL));
  console.log(`Carga da escola: conta de administração ${ADMIN_EMAIL}.`);
} else {
  seedDemo(store);
  console.log('Carga de demonstração (contas de teste).');
}
ensureMaster(store);

/** Texto entre aspas de dólar, com uma marca que não aparece no conteúdo */
const literal = (text: string) => {
  let tag = 'eg';
  while (text.includes(`$${tag}$`)) tag += 'x';
  return `$${tag}$${text}$${tag}$`;
};

const c = store.changes();
const lines = [
  '-- Gerado por "npm run supabase:seed" (server/seedSql.ts). Não edite e não versione.',
  'begin;',
  ...c.collections.map(col => `insert into public.collections (key, data) values (${literal(col.key)}, ${literal(JSON.stringify(col.data))}::jsonb) on conflict (key) do nothing;`),
  ...c.secretUpserts.map(s => `insert into public.secrets (user_id, password) values (${literal(s.userId)}, ${literal(s.password)}) on conflict (user_id) do nothing;`),
  'commit;',
  '',
];
writeFileSync(OUT, lines.join('\n'), 'utf8');
console.log(`${OUT}: ${c.collections.length} coleções, ${c.secretUpserts.length} senhas.`);
