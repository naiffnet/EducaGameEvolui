# EducaGame no Supabase (plano gratuito)

O site continua no GitHub Pages. O banco de dados e as regras de acesso ficam no Supabase:

```
Celular / computador
   │  https://naiffnet.github.io/EducaGameEvolui/   (GitHub Pages: só o site)
   ▼
Supabase (região São Paulo, plano Free)
   ├─ Edge Function "api"  → server/edge.ts: login, regras por função (AccessRules), auditoria
   └─ Postgres             → tabelas collections, secrets, sessions, login_failures
```

- A função usa **a mesma API e as mesmas regras** do servidor da escola (`server/api.ts`, ADR 0006 e 0007).
- O navegador **nunca** lê as tabelas direto: elas têm RLS ligado, sem nenhuma política e sem acesso para os papéis públicos.
- As senhas ficam só na tabela `secrets`, protegidas com scrypt.

## Limites do plano gratuito

- **Banco:** 500 MB. Isso cabe muitas escolas pequenas, porque os documentos são texto.
- **Pausa:** o projeto é pausado depois de **uma semana sem uso** (por exemplo, nas férias). O Supabase avisa por e-mail antes. Para reativar, basta entrar no painel.
- **Projetos:** até 2 ativos. Use um para teste e um para produção.
- **Backup:** não conte com backup automático no plano gratuito. Veja a seção "Backup" abaixo.

## Passo a passo (uma vez)

Rode os comandos no terminal, dentro da pasta do projeto. **Senhas e conexões nunca vão para o chat nem para o git.**

> **Windows:** se o PowerShell disser que "a execução de scripts foi desabilitada", use `npx.cmd` e `npm.cmd` no lugar de `npx` e `npm`. É o mesmo programa, sem mexer na segurança do Windows.

Projeto do EducaGame: **drnuggxzxjiyzmonokxt** (Plataforma EducaGames), configurado em 2026-12-07 com os dados de demonstração.

1. **Criar o projeto**
   - Entre em <https://supabase.com>. Dá para usar a conta do GitHub.
   - Clique em **New project** e preencha:
     - Nome: `educagame`
     - Região: **South America (São Paulo)**
     - Plano: **Free**
   - Gere a senha do banco e guarde num lugar seguro.

2. **Ligar o projeto a esta pasta**

   O *project ref* é o código que aparece no endereço do painel: `https://supabase.com/dashboard/project/<ref>`. O login abre o navegador; se o terminal pedir a senha do banco, digite nele (nunca no chat).

   ```powershell
   npx supabase@latest login
   ```
   ```powershell
   npx supabase@latest link --project-ref SEU_PROJECT_REF
   ```

3. **Criar as tabelas** (a partir de `supabase/migrations/`)
   ```powershell
   npm run supabase:db
   ```

4. **Carregar os dados iniciais**
   - O comando gera `supabase/seed.generated.sql` (fora do git, porque tem as senhas protegidas) e o aplica pelo próprio Supabase CLI. Não é preciso a senha do banco.
   - Banco **de teste**, com as contas de demonstração:
     ```powershell
     npm run supabase:seed
     ```
   - Banco **da escola**, só com a conta de administração. Defina as duas variáveis no terminal antes; elas valem só para aquela janela:
     ```powershell
     $env:ADMIN_EMAIL = 'direcao@suaescola.com'; $env:ADMIN_PASSWORD = 'uma-senha-forte'; npm run supabase:seed
     ```
   - Rodar de novo não apaga nem substitui nada (`on conflict do nothing`). A conta master sempre é garantida.

5. **Publicar a função**
   ```powershell
   npm run supabase:deploy
   ```
   - Por padrão, só o site `https://naiffnet.github.io` pode chamar a função.
   - Para testar também no computador, libere o endereço local:
     ```powershell
     npx supabase@latest secrets set ALLOWED_ORIGINS=https://naiffnet.github.io,http://localhost:5173
     ```

6. **Apontar o site para o Supabase**
   - No GitHub, abra **Settings → Secrets and variables → Actions → aba Variables → New repository variable** e crie:
     - Nome: `VITE_API_URL`
     - Valor: `https://SEU_PROJECT_REF.supabase.co/functions/v1/api`
   - Esse endereço é público, não é senha.
   - Rode a publicação de novo, com um push ou pelo botão **Re-run** em Actions.
   - Para testar no computador antes, libere o endereço local (passo 5), crie o arquivo `.env.local` com a linha `VITE_API_URL=...` e rode `npm run dev`.

7. **Testar**
   - Abra o site e entre com uma conta de demonstração. As senhas estão em `src/db/seedData.ts`, na constante `SEED_DEMO_PASSWORD`.
   - Abra o site em outro aparelho: os dados agora são os mesmos.

## Atualizações

- **O código da API mudou** (`server/`, `src/engine/`): rode `npm run supabase:deploy` **antes** de publicar o site. A API nova aceita o app antigo, mas o app novo precisa da API nova.
- **Há uma nova migração em `supabase/migrations/`:** rode `npm run supabase:db`.
- **O site:** é publicado sozinho a cada push na `main`, como antes.

## Backup

- No painel do Supabase, abra **Database → Backups** e confira o que o seu plano oferece.
- Para ter uma cópia própria, gratuita: `npx supabase@latest db dump --remote --data-only -f backup.sql` (não deixe o arquivo dentro do projeto).
- Guarde a cópia num lugar protegido: ela tem dados de crianças (LGPD).

## O que fica só no navegador

O catálogo da loja. Todo o resto vai para o banco.

Missões, entregas, chefões, moedas, Diário do Herói, treino, observações, guildas, temporadas, trocas e eleições vão para o banco (ver ADR 0009 e ADR 0010). Num banco que já existia, eles começam vazios: o professor cria os primeiros pelo app.

Cursos, comunicados, financeiro e ouvidoria também vão para o banco (ADR 0013). Num banco que já existia, abra o Painel do Gestor em um aparelho que já usava o sistema e envie os registros guardados. Comece pelos cursos: notas e missões dependem deles.
