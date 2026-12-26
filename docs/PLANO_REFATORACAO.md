# Plano de refatoração

Levantamento de 25/12/2026, sobre o commit `8796616`. Situação: **todas as fases concluídas** (0 a 7) e os 10 defeitos corrigidos.

**Objetivo:** tirar o que não tem função e dividir o que está grande demais, sem mudar o que o usuário vê.
Correções de comportamento ficam em commits próprios (seção "Defeitos encontrados").

## Diagnóstico

O código morto em sentido estrito é pequeno: não há arquivo de código sem uso, e o compilador já barra variáveis e
imports sobrando. O peso está em **arquivos de imagem, duplicação e componentes gigantes**.

| Medida | Hoje |
|---|---|
| Exports sem nenhum uso | 8 (cerca de 40 linhas) |
| Exports usados só dentro do próprio arquivo | 91 |
| Funções/componentes com mais de 150 linhas | 43 (a maior: `Profile`, 974) |
| `style={{…}}` no JSX | 2.516 |
| `any` | 21 |
| `src/db/database.ts` | 1.204 linhas, um objeto com todos os domínios, importado por telas, componentes e contextos |
| Imagens em `public/pixel_art` | 19,8 MB (22 arquivos; 11 nunca referenciados) |
| Telas carregadas sob demanda | nenhuma (`App.tsx` importa todas) |

**O que já está bom e não muda:** `src/engine` é puro e não importa telas nem banco; `server/` reaproveita `engine`,
`types` e as sementes; o texto da BNCC já é baixado só quando necessário.

**Testes:** tipos sem erro, lint com 12 avisos, 148 testes. Na execução normal, 4 de `SupabaseEdge.test.ts` falharam por
tempo: o `beforeEach` cria um Postgres em memória a cada teste e passa dos 10 s padrão nesta máquina. Com limite de
60 s, os 12 passam.

## Regras da execução

- Uma fase por vez, com commit no fim de cada uma. Cada commit passa em `typecheck`, `lint`, `test` e `build`.
- Mover código e mudar comportamento nunca vão no mesmo commit.
- As chaves `lms_*` e o formato dos dados salvos não mudam: há dados em navegadores e no Supabase.
- `server/` é publicado à parte: mudou `types`, `engine` ou `db/seedData`, rodar também `build:server` e `supabase:build`.

## Fase 0: rede de segurança (concluída)

1. Em `tests/SupabaseEdge.test.ts`, criar o Postgres uma vez (`beforeAll`) e limpar as tabelas entre os testes. Se algum
   teste depender de banco novo, manter o banco por teste e aumentar só o `hookTimeout` desse arquivo.
2. Criar `tests/Database.test.ts` com o comportamento atual do `db` que ainda não tem teste: excluir usuário, avaliar
   missão, avaliar habilidade, chamada, matrícula e encerramento do ano.
3. Teste de navegação: todo item do menu de cada perfil abre uma tela existente.

**Pronto quando:** `npm test` passa 3 vezes seguidas sem falha de tempo.

## Fase 1: remover o que não tem função (concluída)

| Item | Onde |
|---|---|
| `isStreakBroken`, `getActivityLog`, `addActivityLog`, `ActivityLogEntry`, `ACTIVITY_LOG_KEY` | `engine/EvolutionEngine.ts` |
| `OPEN_CASE_STATUSES` | `engine/AttendanceRisk.ts` |
| `SPRITE_SIZE` | `engine/PixelHeroSprite.ts` |
| `MILESTONE_TYPE_LABELS`, `SKILL_CATEGORY_LABELS` | `types/index.ts` |
| Tipo `Api` | `server/api.ts` |
| `db.updateMissionSubmission` | `db/database.ts` |
| Campos nunca lidos: `Mission.relatedLessonId`, `Mission.submissionFormat`, `MissionSubmission.studentName`, `MissionSubmission.evidenceLink`, `YearClosingRow.note` | `types/index.ts` |
| `badge` e `badgeColor` do menu (nenhum item usa) | `layouts/DashboardLayout.tsx` |
| Abas repetidas que nenhum menu abre: `pedagogical-management`, `inventory-shop`, `grade-book`, `academic-history` | `App.tsx`, `config/modules.ts` |
| Migração repetida: `ensureEvolutionData` e `migrateEvolutionFields` tinham a mesma regra; ficou só `withEvolutionFields`, chamada ao abrir o app (modo local) e ao carregar a conta | `db/database.ts` |
| `App.css` (só um comentário) e `src/assets/` inteiro (`hero.png`, `react.svg`, `vite.svg`) | `src/` |
| `public/icons.svg` | `public/` |
| Classes `table-scroll`, `btn-icon-only`, `accessibility-bar`, `video-placeholder`; animações `xp-float`, `level-up-glow` | `index.css` |
| 11 imagens `*_FEMALE.png` (cerca de 10 MB) | `public/pixel_art/` |
| PDF da raiz, idêntico ao de `docs/blueprint/` (mesmo hash) | raiz |

Depois, tirar o `export` dos símbolos usados só no próprio arquivo, mantendo os que os testes importam. `createEdgeHandler`
**fica**: quem usa é a função do Supabase, por meio do pacote gerado.

**Dependem de decisão** (ver o fim): as outras 11 imagens, a pasta `.agents/` e o campo `generalObservations`.

## Fase 2: juntar o que está repetido (concluída)

| Novo módulo | Substitui |
|---|---|
| `config/roles.ts` | Nome e cor do perfil em `Header`, `Profile` e `UserManagement`, que hoje divergem ("Coordenador" e "Coordenação") |
| `engine/HeroFactory.ts` | Atributos e habilidade inicial por classe, copiados em `Profile` e `UserManagement`, com terceira versão em `Home` |
| `lib/dates.ts` | Cerca de 25 formatações de data soltas e as várias formas de obter "hoje" |
| `lib/download.ts` | `download()` copiada em `ReEnrollment` e `SchoolIndicators` |
| `lib/ids.ts` | Geração de ids com `Date.now()` e `Math.random()` |
| `components/ui/Modal.tsx` | 10 janelas montadas à mão (8 previstas, mais `LevelUpModal` e a de nível do `CoursePlayer`); foco, Tab, Esc e `aria-modal` iguais em todas |
| `components/ui/`: `Tabs`, `ProgressBar`, `PasswordField`, `EmptyState` | Blocos repetidos nas telas |

Mudanças visíveis: "Coordenador" e "Diretor" viraram "Coordenação" e "Direção" no cabeçalho e no Perfil; a janela de nota ganhou o
botão de fechar; as abas da Manutenção usam o mesmo desenho das do editor de missões. O herói inicial de `Home` continua como
estava (defeito 3), e `Profile`, `FamilyPortal` e `UserManagement` mantêm as próprias abas até a fase 5.

`lib/dates.ts` também resolve o fuso de Brasília, pendência que estava em `tasks.md`.

## Fase 3: dividir o banco (concluída)

```
src/db/
  storage.ts          readJson, writeJson e chaves
  collection.ts       listar, salvar, inserir, atualizar e remover (genérico)
  initialize.ts       semente e migração
  repositories/       users, courses, academic, attendance, missions, guardians, surveys,
                      yearClosings, invoices, communication, shop, bossFights, support,
                      skills, heroEvents, audit, config, session
  services/           reviewMission, assessSkill, accounts, reset (mexem em vários domínios)
  seeds/              dados iniciais por assunto, reunidos em seedData.ts
  database.ts         só reúne tudo em `db` (1.144 → 54 linhas)
```

- `db` continua com os mesmos métodos, então as telas não mudam nesta fase.
- `initializeDB` vira uma tabela `[chave, semente]`, como `initializeLocalOnly` já fazia.
- `seedData.ts` é dividido por domínio, mantendo `db/seedData.ts` como ponto de entrada para o servidor.
- `types/index.ts` (714 linhas) é dividido por domínio, com reexportação no `index.ts`.

Conferência: banco antigo e novo receberam as mesmas 27 mil operações sorteadas (os 103 métodos, nos modos local e
servidor, inclusive com dados salvos ilegíveis), com os mesmos retornos e os mesmos dados gravados.

Fazer antes da Entrega S de `tasks.md`: levar missões, loja e financeiro para o servidor fica mais simples com um
repositório por domínio.

## Fase 4: navegação e carregamento (concluída)

- `config/tabs.ts` e `config/navigation.ts`: lista de abas e menus por perfil como dados (as 223 linhas de `getNavGroups`).
- `routes.tsx`: tabela `aba → tela`, com `React.lazy`, no lugar do `switch` de `App.tsx`. O id da aba vira um tipo, e
  aba inexistente passa a dar erro de compilação.
- `DashboardLayout` dividido em `Sidebar`, `SidebarGroup`, `SidebarBrand` e `SidebarFooter`.
- `ErrorBoundary` em volta das telas: necessário com carregamento sob demanda e já pendente em `tasks.md`.

Resultado: o JavaScript baixado ao abrir o site caiu de 875 para 388 kB. O HTML do menu ficou idêntico ao anterior em
768 combinações de perfil, módulos e tamanho de tela. Novidades visíveis: "Carregando tela…" na primeira vez que uma tela
abre e um aviso com botão de recarregar quando ela falha.

## Fase 5: dividir as telas grandes (concluída)

Cada tela vira uma pasta: a página só organiza, um hook cuida dos dados e as partes ficam em componentes próprios.
Um commit por tela, nesta ordem:

| Tela | Linhas | Divisão |
|---|---|---|
| `Admin/UserManagement` | 1.305 | 4 janelas já separáveis, filtros, tabela, formulário de cadastro, `useUserManagement` |
| `Profile` | 1.040 | Faixa do topo e uma parte por aba (geral, histórico, pareceres, RPG) |
| `Student/Home` | 930 | Catálogo, evolução, `useCourseCatalog`; missão de boas-vindas vai para `services/` |
| `Admin/CourseEditor` | 800 | Lista, dados do curso, módulos e aulas, assistente de aula |
| `Instructor/MissionEditor` | 800 | Formulário, lista, fila de avaliação |
| `Student/CoursePlayer` | 750 | Conteúdo, exercício, menu de aulas, `useLessonProgress` |
| `Guardian/FamilyPortal` | 596 | Uma parte por aba |
| `components/SupportCenter` | 573 | Atendimento e ouvidoria |

Resultado: o maior arquivo dessas telas tem 226 linhas (`ProfileBanner`). A versão anterior e a nova foram usadas lado a
lado, com roteiros e cliques sorteados, e terminaram com o mesmo HTML, os mesmos avisos e os mesmos dados gravados. A
escolha de classe por aluno ainda sem herói não entrou nessa comparação.

Depois das 8 principais, as outras telas acima de 300 linhas foram divididas do mesmo jeito, uma por commit:
`PedagogicalDashboard`, `ClassBossFight` (vocabulário mantido), `AttendanceFollowUp`, `GradeBook`, `AcademicHistory`,
`Financial`, `SystemStatus`, `DailyDashboard`, `SkillCatalogEditor` e `HeroGallery`.

`Admin/Dashboard` (436 linhas) foi removida: nenhum menu levava a ela, o gráfico semanal tinha números fixos e os pareceres são
feitos no Perfil.

`GamificationManual` foi a última: as imagens deram lugar ao `PixelHero` e a tela foi dividida. Nenhuma tela passa de 300 linhas.
Fora das telas, `PixelHeroSprite.ts`, `HeroCatalog.ts` e `bnccHabilidades.ts` são grandes por serem desenho e dados; não vale dividir.

## Fase 6: estilos (concluída)

- `index.css` virou `tokens`, `base`, `layout`, `components` e `header`, em `src/styles/`.
- 840 estilos inline repetidos, em 166 arquivos, viraram classes de `utilities.css`. Ficaram inline os valores calculados e as
  combinações que aparecem poucas vezes.
- As janelas (boas-vindas, nota, matrícula, cadastro, vínculos e senha) seguem o tema claro, escuro e de alto contraste.

Conferência das duas primeiras: a versão anterior e a nova foram comparadas elemento a elemento, pelo estilo final, nas 77
abas dos perfis no claro (computador) e no escuro (celular), e em parte delas no alto contraste, sem diferença. Nas janelas, o contraste
de cada texto foi medido nos três temas: só o botão roxo do tema escuro fica abaixo de 4,5:1 (3,0:1), em todo o app.

## Fase 7: impedir a volta (concluída)

- Lint com limite de 300 linhas, sem `any` e com `engine` isolado; qualquer aviso falha, aqui e no CI.
- Zero avisos. Estrutura registrada no [ADR 0008](adr/0008-estrutura-do-codigo-em-modulos.md) e no README.
- Removidos os últimos símbolos sem uso (`proficiencyBonus`, `saveMissions`, `saveAnnouncements` e campos nunca lidos).

## Defeitos encontrados

Todos corrigidos, em commits separados da refatoração:

1. **Imagens do Manual Pedagógico não abriam no site publicado (corrigido).** O caminho `/pixel_art/…` ignorava a pasta
   `/EducaGameEvolui/` do site. O Manual agora desenha os heróis com `PixelHero`, sem arquivos de imagem.
2. **XP errado no Perfil (corrigido).** `Profile/index.tsx` calcula `nível × 200`; a regra em vigor é a curva de `HeroJourney`
   (`getXpProgress`).
3. **Herói inicial inconsistente (corrigido).** A classe escolhida em `Home/useStudentActions.ts` dá atributos e habilidade diferentes dos de
   `Profile` e `UserManagement`; 9 das 11 classes recebem a habilidade "Visão WCAG".
4. **Filtro de etapa sem efeito (corrigido).** Em `Student/Home`, "Mestrado / Doutorado" não filtrava nada. Os cursos não têm etapa,
   só nível, então o filtro agora usa Iniciante, Intermediário e Avançado.
5. **Excluir um aluno apagava as notas (corrigido).** Notas e matrículas agora ficam guardadas com o nome do aluno, como a frequência
   e as cobranças (LGPD, art. 16, I), e a confirmação avisa. A escola ainda precisa definir por quanto tempo guardar.
6. **Prazo da missão de boas-vindas um dia antes (corrigido).** `services/welcomeMission.ts` salva o prazo só com o dia; no Brasil, o editor de missões
   mostra a véspera e a missão vence às 21h dela.
7. **Menu do professor abre tela restrita (corrigido).** "Encerramento e Rematrícula" aparece para o professor, mas a tela só mostra o
   aviso de acesso restrito.
8. **Gestão de Usuários só mostrava alunos (corrigido).** Administração e coordenação agora alternam entre as categorias. A
   conta master fica oculta, e a coordenação não edita contas de administração (`canManageAccount`, em `AccessRules`).
9. **Pareceres de alunos sem lugar para registrar (corrigido).** A aba "Pareceres" do Perfil mostra os pareceres; professor e
   administração escrevem e removem. Antes, no perfil de outra pessoa, o segundo parecer apagava o primeiro. A aba
   "Personagem RPG" abria vazia e saiu: o personagem já está em "Perfil Geral".
10. **Asteriscos soltos no Manual (corrigido).** Textos de `GamificationManual` usam `**negrito**` de Markdown, mas a tela mostra os
    asteriscos (ex.: "concede **+20 XP**"). Trocar por `<strong>`.

## Ordem e risco

| Fase | Risco | Depende de |
|---|---|---|
| 0 Segurança | baixo | — |
| 1 Remoção | baixo | 0 |
| 2 Repetições | médio | 1 |
| 3 Banco | alto | 0 |
| 4 Navegação | médio | 1 |
| 5 Telas | médio | 2, 3 |
| 6 Estilos | médio, só visual | junto com a 5 |
| 7 Proteção | baixo | todas |

**Metas:** nenhuma tela acima de 300 linhas, `database.ts` abaixo de 100, zero `any` em `src`, zero avisos no lint, pelo
menos 10 MB a menos em `public/`.

## Decisões em aberto

1. **As 11 imagens restantes de `pixel_art` (decidido):** trocadas por `PixelHero` e removidas.
2. **Pasta `.agents/` e `skills-lock.json`:** são ferramentas de assistente de IA, sem ligação com o app. Só remover se
   ninguém as usa.
3. **`generalObservations` (decidido):** a gestão escreve as observações no próprio Histórico.
4. **`Admin/Dashboard` (decidido):** tela removida.
