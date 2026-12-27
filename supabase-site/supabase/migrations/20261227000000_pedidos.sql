-- Pedidos de demonstração do site público. Projeto Supabase SEPARADO do banco da escola.
-- Schema próprio, fora da API REST do Supabase: só a função "pedidos" e o dono (painel) leem.
create schema if not exists site;

create table if not exists site.pedidos (
  id uuid primary key,                      -- gerado no navegador: reenviar não duplica
  recebido_em timestamptz not null default now(),
  nome text not null check (char_length(nome) between 2 and 100),
  escola text not null check (char_length(escola) between 2 and 150),
  cidade_uf text not null check (char_length(cidade_uf) between 2 and 100),
  email text not null check (char_length(email) <= 254),
  telefone text check (char_length(telefone) <= 20),
  funcao text,
  mensagem text check (char_length(mensagem) <= 1000),
  origem text not null default 'direto',    -- página do site de onde veio o clique
  aviso_versao text not null,               -- versão do aviso de privacidade mostrada
  suspeito boolean not null default false,
  avisado_em timestamptz,
  -- Acompanhamento, preenchido pelo dono no painel
  etapa text not null default 'novo' check (etapa in
    ('novo', 'contatado', 'demo_marcada', 'demo_feita', 'piloto', 'cliente', 'sem_interesse', 'sem_resposta')),
  proximo_passo_em date,
  anotacoes text,
  guardar_ate date not null default (current_date + interval '12 months')::date
);
create index if not exists pedidos_guardar_ate_idx on site.pedidos (guardar_ate);

-- Contadores de limite: a chave é um código (HMAC) do IP, nunca o IP
create table if not exists site.limites (
  chave text primary key,
  contagem integer not null,
  expira_em timestamptz not null
);

create or replace view site.pedidos_abertos as
  select recebido_em, nome, escola, cidade_uf, email, telefone, funcao, mensagem, etapa, proximo_passo_em, anotacoes, id
  from site.pedidos
  where not suspeito and etapa not in ('cliente', 'sem_interesse', 'sem_resposta')
  order by proximo_passo_em nulls first, recebido_em;

alter table site.pedidos enable row level security;
alter table site.limites enable row level security;
revoke all on schema site from public, anon, authenticated;
revoke all on all tables in schema site from public, anon, authenticated;
