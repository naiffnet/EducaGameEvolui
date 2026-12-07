# ADR 0007: Supabase gratuito rodando a mesma API

Status: Aceita · Data: 2026-12-07

## Contexto

O MVP precisa funcionar de verdade, com os mesmos dados em todos os aparelhos e **sem nenhum custo**. Opções avaliadas:

- **Vercel (Hobby):** proíbe uso comercial.
- **Baserow:** no plano gratuito são 3.000 linhas, e a chamada de uma escola passa disso em dias. Também não tem permissão por linha, que é exigida para dados de menores.
- **Oracle Always Free:** a Oracle pode recuperar máquinas com pouco uso de processador, e um app escolar é leve.
- **Supabase Free:** Postgres na região São Paulo, Edge Functions e 500 MB. O projeto pausa depois de uma semana sem uso.

O usuário escolheu **site no GitHub Pages + banco no Supabase**.

## Decisão

**Mesma API, outro banco**
- A API de `server/api.ts` passa a depender da interface `DataStore` (`server/dataStore.ts`), e não mais do SQLite.
- Há duas implementações:
  - `Store`: SQLite, para o servidor da escola (ADR 0006);
  - `SnapshotStore`: os dados de uma requisição em memória, carregados do Postgres e gravados no fim, numa transação (`server/postgres.ts`).
- As regras de acesso (`AccessRules`) e os testes continuam valendo para os dois.

**Edge Function `api`**
- O arquivo `server/edge.ts` é a API como função web padrão (Request → Response).
- Ele é empacotado em `supabase/functions/api/dist/edge.js` e publicado com `npm run supabase:deploy`.
- Ele não usa o JWT do Supabase: a sessão é o token do próprio EducaGame, como no servidor Node.

**Gravações simultâneas**
- Cada coleção tem um número de `version`.
- Se outra gravação chegou antes, a requisição é refeita do zero, até 3 vezes.
- Se não der, a resposta é 409.

**Bloqueio de login**
- O bloqueio depois de 5 senhas erradas foi para o banco (`login_failures`).
- Antes ficava na memória do servidor, que numa Edge Function não dura entre requisições.

**Tabelas fechadas**
- As tabelas têm RLS ligado, sem nenhuma política, e os papéis `anon` e `authenticated` não têm acesso a elas.
- Só a função as acessa, pela conexão direta do banco (`SUPABASE_DB_URL`).

**Site**
- No GitHub Actions, o build usa a variável `VITE_API_URL`.
- Sem ela, o site continua em modo de demonstração.

## Consequências

**Carga de cada requisição**
- Cada requisição lê todas as coleções protegidas.
- Para o piloto isso é pequeno. Se crescer, o próximo passo é ler só as coleções da rota e guardar a auditoria numa tabela própria, que hoje é um documento que só cresce.

**Plano gratuito**
- O projeto pausa nas férias se ninguém usar.
- Backup automático não é garantido. Ver `docs/SUPABASE.md`.

**GitHub Pages**
- Os termos do GitHub não permitem SaaS comercial.
- Quando o produto for vendido, o site estático deve ir para uma hospedagem que permita uso comercial, como o Cloudflare Pages. O Supabase não muda.

**Ainda não verificado**
- A função não foi testada no Deno do Supabase antes da primeira publicação.
- Os testes rodam a mesma API sobre um Postgres de verdade (PGlite) e o pacote gerado foi conferido no Node.

**Sem mudança**
- O servidor Node + SQLite continua disponível para a rede local do colégio.
