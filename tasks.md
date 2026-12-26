# Checklist de Implementação

> **Documento de origem:** [PLANO_IMPLEMENTACAO.md](PLANO_IMPLEMENTACAO.md)
> **Situação em 2026-12-07:** Entregas A–R concluídas. Próxima etapa: levar as coleções restantes para o banco.

---

## 📊 Resumo

| Entrega | Descrição | Status |
|---|---|---|
| **A** | Cadastro estendido | ✅ |
| **B** | Turmas e chamada | ✅ |
| **C** | Missões e entregas | ✅ |
| **D** | Assistente de Aula | ✅ |
| **E** | Portal da Família | ✅ |
| **F** | Financeiro básico | ✅ |
| **G** | Comunicação | ✅ |
| **H** | Onboarding | ✅ |
| **I** | Login com senha | ✅ |
| **J** | Habilidades por matéria e Catálogo BNCC | ✅ |
| **K** | Jornada de 20 níveis e heróis em pixel art | ✅ |
| **L** | Busca ativa | ✅ |
| **M** | Resultado final, indicadores e rematrícula | ✅ |
| **N** | Jornada das turmas e Escuta das Famílias | ✅ |
| **O** | Portal da Família ampliado | ✅ |
| **P** | Módulos do cliente e conta master | ✅ |
| **Q** | Servidor com regras por função e Supabase | ✅ |
| **R** | Layout para celular e tablet | ✅ |
| **S** | 2ª etapa do banco | ⏳ Pendente |
| **T** | Conformidade LDB, BNCC Computação e itinerários | ⏳ Pendente |

---

## Fase 0 + Fase 1 (julho de 2026)

### ✅ Entrega A — Cadastro estendido
- [x] **A.1** Matrícula, nascimento, telefone, turma e responsável no `User` ([types/index.ts](src/types/index.ts))
- [x] **A.2** Formulário de cadastro e edição em [UserManagement.tsx](src/pages/Admin/UserManagement.tsx)

### ✅ Entrega B — Turmas e chamada
- [x] **B.1** Chamada por turma e data em [Attendance.tsx](src/pages/Instructor/Attendance.tsx)
- [x] **B.2** 20 XP por presença, uma vez por dia (Regra B1)

### ✅ Entrega C — Missões e entregas
- [x] **C.1** Tipos Comum, Requisitada, Blitz e de Herói em [MissionEngine.ts](src/engine/MissionEngine.ts)
- [x] **C.2** Quadro do aluno em [MissionBoard.tsx](src/components/MissionBoard.tsx), no menu do aluno
- [x] **C.3** Editor e fila de validação em [MissionEditor.tsx](src/pages/Instructor/MissionEditor.tsx)
- [x] **C.4** Aprovação pelo `MissionEngine.reviewSubmission` (sem XP em dobro; 0 XP continua 0)
- [x] **C.5** Reenvio só depois de recusa; vale a entrega mais recente
- [x] **C.6** Bônus semanal M3 igual à soma do XP das Comuns

### ✅ Entrega D — Assistente de Aula
- [x] **D.1** Gerador local de rascunhos em [LessonAssistant.ts](src/engine/LessonAssistant.ts), usado no [CourseEditor.tsx](src/pages/Admin/CourseEditor.tsx)

### ✅ Entrega E — Portal da Família
- [x] **E.1** Papel `GUARDIAN` e interface `GuardianLink`
- [x] **E.2** Vínculo de responsável a alunos na Gestão de Usuários
- [x] **E.3** [FamilyPortal.tsx](src/pages/Guardian/FamilyPortal.tsx) com seletor de filhos, herói, frequência e notas

### ✅ Entrega F — Financeiro básico
- [x] **F.1** Tipo `Invoice` e `computeInvoiceStatus` (Regra F1) em [FinancialEngine.ts](src/engine/FinancialEngine.ts)
- [x] **F.2** Lançamento e baixa em [Financial.tsx](src/pages/Admin/Financial.tsx)
- [x] **F.3** Extrato no Portal da Família

### ✅ Entrega G — Comunicação
- [x] **G.1** Mural de avisos por escola ou turma em [AnnouncementBoard.tsx](src/components/AnnouncementBoard.tsx)
- [x] **G.2** Mensagens diretas em [DirectMessaging.tsx](src/components/DirectMessaging.tsx); no servidor, só quem enviou ou recebeu vê cada mensagem

### ✅ Entrega H — Onboarding
- [x] **H.1** Escolha do herói em [CharacterCreator.tsx](src/components/CharacterCreator.tsx)
- [x] **H.2** Tutorial em [OnboardingModal.tsx](src/components/OnboardingModal.tsx)
- [x] **H.3** Missão de Boas-Vindas idempotente (Regra H1, id `welcome-${studentId}`)

### ✅ Entrega I — Login com senha
- [x] **I.1** Tela de login por e-mail e senha em [Login.tsx](src/pages/Login.tsx)
- [x] **I.2** Admin define e redefine senhas
- [x] **I.3** Sem senha mestra, sem login por parte do nome e sem entrada automática (teste em `Compliance.test.ts`)

---

## Etapa 2 (dezembro de 2026)

### ✅ Entrega J — Habilidades e BNCC
- [x] **J.1** Domínio por melhor nota, pré-requisitos, superação e avaliação diagnóstica em [SkillMasteryEngine.ts](src/engine/SkillMasteryEngine.ts)
- [x] **J.2** Avaliação pelo professor em [SkillAssessment.tsx](src/pages/Instructor/SkillAssessment.tsx)
- [x] **J.3** Tela do aluno em [SubjectSkills.tsx](src/pages/Student/SubjectSkills.tsx)
- [x] **J.4** Texto oficial das 1.487 habilidades em [bnccHabilidades.ts](src/data/bnccHabilidades.ts), carregado sob demanda
- [x] **J.5** Catálogo BNCC com cobertura por matéria e ano e importação em [SkillCatalogEditor.tsx](src/pages/Management/SkillCatalogEditor.tsx)

### ✅ Entrega K — Jornada do herói
- [x] **K.1** Curva de 20 níveis e teto anual do XP que não vem de habilidades em [HeroJourney.ts](src/engine/HeroJourney.ts)
- [x] **K.2** 8 famílias de heróis, sem armas, em [HeroCatalog.ts](src/engine/HeroCatalog.ts)
- [x] **K.3** Sprites em pixel art HD, 2 gêneros e 4 evoluções, em [PixelHeroSprite.ts](src/engine/PixelHeroSprite.ts)
- [x] **K.4** Questionário de afinidade em [HeroQuiz.ts](src/engine/HeroQuiz.ts)
- [x] **K.5** Animações de recompensa em [HeroEvents.ts](src/engine/HeroEvents.ts) e [HeroEventPlayer.tsx](src/components/HeroEventPlayer.tsx)
- [x] **K.6** Salão dos Heróis em [HeroGallery.tsx](src/pages/HeroGallery.tsx)

### ✅ Entrega L — Busca ativa
- [x] **L.1** Cálculo de risco com política editável em [AttendanceRisk.ts](src/engine/AttendanceRisk.ts)
- [x] **L.2** Acompanhamento do caso em [AttendanceFollowUp.tsx](src/pages/Management/AttendanceFollowUp.tsx)

### ✅ Entrega M — Resultado final e rematrícula
- [x] **M.1** Média por bimestre, recuperação e situação final em [AcademicResult.ts](src/engine/AcademicResult.ts)
- [x] **M.2** Indicadores e CSV em [SchoolIndicators.tsx](src/pages/Management/SchoolIndicators.tsx)
- [x] **M.3** Encerramento do ano e rematrícula em [ReEnrollment.ts](src/engine/ReEnrollment.ts) e [ReEnrollment.tsx](src/pages/Management/ReEnrollment.tsx)

### ✅ Entrega N — Jornada das turmas e escuta
- [x] **N.1** Turnos e tempo integral em [SchoolSchedule.ts](src/engine/SchoolSchedule.ts) e [SchoolScheduleEditor.tsx](src/pages/Management/SchoolScheduleEditor.tsx)
- [x] **N.2** Pesquisa com as famílias, sem identificação, em [FamilyVoice.tsx](src/components/FamilyVoice.tsx) e [FamilyListening.tsx](src/pages/Management/FamilyListening.tsx)

### ✅ Entrega O — Portal da Família ampliado
- [x] **O.1** Pontos de atenção, conquistas e dicas para casa em [FamilyInsights.ts](src/engine/FamilyInsights.ts)

### ✅ Entrega P — Módulos e conta master
- [x] **P.1** Módulos e pacotes por cliente em [modules.ts](src/config/modules.ts) e [ClientModules.tsx](src/pages/Maintenance/ClientModules.tsx)
- [x] **P.2** Conta master por nome de usuário, só com hash, invisível para a escola

### ✅ Entrega Q — Servidor e Supabase
- [x] **Q.1** Regras de leitura e gravação por função em [AccessRules.ts](src/engine/AccessRules.ts)
- [x] **Q.2** API comum em [server/api.ts](server/api.ts), com auditoria e exclusão em cascata
- [x] **Q.3** Servidor Node + SQLite em [server/index.ts](server/index.ts) ([docs/REDE_LOCAL_COLEGIO.md](docs/REDE_LOCAL_COLEGIO.md))
- [x] **Q.4** Edge Function e Postgres no Supabase: [server/edge.ts](server/edge.ts), [supabase/migrations/](supabase/migrations/) ([docs/SUPABASE.md](docs/SUPABASE.md))
- [x] **Q.5** Senhas com scrypt, sessão por token e bloqueio de login gravado no banco
- [x] **Q.6** Site publicado apontando para o Supabase pela variável `VITE_API_URL`

### ✅ Entrega R — Celular e tablet
- [x] **R.1** Menu em gaveta com Esc, toque fora e trava de rolagem
- [x] **R.2** Cabeçalho compacto e telas empilhadas; nenhuma tela passa da largura em 375px e 768px

---

## Qualidade

- [x] **V.1** `npm run typecheck` sem erros
- [x] **V.2** `npm run lint` sem erros (12 avisos antigos)
- [x] **V.3** `npm test`: 148 testes passando
- [x] **V.4** `npm run build` sem erros
- [x] **V.5** CI com `npm ci`, lint, typecheck e testes antes do deploy

---

## ⏳ Próximas tarefas

### Entrega S — 2ª etapa do banco
- [ ] **S.1** Levar missões e entregas para o servidor, com regras por função
- [ ] **S.2** Levar loja e Boss Fight
- [ ] **S.3** Levar financeiro e comunicados
- [ ] **S.4** Levar os eventos de herói
- [ ] **S.5** Testes de acesso de cada coleção nova e publicação da função

### Entrega T — Conformidade
- [ ] **T.1** Carga horária anual da LDB (800 h em 200 dias; EM com 3.000 h, sendo 2.400 h de formação geral básica)
- [ ] **T.2** BNCC Computação (Resolução CNE/CEB nº 1/2022)
- [ ] **T.3** Itinerários formativos do Ensino Médio

### Pontos abertos da análise de 06/12/2026
- [x] Filtrar o HTML das aulas antes de exibir ([RichText.tsx](src/components/ui/RichText.tsx))
- [x] Datas no fuso de Brasília na chamada e no financeiro ([dates.ts](src/lib/dates.ts))
- [x] Tela de erro amigável ([ErrorBoundary.tsx](src/components/ErrorBoundary.tsx))
