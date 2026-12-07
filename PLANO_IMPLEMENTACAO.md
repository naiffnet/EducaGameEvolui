# Plano de Implementação — Plataforma EducaGame Evolui

**Status:** Fase 0 + Fase 1 (Entregas A–I) concluídas; Etapa 2 (Entregas J–R) concluída; 2ª etapa do banco pendente.
**Última atualização:** 2026-12-07

**Fontes primárias:**
- `docs/blueprint/Construcao_do_Projeto_Educacional_Primeira_Etapa.pdf` (319 páginas, BLUEPRINT MASTER).
- Base Nacional Comum Curricular (MEC, 2018), texto oficial das habilidades.
- *System Reference Document 5.2* (CC-BY-4.0), só para a estrutura de níveis da jornada.
- Mecânicas de missão inspiradas no *Blue Phoenix RPG*.

> Este é o documento mestre de requisitos. Ele unifica os planos antigos `PLANO_IMPLEMENTACAO_PLATAFORMA.md` (Entregas A–D) e `PLANO_IMPLEMENTACAO_FASE0_FASE1_BLUEPRINT.md` (Entregas E–I). O andamento tarefa a tarefa fica em [tasks.md](tasks.md), e os termos do domínio em [UBIQUITOUS_LANGUAGE.md](UBIQUITOUS_LANGUAGE.md).

---

## 1. Escopo

### Alinhamento ao Blueprint
O Blueprint prevê 10 volumes progressivos: Visão do Produto, Requisitos Funcionais, Arquitetura de Software, Banco de Dados, Plataforma Pedagógica, Motor de RPG, IA, UX/UI, APIs e Infraestrutura.

O roadmap do Blueprint (§27.3) define as duas primeiras fases:
- **Fase 0, Fundação:** arquitetura base, autenticação, gestão de usuários e infraestrutura essencial.
- **Fase 1, MVP:** ERP escolar essencial, matrícula, diário de classe, boletim, financeiro básico, comunicação, portal do estudante e portal da família.

As fases 2 a 8 do Blueprint ficam fora do escopo atual: Learning Engine avançado, mundo narrativo persistente, ecossistema de agentes de IA, marketplace e analytics global.

### Decisões de escopo do produto
- **Etapas atendidas:** só **Ensino Fundamental (1º ao 9º ano)** e **Ensino Médio (1ª à 3ª série)**. Educação Infantil fica fora.
- **Custo:** o MVP roda em serviços gratuitos. O site fica no GitHub Pages e o banco no Supabase (ADR 0007).
- **Regras obrigatórias:** BNCC e a legislação escolar (LDB) orientam as regras pedagógicas.
- **Princípio do jogo:** o RPG recompensa, mas **nunca decide nota**. Nota e domínio de habilidade vêm sempre do professor.
- **Conteúdo de RPG:** só material do SRD sob CC-BY-4.0. Não usa a marca D&D nem conteúdo de terceiros, e nenhum herói carrega arma (ADR 0005).

---

## 2. Domínio e regras de apoio

### A. Mecânicas de RPG traduzidas para a escola

| Mecânica do RPG | Como funciona no RPG | Tradução para a plataforma |
|---|---|---|
| **Dualidade de conquistas** | Subir de nível exige crescimento pessoal *e* contribuição coletiva | **Marco Pessoal** vs **Marco de Herói** |
| **Feito único e rastreável** | Uma conquista nunca conta duas vezes | Deduplicação no `EvolutionEngine` por `source` + `relatedEntityId` |
| **Três tipos de missão** | Comuns (semanais), Requisitadas (individuais), Blitz (curtas) | **Missão Comum**, **Requisitada** e **Blitz** |
| **Lista semanal do Legado** | Lista curada que reinicia toda semana | Concluir todas as Comuns da semana dá um bônus igual ao XP somado delas (Regra M3) |
| **Validação do Mestre** | Conquistas de peso exigem aprovação humana | Missões de Herói exigem validação do professor |
| **Ações pequenas e rápidas** | Recompensa imediata por hábito | Presença na chamada dá 20 XP, uma vez por dia |
| **20 níveis em 4 patamares** (SRD 5.2) | Custo crescente por nível | Jornada de 20 níveis do 1º ano à 3ª série, calibrada pela BNCC |

### B. Atores
1. **Estudante:** vive a jornada do herói, cumpre missões e acompanha o próprio progresso.
2. **Professor:** faz a chamada, lança notas, avalia habilidades, cria missões e valida entregas.
3. **Coordenação e Direção:** acompanham indicadores, busca ativa, rematrícula, catálogo BNCC e escuta das famílias.
4. **Administração:** gerencia usuários, vínculos, financeiro e configurações da escola.
5. **Responsável:** acompanha notas, frequência, herói e mensalidades dos filhos vinculados.
6. **Suporte (Manutenção):** cuida do status do sistema e dos módulos contratados.
7. **Master da plataforma:** conta do fornecedor, invisível para a escola, com acesso a todos os módulos.
8. **Assistente de Aula:** gerador local de rascunhos de aula, sem IA externa (ADR 0002).

### C. Ciclo de vida do estudante
- **Matrícula:** criação da conta, turma, vínculo com o responsável (`GuardianLink`).
- **Integração:** escolha do herói (com questionário de afinidade), tutorial e Missão de Boas-Vindas.
- **Jornada acadêmica:** aulas, chamada, habilidades da BNCC, missões, notas por bimestre e evolução do herói.
- **Encerramento do ano:** resultado final, rematrícula e sugestão da turma do ano seguinte.

---

## 3. Matriz de entregas

### Fase 0 + Fase 1 (julho de 2026)

| Entrega | Módulo | Status | Código principal |
|---|---|---|---|
| **A** | Cadastro estendido (matrícula, nascimento, telefone, responsável) | ✅ | [UserManagement.tsx](src/pages/Admin/UserManagement.tsx), [types/index.ts](src/types/index.ts) |
| **B** | Turmas e chamada, com 20 XP por presença | ✅ | [Attendance.tsx](src/pages/Instructor/Attendance.tsx), [EvolutionEngine.ts](src/engine/EvolutionEngine.ts) |
| **C** | Missões e entregas (Comum, Requisitada, Blitz, Herói) | ✅ | [MissionEngine.ts](src/engine/MissionEngine.ts), [MissionBoard.tsx](src/components/MissionBoard.tsx), [MissionEditor.tsx](src/pages/Instructor/MissionEditor.tsx) |
| **D** | Assistente de Aula (rascunhos locais) | ✅ | [CourseEditor.tsx](src/pages/Admin/CourseEditor.tsx), [LessonAssistant.ts](src/engine/LessonAssistant.ts), [ADR 0002](docs/adr/0002-assistente-de-aula-nao-chama-llm-do-cliente.md) |
| **E** | Portal da Família (`GuardianLink`) | ✅ | [FamilyPortal.tsx](src/pages/Guardian/FamilyPortal.tsx) |
| **F** | Financeiro básico (status `OVERDUE` calculado) | ✅ | [Financial.tsx](src/pages/Admin/Financial.tsx), [FinancialEngine.ts](src/engine/FinancialEngine.ts) |
| **G** | Comunicação (avisos e mensagens diretas) | ✅ | [AnnouncementBoard.tsx](src/components/AnnouncementBoard.tsx), [DirectMessaging.tsx](src/components/DirectMessaging.tsx) |
| **H** | Onboarding (herói, tutorial, Missão de Boas-Vindas) | ✅ | [OnboardingModal.tsx](src/components/OnboardingModal.tsx), [CharacterCreator.tsx](src/components/CharacterCreator.tsx) |
| **I** | Login com e-mail e senha | ✅ | [AuthUtils.ts](src/engine/AuthUtils.ts), [AuthContext.tsx](src/context/AuthContext.tsx), [Login.tsx](src/pages/Login.tsx) |

### Etapa 2 (dezembro de 2026)

| Entrega | Módulo | Status | Código principal |
|---|---|---|---|
| **J** | Habilidades por matéria e Catálogo BNCC completo (1.304 do EF e 183 do EM) | ✅ | [SkillMasteryEngine.ts](src/engine/SkillMasteryEngine.ts), [Bncc.ts](src/engine/Bncc.ts), [BnccLibrary.ts](src/engine/BnccLibrary.ts), [SkillAssessment.tsx](src/pages/Instructor/SkillAssessment.tsx), [SkillCatalogEditor.tsx](src/pages/Management/SkillCatalogEditor.tsx), [ADR 0004](docs/adr/0004-habilidades-por-materia-com-dominio-avaliado-pelo-professor.md) |
| **K** | Jornada de 20 níveis e heróis em pixel art (8 famílias, 2 gêneros, 4 evoluções) | ✅ | [HeroJourney.ts](src/engine/HeroJourney.ts), [HeroCatalog.ts](src/engine/HeroCatalog.ts), [PixelHeroSprite.ts](src/engine/PixelHeroSprite.ts), [HeroQuiz.ts](src/engine/HeroQuiz.ts), [HeroEvents.ts](src/engine/HeroEvents.ts), [HeroGallery.tsx](src/pages/HeroGallery.tsx), [ADR 0005](docs/adr/0005-herois-pixel-art-modulos-por-cliente.md) |
| **L** | Busca ativa contra a infrequência e o abandono | ✅ | [AttendanceRisk.ts](src/engine/AttendanceRisk.ts), [AttendanceFollowUp.tsx](src/pages/Management/AttendanceFollowUp.tsx) |
| **M** | Resultado final, indicadores, encerramento do ano e rematrícula | ✅ | [AcademicResult.ts](src/engine/AcademicResult.ts), [ReEnrollment.ts](src/engine/ReEnrollment.ts), [SchoolIndicators.tsx](src/pages/Management/SchoolIndicators.tsx), [ReEnrollment.tsx](src/pages/Management/ReEnrollment.tsx) |
| **N** | Jornada das turmas (turnos e tempo integral) e Escuta das Famílias | ✅ | [SchoolSchedule.ts](src/engine/SchoolSchedule.ts), [SchoolScheduleEditor.tsx](src/pages/Management/SchoolScheduleEditor.tsx), [FamilyListening.tsx](src/pages/Management/FamilyListening.tsx), [FamilyVoice.tsx](src/components/FamilyVoice.tsx) |
| **O** | Portal da Família ampliado (pontos de atenção e como ajudar em casa) | ✅ | [FamilyInsights.ts](src/engine/FamilyInsights.ts), [FamilyPortal.tsx](src/pages/Guardian/FamilyPortal.tsx) |
| **P** | Módulos por cliente e conta master | ✅ | [modules.ts](src/config/modules.ts), [ClientModules.tsx](src/pages/Maintenance/ClientModules.tsx) |
| **Q** | Servidor com regras por função (Node + SQLite) e Supabase gratuito | ✅ | [server/](server/), [AccessRules.ts](src/engine/AccessRules.ts), [serverSync.ts](src/db/serverSync.ts), [supabase/](supabase/), [ADR 0006](docs/adr/0006-servidor-proprio-com-permissoes-por-funcao.md), [ADR 0007](docs/adr/0007-supabase-gratuito-com-a-mesma-api.md) |
| **R** | Layout para celular e tablet | ✅ | [useMediaQuery.ts](src/hooks/useMediaQuery.ts), [DashboardLayout.tsx](src/layouts/DashboardLayout.tsx), [Header.tsx](src/components/Header.tsx), [index.css](src/index.css) |

---

## 4. Problema e solução

### Problema
A escola precisa registrar frequência, notas e habilidades sem trabalho a mais, com os mesmos dados visíveis para professores, gestão e famílias em qualquer aparelho. O aluno precisa enxergar o próprio progresso para continuar engajado. Os dados são de menores, e por isso a LGPD exige controle de acesso no servidor.

### Solução
- **Fase 0 + 1:** nove entregas (A–I) ligadas ao motor `EvolutionEngine`. Cada registro pedagógico vira XP e marcos idempotentes.
- **Etapa 2:**
  - o progresso passou a refletir **aprendizagem**: habilidades da BNCC avaliadas pelo professor geram a maior parte do XP;
  - a gestão ganhou as rotinas legais (busca ativa, resultado final, rematrícula, jornada);
  - os dados saíram do navegador para um servidor com regras por função, que roda no Supabase (gratuito) ou num computador da escola.

---

## 5. User stories

### A. Cadastro estendido
1. Como admin, quero registrar matrícula, nascimento, telefone, turma e responsável ao criar ou editar um aluno.
2. Como estudante, quero ver meus dados cadastrais no Perfil, sem poder alterá-los.

### B. Turma e chamada
3. Como professor, quero escolher uma turma e ver a lista de alunos para fazer a chamada.
4. Como professor, quero marcar presença ou falta numa data, e que a presença dê 20 XP.
5. Como professor, quero que marcar a mesma presença duas vezes no dia não dê XP em dobro (Regra B1).
6. Como estudante, quero ver meu histórico de frequência.

### C. Missões
7. Como professor, quero criar uma Missão Comum para a turma, com título, descrição, prazo e XP.
8. Como professor, quero criar uma Missão Requisitada para um aluno ou subgrupo.
9. Como professor, quero criar uma Missão Blitz de conclusão imediata.
10. Como professor, quero marcar uma missão como Marco de Herói, exigindo validação de cada entrega.
11. Como professor, quero uma fila de entregas pendentes para aprovar ou recusar com observação.
12. Como professor, quero editar ou encerrar uma missão antes do prazo.
13. Como professor, quero ver quantos alunos cumpriram cada missão.
14. Como estudante, quero um Quadro de Missões com as Comuns da turma e as Requisitadas para mim.
15. Como estudante, quero concluir uma Missão Blitz e receber o XP na hora.
16. Como estudante, quero enviar evidências e acompanhar a aprovação.
17. Como estudante, quero ver um aviso quando minha entrega for aprovada.
18. Como estudante, quero um bônus ao cumprir todas as Comuns da semana (Regra M3).
19. Como estudante, quero que uma missão vencida saia do quadro sem penalidade.
20. Como admin, quero gerenciar missões de qualquer curso.

### D. Assistente de Aula
21. Como professor, quero digitar um tema e um formato no Editor de Cursos e receber um rascunho de aula.

### E. Portal da Família
22. Como admin, quero vincular um responsável a um ou mais alunos (`GuardianLink`).
23. Como responsável, quero acompanhar o herói, a frequência e as notas dos meus filhos.
24. Como responsável, quero ver a situação financeira de cada filho.
25. Como responsável, quero um acesso só de leitura, exceto para mensagens.
26. Como responsável de mais de um aluno, quero alternar entre eles na mesma conta.

### F. Financeiro
27. Como admin, quero lançar mensalidades com valor e vencimento.
28. Como admin, quero dar baixa manual nas faturas pagas.
29. Como admin, quero que as faturas vencidas e não pagas apareçam como atrasadas automaticamente (Regra F1).
30. Como responsável, quero ver o extrato de faturas do meu filho.
31. Como estudante, **não** devo ver informações financeiras.

### G. Comunicação
32. Como professor ou admin, quero publicar avisos para a escola ou para uma turma.
33. Como estudante ou responsável, quero ver os avisos que se aplicam a mim.
34. Como responsável, quero enviar mensagens ao professor do meu filho.
35. Como professor, quero receber e responder às mensagens das famílias dos meus alunos.

### H. Onboarding
36. Como aluno novo, quero escolher meu herói no primeiro acesso.
37. Como aluno novo, quero um tutorial sobre XP, marcos e missões.
38. Como aluno novo, quero receber a Missão de Boas-Vindas uma única vez (Regra H1).

### I. Login
39. Como usuário, quero entrar com e-mail e senha.
40. Como admin, quero cadastrar e redefinir senhas.

### J. Habilidades e BNCC
41. Como professor, quero avaliar de 0 a 10 cada habilidade da BNCC de um aluno, e que o domínio só conte acima da nota mínima.
42. Como professor, quero registrar avaliações diagnósticas que fiquem no histórico, sem dar XP nem contar para o domínio.
43. Como estudante, quero ver minhas habilidades por matéria, com as bloqueadas até eu dominar o pré-requisito.
44. Como estudante, quero ganhar XP quando superar minha nota anterior, mesmo sem chegar ao domínio.
45. Como coordenação, quero ver a cobertura da BNCC por matéria e ano e importar as habilidades que faltam, com o texto oficial.

### K. Jornada do herói
46. Como estudante, quero escolher um herói de uma das 8 famílias, com a ajuda de um questionário de afinidade.
47. Como estudante, quero que meu herói mude de aparência nos níveis 5, 11 e 17.
48. Como escola, quero que o aluno que aprende suba de nível todo ano e chegue ao 20 no fim do Ensino Médio.
49. Como escola, quero que presença, missões e aulas tenham teto anual, para que o nível reflita aprendizagem.

### L–N. Gestão escolar
50. Como coordenação, quero ser alertada quando um aluno tiver faltas seguidas sem justificativa ou frequência abaixo do mínimo.
51. Como coordenação, quero registrar o caso de busca ativa: contato, encaminhamento, retorno e acompanhamento.
52. Como secretaria, quero calcular a situação final do aluno (aprovado, reprovado por nota ou por frequência abaixo de 75%, transferido, abandono).
53. Como direção, quero as taxas de aprovação, reprovação e abandono, exportáveis em CSV.
54. Como secretaria, quero encerrar o ano, sugerir a turma seguinte e registrar a rematrícula.
55. Como coordenação, quero configurar o turno e a carga horária de cada turma, incluindo o tempo integral.
56. Como direção, quero ouvir as famílias com pesquisas sem identificar quem respondeu.

### O. Família
57. Como responsável, quero ver primeiro os pontos de atenção (nota baixa, faltas, mensalidade atrasada).
58. Como responsável, quero dicas de como ajudar meu filho em casa, ligadas às habilidades em andamento.

### P. Módulos e master
59. Como fornecedor, quero ligar e desligar módulos por escola contratante.
60. Como fornecedor, quero uma conta master invisível e protegida para a escola.

### Q. Servidor
61. Como escola, quero que professor, aluno e família vejam os mesmos dados em qualquer aparelho.
62. Como escola, quero que cada perfil só receba e altere o que a regra permite, com auditoria das recusas.
63. Como escola, quero rodar sem custo (Supabase) ou na minha própria rede (servidor Node).

### R. Celular
64. Como usuário de celular, quero um menu em gaveta e telas que caibam sem rolagem lateral.

---

## 6. Decisões de arquitetura e regras de negócio

### A. Turmas (Decisão B)
`schoolClass` é um texto simples no `User` (ex.: `"9º Ano A"`). Não há entidade `Turma` própria nesta fase. A jornada de cada turma (turno e carga horária) fica em `ClassSchedule`.

### B. Idempotência da chamada (Regra B1)
- A chave natural `studentId + date` é única em `AttendanceRecord`.
- O campo `xpGranted` garante que os 20 XP de presença sejam pagos uma vez por dia e por aluno.

### C. Missões (Regras M1 a M6)
- **M1–M5:** escopos Comum, Requisitada e Blitz, e validação do professor para as Missões de Herói.
- **M3:** o bônus semanal é igual à soma do XP das Comuns concluídas. A chave do marco é o conjunto de missões, então o bônus não se repete.
- **M6:** missão sem evidência é tratada pelo tipo `BLITZ` (`requiresValidation: false`).
- **Aprovação:** passa sempre pelo `MissionEngine.reviewSubmission`, que concede o XP pelo `EvolutionEngine`. Aprovar de novo não paga de novo, e missão de 0 XP continua valendo 0.
- **Reenvio:** só é possível quando a última tentativa foi recusada. Vale sempre a entrega mais recente.

### D. Assistente de Aula (ADR 0002)
Os rascunhos são gerados no navegador, a partir de modelos. Nenhuma chave de IA fica exposta.

### E. Portal da Família (Regra E1)
- O vínculo entre responsável e aluno é a entidade `GuardianLink`.
- O responsável só lê os dados dos filhos vinculados. No servidor, ele recebe os outros alunos só pelo nome e herói.

### F. Status financeiro (Regra F1)
`OVERDUE` não é gravado. A função pura `computeInvoiceStatus(invoice, now)` calcula o status na leitura (`PENDING` com vencimento passado vira `OVERDUE`).

### G. Público dos avisos (Regra G1)
Aviso com `audience: { schoolClass }` aparece só para a turma e as famílias dela. Com `audience: 'SCHOOL'`, aparece para a escola toda.

### H. Boas-vindas (Regra H1)
A Missão de Boas-Vindas tem id fixo `welcome-${studentId}`, então é criada uma única vez.

### I. Autenticação
- **Modo demonstração (só navegador):** hash SHA-256 em JavaScript puro (`AuthUtils.ts`), com o e-mail como sal. Serve só para demonstração; **não protege dados reais**.
- **Modo servidor (Node ou Supabase):**
  - a senha é conferida no servidor e guardada com **scrypt**, numa tabela separada que nunca vai ao navegador;
  - a sessão é um token aleatório;
  - o login bloqueia depois de 5 tentativas erradas, por e-mail e endereço de rede;
  - não existe senha mestra nem conta sem senha (coberto por teste).
- **Conta master:** entra pelo nome de usuário e só o hash da senha é guardado. É invisível e protegida contra qualquer outra conta.

### J. Habilidades e domínio (ADR 0004)
- O domínio vem da **melhor nota** do histórico, comparada à nota mínima da habilidade.
- Habilidades com pré-requisito ficam bloqueadas até ele ser dominado.
- Domínio dá o XP da habilidade, um marco e +1 no atributo ligado a ela. Dominar de novo não paga de novo.
- **Superação:** melhorar pelo menos 1 ponto vale 30 XP, mesmo abaixo da mínima.
- Avaliação diagnóstica fica no histórico, mas não conta para domínio nem dá XP.
- O código BNCC é validado contra a matéria e o ano. As competências gerais sugeridas automaticamente ficam marcadas para conferência.

### K. Jornada de 20 níveis
- `LEVEL_THRESHOLDS` em `HeroJourney.ts`: cada nível custa 15% a mais que o anterior, e o nível 20 fecha em 279.600 XP.
- XP do ano = habilidades em jogo no ano × XP por habilidade ÷ 0,7.
- Os outros 30% vêm de presença, missões, aulas e sequências, com teto por ano letivo. Habilidades não têm teto.
- O herói evolui nos patamares 1–4, 5–10, 11–16 e 17–20.

### L. Busca ativa
- **Alerta de risco:** 5 faltas seguidas sem justificativa, ou frequência abaixo do mínimo quando já há dias suficientes de chamada.
- A política é editável pela rede (`AttendancePolicy`).
- O caso segue o fluxo contato → encaminhamento → retorno → acompanhamento de 1 ano → encerramento.
- Aluno com caso aberto ou transferido não volta como alerta novo.

### M. Resultado final
- A nota final é a média dos bimestres. A recuperação substitui a média quando é maior.
- Frequência abaixo de 75% reprova mesmo com notas boas (LDB, art. 24).
- As taxas são calculadas sobre a matrícula final, sem os transferidos.
- O CSV é gerado em português e abre corretamente no Excel.

### N. Tempo integral
Uma turma de tempo integral exige 7 horas por dia ou 35 por semana, com atividades da jornada ampliada.

### O. Servidor e regras por função (ADR 0006 e 0007)
- `AccessRules.ts` define, por coleção, o que cada função lê e grava.
- O servidor filtra o que envia e recusa gravações fora da regra. A recusa vai para a auditoria, e a auditoria não pode ser apagada pelo app.
- A API (`server/api.ts`) depende da interface `DataStore`, com duas implementações:
  - **SQLite** no servidor da escola;
  - **cópia em memória** gravada no Postgres numa transação, com controle de versão por coleção (até 3 tentativas; depois disso, erro 409).
- No Supabase, a API roda numa Edge Function. As tabelas têm RLS ligado, sem nenhuma política, e os papéis públicos não têm acesso.
- Excluir uma conta apaga também mensagens, vínculos, senha e sessões.

### P. Módulos do cliente
Cada aba pertence a no máximo um módulo. Sem configuração, tudo fica ligado. As telas essenciais nunca são bloqueadas, e só o suporte (ou a master) liga e desliga módulos.

### Q. Layout para celular
- Até 1024px, o menu vira gaveta: fecha ao navegar, ao tocar fora ou com Esc, e trava a rolagem da página enquanto aberto.
- Em telas pequenas, telas de duas colunas, formulários e grades de cartões viram uma coluna só.

---

## 7. Testes e qualidade

- **Testes automáticos:** 148 testes com **Vitest**, em `tests/`:

  | Arquivo | O que cobre |
  |---|---|
  | `EvolutionEngine.test.ts` | Idempotência do XP, marcos de sequência, level up, teto anual, jornada de 20 níveis |
  | `MissionEngine.test.ts` | Aprovação pelo motor, reenvio após recusa, bônus M3 |
  | `SkillMasteryEngine.test.ts` | Domínio, pré-requisitos, superação, catálogo inicial |
  | `BnccLibrary.test.ts` | As 1.487 habilidades, textos, importação |
  | `Compliance.test.ts` | Login sem senha mestra, busca ativa, resultado final, rematrícula, tempo integral |
  | `FamilyInsights.test.ts` | Pontos de atenção e dicas para a família |
  | `Heroes.test.ts` | Catálogo sem violência, sprites, eventos, quiz, módulos |
  | `Server.test.ts` | Regras por função, sessão, bloqueio de login, conta master, exclusão em cascata |
  | `SupabaseEdge.test.ts` | A API sobre um Postgres real (PGlite): CORS, conflito de gravação, tabelas fechadas |

- **Verificação estática:** `npm run typecheck` sem erros; `npm run lint` (oxlint) sem erros.
- **Integração contínua:** o workflow [`deploy.yml`](.github/workflows/deploy.yml) roda `npm ci`, lint, typecheck, testes e build antes de publicar no GitHub Pages.

---

## 8. Pendências e fora de escopo

### Próxima etapa
- **2ª etapa do banco:** levar missões, entregas, loja, Boss Fight, financeiro, comunicados e eventos de herói para o servidor. Hoje essas coleções ainda ficam no navegador de cada aparelho.
- **Conformidade:**
  - carga horária anual da LDB: 800 horas em 200 dias letivos; no Ensino Médio, 3.000 horas, das quais 2.400 de formação geral básica (Lei 14.945/2024);
  - BNCC Computação (Resolução CNE/CEB nº 1/2022);
  - itinerários formativos do Ensino Médio.
- **Pontos abertos da análise de 06/12/2026** (ver [ANALISE_AI_PDLC.md](ANALISE_AI_PDLC.md)): sanitizar o HTML das aulas, datas no fuso de Brasília e uma tela de erro amigável (ErrorBoundary).

### Fora de escopo
- Entidade `Turma` completa, com salas, horários e vários professores.
- Chamada a serviços de IA a partir do navegador.
- Fases 2 a 8 do Blueprint.
- Chat em tempo real.
- Pagamento real por boleto, cartão ou Pix (ADR 0003).
- Várias escolas no mesmo banco (ADR 0003). Cada escola usa o próprio projeto.

---

## 9. Manutenção deste documento

- Novos termos do domínio vão também para [UBIQUITOUS_LANGUAGE.md](UBIQUITOUS_LANGUAGE.md).
- O andamento por tarefa fica em [tasks.md](tasks.md).
- Decisões de arquitetura novas viram um ADR em [docs/adr/](docs/adr/).
