# Análise do EducaGameEvolui: os 14 papéis do AI-PDLC

**Data:** 06/12/2026
**Método:** os cartões dos 14 agentes do repositório [aws-samples/sample-claude-code-agents-for-product-teams](https://github.com/aws-samples/sample-claude-code-agents-for-product-teams) foram aplicados ao código, em 5 subagentes paralelos.
**Escopo:** só leitura. Nenhum arquivo do app foi alterado.
**Verificação:** os achados marcados com ✔ foram conferidos à mão no código.

> Este relatório é um retrato do código em 06/12/2026. O texto original foi mantido abaixo. A seção "Situação em 07/12/2026" diz o que já foi resolvido.

---

## Situação em 07/12/2026

Conferido no código e nos testes depois dos commits `72f2d5b` e `8539953`.

**Veredito atualizado:**

| Uso | Situação |
|---|---|
| Demonstração ou piloto com dados fictícios | ✅ GO |
| Escola real | ⚠️ GO condicionado: os três bloqueadores estruturais foram resolvidos; faltam a 2ª etapa do banco e os pontos abertos abaixo |

**Bloqueadores estruturais:**

| # | Bloqueador | Situação |
|---|---|---|
| 1 | Dados presos no navegador | ✅ Usuários, notas, chamada, habilidades, vínculos, mensagens e busca ativa ficam no servidor (Supabase ou Node + SQLite). ⏳ Missões, entregas, loja, Boss Fight, financeiro, comunicados e eventos de herói ainda ficam no navegador |
| 2 | Autenticação contornável | ✅ Senha conferida no servidor com scrypt, sessão por token, bloqueio após 5 erros, regras por função no servidor |
| 3 | LGPD sem backend | ✅ Exclusão em cascata, consentimento do responsável, auditoria que o app não apaga, tabelas fechadas para a API pública. ⏳ RIPD e política de retenção ainda são documentos a escrever |

**Top 12 achados:**

| # | Achado | Situação | Prova |
|---|---|---|---|
| 1 | Senha mestra | ✅ Resolvido | `Compliance.test.ts`: "não existe senha mestra nem conta sem senha" |
| 2 | Login por parte do nome | ✅ Resolvido | Login exato no servidor; `Server.test.ts` |
| 3 | Entrada automática como aluno | ✅ Resolvido | `Server.test.ts`: "sem sessão não há dados" |
| 4 | Acesso por função só no menu | ✅ Resolvido no servidor | `AccessRules.ts`; `Server.test.ts` e `SupabaseEdge.test.ts` |
| 5 | Denúncias anônimas visíveis a todos | ✅ Resolvido | `SupportCenter.tsx` mostra ao aluno só as próprias |
| 6 | Aluno sem acesso ao Quadro de Missões | ✅ Resolvido | Item no menu do aluno |
| 7 | XP de sequência repetido | ✅ Resolvido | `EvolutionEngine.test.ts`: marcos de 7 e 30 dias uma única vez |
| 8 | Aprovação de missão fora do motor | ✅ Resolvido | `MissionEngine.test.ts`: aprovação pelo motor, sem XP em dobro, 0 XP continua 0 |
| 9 | Reenvio sem limite | ✅ Resolvido | Reenvio só depois de recusa; `MissionEngine.test.ts` |
| 10 | 39 erros de `rules-of-hooks` | ✅ Resolvido | `npm run lint`: 0 erros, 12 avisos |
| 11 | HTML das aulas sem sanitização | ⏳ Aberto | `CoursePlayer.tsx` ainda usa `dangerouslySetInnerHTML` |
| 12 | Datas em UTC | ⏳ Aberto | `Attendance.tsx` e `FinancialEngine.ts` ainda usam `toISOString()` |

**Outros pontos:**
- ✅ `leveledUp` no login e mais de um nível por concessão (`EvolutionEngine.test.ts`).
- ✅ Testes automáticos: 148 com Vitest, incluindo a API sobre um Postgres real.
- ✅ CI com `npm ci`, lint, typecheck e testes antes do deploy.
- ✅ Layout para celular: menu em gaveta; nenhuma tela passa da largura em 375px e 768px.
- ✅ Documentação unificada: README, PLANO, tasks e glossário atualizados; links `file:///x:/` trocados por links relativos.
- ✅ Site publicado com link no README.
- ⏳ Imagens: `public/` ainda tem cerca de 20 MB em PNG, usadas pelo Manual Pedagógico e pela tela de Status. Os heróis em si agora são desenhados pelo app.
- ✅ Tela de erro amigável (`ErrorBoundary.tsx`).
- ⏳ CHANGELOG, tag de versão e LICENSE.
- ❔ Não reverificados nesta revisão: XP repetido ao refazer aula, bônus de login em dobro, contraste WCAG e acessibilidade dos modais.

---

## Veredito geral

| Uso | Situação |
|---|---|
| Como **demo ou protótipo de portfólio** | ✅ **GO**, com banner "dados fictícios" |
| Como **produto para uma escola real** | ⛔ **NO-GO** |

As 9 entregas (A–I) existem no código e o motor de RPG tem boa base: funções puras, glossário e ADRs.

Três bloqueadores estruturais impedem o uso real:

1. **Os dados ficam no `localStorage` de cada navegador.** Professor, aluno e família, cada um no seu aparelho, nunca veem os mesmos dados. Na prática, Portal da Família, Mensagens e Chamada só funcionam na mesma máquina.
2. **A autenticação pode ser contornada.** Há senha-mestra, login por correspondência parcial e RBAC aplicado só na interface.
3. **O app trata dados de menores** (LGPD, Art. 14) sem backend, consentimento, retenção ou exclusão em cascata.

**Recomendação do Product Sponsor: iterar, sem dobrar a aposta.** A sequência sugerida:

1. Estabilizar o núcleo.
2. Corrigir a economia de XP.
3. Fazer um spike de backend (Supabase/Firebase) antes de qualquer piloto.

---

## Top 12 achados críticos (consolidados entre os papéis)

| # | Sev. | Achado | Onde | Papéis |
|---|---|---|---|---|
| 1 | 🔴 | ✔ A senha `estudar123`/`estuda123` funciona em **qualquer** conta, inclusive admin. Conta sem hash aceita qualquer senha. | `src/engine/AuthUtils.ts:82-87` | Sec, QA, Dev, PO |
| 2 | 🔴 | Login por pedaço de nome ou e-mail: um e-mail com "escola" ou "aluno" cai no primeiro aluno. | `src/context/AuthContext.tsx:92-106` | Sec, QA |
| 3 | 🔴 | Auto-login como `user-student` quando não há sessão, então logout + reload volta logado. | `src/db/database.ts:70-71` | Sec, QA |
| 4 | 🔴 | RBAC só no menu: `renderTabContent` não verifica o papel. Editar o localStorage também transforma qualquer um em ADMIN. | `src/App.tsx:76-158` | Sec, Arch, QA, PO |
| 5 | 🔴 | ✔ Denúncias anônimas de bullying ficam visíveis para **todos os alunos**. | `src/components/SupportCenter.tsx:124` | PM, CS |
| 6 | 🔴 | ✔ O aluno não consegue abrir o Quadro de Missões: `mission-board` só existe no roteador, não no menu. | `src/App.tsx:142`, `src/layouts/DashboardLayout.tsx:86-110` | PO |
| 7 | 🟠 | ✔ A deduplicação do marco de streak procura "7"/"30" em títulos que não contêm esses números. Resultado: +200/+500 XP repetidos. | `src/engine/EvolutionEngine.ts:278,290` | Dev, QA |
| 8 | 🟠 | A aprovação de missão pula o motor (`db.reviewMissionSubmission`): não sobe de nível, não deduplica, perde o bônus M3 e converte 0 XP em 100. O `MissionEngine.reviewSubmission` ficou como código morto. | `src/pages/Instructor/MissionEditor.tsx:229`, `src/db/database.ts:500-564` | Dev, QA, PO |
| 9 | 🟠 | Missão recusada pode ser reenviada sem limite, e cada aprovação paga XP. | `src/engine/MissionEngine.ts:39,51` | QA |
| 10 | 🟠 | ✔ 39 erros de `rules-of-hooks` no oxlint (`return null` antes dos `useState`). | SupportCenter, ClassBossFight, InventoryShop, SkillTree | Dev |
| 11 | 🟠 | XSS armazenado: `dangerouslySetInnerHTML` sem sanitização. Também `iframe` e `href` sem allowlist, e o app não tem CSP. | `src/pages/Student/CoursePlayer.tsx:358,332`, `src/components/SupportCenter.tsx:334` | Sec |
| 12 | 🟠 | Datas em UTC: a partir das 21h (BRT), a fatura do dia vira OVERDUE e a chamada é gravada no dia seguinte. | `src/engine/FinancialEngine.ts:16`, `src/pages/Instructor/Attendance.tsx:9` | Dev, QA |

Outros bugs de lógica:

- `performDailyCheck` devolve `leveledUp` sempre `false`, então o modal de level-up no login nunca abre (`EvolutionEngine.ts:149`).
- `grantXp` sobe só 1 nível por chamada.
- O XP de aula ou exercício é concedido de novo a cada repetição (`CoursePlayer.tsx:179-199, 254-264`).
- O bônus de login é pago em dobro (`AuthContext.tsx:53` + `Home.tsx:556`).

---

## Por papel

### 🎯 Product Sponsor
- **Quem paga e quem usa:** a escola paga (B2B). Aluno, professor e família usam, e a família é quem influencia a renovação.
- **Riscos:**
  - os dados não são compartilhados entre os perfis;
  - LGPD;
  - escopo dispersado: Loja, Boss Fight, Skill Tree, Ouvidoria e os papéis Coordenação/Direção entraram fora da Fase 1;
  - os documentos marcam tudo como "✅ Concluído".
- **Decisões que cabem a um humano:**
  1. Financiar o backend e assumir a LGPD, ou declarar o projeto como demo.
  2. Definir o segmento e o modelo de cobrança.
  3. Congelar os extras até o núcleo ser validado.

### 📋 Product Owner (backlog priorizado)
1. Persistência compartilhada entre dispositivos.
2. Remover a senha-mestra e o login por correspondência parcial.
3. Aba "Missões" no menu do aluno.
4. Aprovação via `reviewSubmission`/`grantXp`, idempotente.
5. Missão de Boas-Vindas independente do curso `course-react` (hoje a aluna Juliana nunca a vê).
6. Guarda de papel no roteador.
7. Tarefas diárias sem XP autodeclarado.
8. Mensagens restritas ao professor do dependente.
9. Testes unitários das regras B1, F1, H1 e de `grantXp` no CI.

### 📐 Business Analyst (rastreabilidade e regras)

**Entregas:**
- A, B, D, E e F estão OK.
- C, G e H estão parciais.
- I tem falha de segurança.

**Regras conflitantes entre documentação e código:**

| Regra | O que diz a documentação | O que faz o código |
|---|---|---|
| XP de exercício | README: 30 XP | 75 XP |
| Bônus M3 | README: "+50%"; texto do código: "em dobro" | soma 100% |
| RBAC | README: 5 papéis | 7 papéis, com várias divergências de acesso no menu |

**Outras divergências:**
- O operador do Financeiro está indefinido: Admin, Instrutor ou Coordenação.
- O instrutor vê **todos** os responsáveis em Mensagens (`DirectMessaging.tsx:24`), não só os dos próprios alunos.
- Glossário desatualizado: faltam Moedas, Missão de Herói, os tipos CHALLENGE/PROJECT/QUIZ/BOSS_FIGHT e os papéis COORDINATOR/DIRECTOR.

### 🏗️ Architect
- **Camadas:** a separação entre camadas existe só no nome. As páginas chamam `db.*` direto e a regra de negócio vazou para o `database.ts`.
- **Roteamento:** é um `switch(activeTab)` sem URL, sem deep-link e sem botão voltar.

**NFRs:**

| NFR | Atendido? | Detalhe |
|---|---|---|
| Limite de ~5 MB | ❌ | Não trata `QuotaExceededError`; o log de atividades cresce sem limite |
| Multi-dispositivo | ❌ | — |
| Concorrência entre abas | ❌ | Last-write-wins, sem evento `storage` |
| Migração de schema | ⚠️ parcial | Sem versão de schema; backfills engolem erros |

- **Assets:** 22 PNGs somam cerca de 20 MB (≈1 MB cada), sem `loading="lazy"`. Em WebP, no tamanho real de exibição, ficariam abaixo de 50 KB cada.
- **Caminho recomendado:**
  1. Criar uma interface `Repository` assíncrona.
  2. Migrar para Supabase (Postgres, Auth, RLS).
  3. Levar XP e financeiro para funções no servidor, idempotentes por chave.
- **ADRs que faltam:** persistência, versionamento de schema, auth/authz, fuso horário, idempotência de recompensas, roteamento e orçamento de assets.

### 💻 Developer
- `tsc -b --noEmit`: ✅ passa.
- `oxlint`: ❌ 39 erros e 8 avisos.
- Arquivos grandes: `UserManagement.tsx` (70 KB), `Profile.tsx` (46 KB), `Home.tsx` (46 KB). Há 1.831 `style={{}}` inline.
- Há 3 implementações divergentes de "conceder recompensa": `database.ts:522`, `MissionBoard.tsx:68` e `CoursePlayer.tsx:65`.

**Top 5 refactors:**

| # | Refactor | Esforço |
|---|---|---|
| 1 | `RewardService` único e idempotente, com testes | M |
| 2 | Módulo de datas com fuso fixo | P |
| 3 | Repository genérico com versão de schema e tratamento de quota | M |
| 4 | Remover a senha-mestra e criar guarda de rota | M |
| 5 | Quebrar os arquivos gigantes e corrigir os hooks | G |

### 🔐 Security & Compliance
**STRIDE:** os seis vetores estão abertos, porque toda a confiança está no cliente.

**Hash de senha:**
- É SHA-256 de uma passada, com o e-mail como sal e sem limite de tentativas.
- Os hashes ficam legíveis no localStorage, o que torna a força bruta offline trivial.

**LGPD:**
- `deleteUser` deixa órfãos (mensagens, vínculos, faturas, frequência).
- Não há consentimento, base legal, retenção, exportação nem DPO.

**Antes de usar dados reais:**
- consentimento do responsável;
- RIPD;
- canal do titular;
- auditoria imutável no servidor;
- DOMPurify + CSP.

### 📈 Site Reliability Engineer
**Observabilidade:** zero. Não há ErrorBoundary, `window.onerror` nem Sentry.

**Riscos do localStorage:**
- Limpar o cache faz perder tudo, e não há backup.
- `JSON.parse` sem try/catch: um dado corrompido derruba o app ou leva a sobrescrever tudo com o seed.

**Pipeline de CI:**
- usa `npm install` em vez de `npm ci`;
- não roda lint nem testes;
- faz deploy automático em todo push na `main`;
- as actions estão fixadas por tag, não por SHA.

**SLOs propostos (com backend):**
- disponibilidade de 99,5%;
- p95 abaixo de 500 ms em leituras;
- RPO ≤ 24 h e RTO ≤ 4 h;
- LCP p75 abaixo de 2,5 s em 4G.

**Ações imediatas:**
- ErrorBoundary;
- try/catch na persistência;
- exportar/importar backup em JSON;
- lint e testes no CI.

### 🧪 QA / Tester
**Stack sugerida:**
- **Vitest:** motores, com `vi.setSystemTime`;
- **Testing Library:** componentes;
- **Playwright:** fluxos E2E por perfil em mobile;
- **axe-core:** acessibilidade.

**Casos de teste suspeitos de falhar** (15 no total, os principais):
- senha-mestra;
- login parcial;
- trim inconsistente da senha (criada sem trim, verificada com trim);
- farm de XP no streak;
- mutação do objeto de entrada em `grantXp`;
- reenvio infinito de missão;
- OVERDUE às 21h;
- JSON corrompido apagando usuários (`database.ts:57-58`);
- RBAC via `setActiveTab`.

### 🎨 UI/UX Designer
**Contraste WCAG AA:**

| Cor | Contraste | Situação |
|---|---|---|
| `--text-tertiary` | 3,5:1 | falha |
| `--success` | 1,8:1 | falha |
| `--warning` | 1,7:1 | falha |
| `--danger` | 2,7:1 | falha |

**Acessibilidade:**
- Só 39 `aria-label` para 192 botões.
- 116 campos de formulário para 30 labels.
- Modais sem `role="dialog"`, sem trap de foco e sem fechar com Esc.
- `outline: none` remove o foco visível.

**Mobile:**
- Há um único `@media`, e a sidebar de 290px empilha em cima do conteúdo.
- Grids fixos quebram em 375px, incluindo as Mensagens usadas pela família.

**Linguagem e conteúdo:**
- Não há adaptação por faixa etária: "Necromante… véu entre vivos e mortos" não cabe para menores de 10 anos.
- Há erros de acentuação ("Dedicacão", "constelacao").

### 🗓️ Project Manager
**Status do repositório:**
- 40 commits de um único autor, entre 18 e 24/07/2026.
- Sem nenhum commit há cerca de 4,5 meses.
- 27 arquivos modificados e não commitados (+2.297/−592 linhas).

**RAID:**
- bus factor 1;
- zero testes;
- WIP sem commit corre risco de se perder;
- falta backend.

**Iterações propostas:**
1. Estabilizar: commitar o WIP, corrigir hooks e SupportCenter, CI com lint e tsc, testes dos engines.
2. Release v0.1.0: assets em WebP, CHANGELOG e tag, demo atrás de uma flag.
3. Spike de backend e escola piloto.

### 🚀 Release Manager
- Versão `0.0.0`, sem tags e sem CHANGELOG.
- **Go/no-go:**
  - [ ] working tree limpo;
  - [ ] CI verde;
  - [ ] bump de versão + CHANGELOG + tag;
  - [ ] orçamento de assets;
  - [ ] smoke test dos 7 perfis;
  - [ ] migração de schema testada.
- **Rollback:** `git revert` + push. Adicionar `workflow_dispatch` para poder redeployar uma tag. Atenção: o localStorage dos usuários não volta atrás.
- **Versionamento:** SemVer 0.x + Conventional Commits (já em uso) + release-please.

### ✍️ Technical Writer
**Documentos que se contradizem:**
- `tasks.md:4` diz "Pendentes", e as linhas 17-20 do mesmo arquivo dizem "Concluídas".
- As letras das entregas C e D divergem entre `tasks.md` e `README.md`.
- O PLANO cita `crypto.subtle`, mas o código usa SHA-256 em JS puro.
- O RBAC do README tem 5 papéis; o código tem 7.

**Links e arquivos:**
- Links `file:///x:/...` quebrados no `tasks.md` e no PLANO (drive X:, mas o repositório está em W:).
- PDF duplicado na raiz.

**Lacunas:**
- guia do usuário por perfil;
- CHANGELOG, CONTRIBUTING e LICENSE;
- link do site publicado;
- nota de segurança e privacidade;
- links para as ADRs 0001 e 0003;
- `.editorconfig`/`.gitattributes` para o encoding.

### 📣 Sales & Marketing (concorrentes não verificados)
- **ICP:** escolas privadas pequenas e médias (200 a 1.500 alunos), Fundamental II e Médio, e cursos livres de tecnologia.
- **Diferencial:** ERP e gamificação RPG nativos num único produto, com white-label e assistente de aula sem custo de LLM.
- **Concorrentes:** ClassDojo, Classcraft, Agenda Edu, ClassApp, Sponte, Proesc, Gennera.
- **Preço hipotético por aluno/mês:**

  | Plano | Preço |
  |---|---|
  | Essencial | R$ 4–6 |
  | Completo | R$ 9–14 |
  | Implantação | R$ 1,5–3 mil |

- **Ressalva:** sem backend, o produto não é vendável.

### 🤝 Customer Support / Success
- **Canal de suporte:** não existe canal escola→fornecedor. O SupportCenter é um canal aluno→equipe.
- **Onboarding:** existe só para alunos e reaparece em cada dispositivo.
- **Health score proposto:**

  | Peso | Indicador |
  |---|---|
  | 30% | chamada lançada |
  | 25% | alunos ativos (WAU) |
  | 15% | missões |
  | 15% | acesso das famílias |
  | 10% | faturas |
  | 5% | NPS |

**Tickets previsíveis:**
- "Não vejo as notas do meu filho" (dados em outro aparelho);
- "Perdi meu XP";
- "Esqueci a senha";
- "Fatura atrasada mas já paguei".

---

## Plano de ação sugerido

**Sprint 1, estabilização (≈1 semana):**
1. Commitar o WIP em commits temáticos.
2. Corrigir o vazamento de denúncias anônimas, os 39 erros de hooks e a aba Missões do aluno.
3. Corrigir a deduplicação do streak, `leveledUp`, a aprovação via motor e o reenvio de missão recusada.
4. CI: `npm ci`, oxlint, tsc e Vitest nos engines.

**Sprint 2, demo apresentável (≈1 semana):**
1. Remover a senha-mestra e o login parcial, e criar guarda de rota por papel.
2. Fuso fixo em datas, ErrorBoundary e try/catch na persistência.
3. Assets em WebP, contraste AA, layout mobile e modais acessíveis.
4. Unificar README/PLANO/tasks, criar CHANGELOG e tag `v0.1.0`.

**Fase seguinte, produto (decisão do Sponsor):**
1. Backend (Supabase), RBAC na API, XP e financeiro no servidor.
2. Pacote LGPD: consentimento, retenção, exclusão em cascata e RIPD.
3. Escola piloto e health score.
