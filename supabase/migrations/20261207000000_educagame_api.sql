-- EducaGame: tabelas da API (server/api.ts) no Postgres do Supabase.
-- Mesmo modelo do servidor SQLite (server/store.ts): cada coleção é um documento JSON.
-- Só a função "api" (Edge Function) mexe nestas tabelas, pela conexão direta do banco.
-- O navegador NUNCA acessa estas tabelas: RLS ligado e nenhuma política, e nenhum privilégio
-- para os papéis públicos (anon / authenticated) da API REST do Supabase.

create table if not exists public.collections (
  key text primary key,
  data jsonb not null,
  -- Sobe a cada gravação: duas gravações ao mesmo tempo não se sobrescrevem
  version integer not null default 1,
  updated_at timestamptz not null default now()
);

-- Senhas: o hash do app (SHA-256 com o e-mail) protegido com scrypt e sal aleatório
create table if not exists public.secrets (
  user_id text primary key,
  password text not null,
  updated_at timestamptz not null default now()
);

-- Sessões: só a hash do token é guardada
create table if not exists public.sessions (
  token_hash text primary key,
  user_id text not null,
  impersonated_by text,
  created_at text not null,
  expires_at text not null
);
create index if not exists sessions_user_id_idx on public.sessions (user_id);
create index if not exists sessions_expires_at_idx on public.sessions (expires_at);

-- Bloqueio de login depois de várias senhas erradas (e-mail + IP)
create table if not exists public.login_failures (
  key text primary key,
  count integer not null,
  locked_until bigint not null
);

alter table public.collections enable row level security;
alter table public.secrets enable row level security;
alter table public.sessions enable row level security;
alter table public.login_failures enable row level security;

revoke all on public.collections, public.secrets, public.sessions, public.login_failures from anon, authenticated;
