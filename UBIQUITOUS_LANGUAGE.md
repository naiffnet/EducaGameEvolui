# Ubiquitous Language — EducaGame Evolui

Glossário oficial dos termos do domínio. Código, documentos e telas usam estes nomes.
Última revisão: 2026-12-26.

## Progressão do Personagem

| Termo | Definição | Aliases a evitar |
|---|---|---|
| **Personagem RPG (RpgCharacter)** | A representação gamificada de um estudante, com classe, nível, XP, atributos e histórico de marcos. **Nas telas, o nome é "Herói"** | Avatar, Ficha |
| **Nível (Level)** | O patamar atual do personagem, de 1 a 20, determinado por XP e marcos acumulados | Lv, Grau, Ranking |
| **XP (Experiência)** | Pontos acumulados por aprendizagem e atividades, usados para subir de nível. Não é moeda de troca (ver **Moedas**) | Pontos, Score |
| **Classe (RpgClass)** | A especialização do herói dentro de uma **Família de Heróis**, escolhida no início da jornada | Profissão, Tipo |
| **Família de Heróis** | Um dos 8 arquétipos (Arcanista, Guardião, Estrategista, Competidor, Naturalista, Bardo, Curandeiro, Artífice), com estilo de aprender e interesses próprios. É afinidade, não diagnóstico | Raça, Facção |
| **Evolução (do herói)** | A mudança de aparência do herói nos patamares 1–4, 5–10, 11–16 e 17–20 | Transformação |
| **Faixa do desenho (ArtAge)** | A definição do pixel art do herói conforme o ano da turma: 1º–3º, 4º–6º, 7º–9º e Ensino Médio. Só muda a aparência | Nível, Evolução |
| **Gênero do herói (RpgGender)** | Versão feminina ou masculina do herói, com nomes e desenho próprios | Sexo |
| **Atributos (Stats)** | Força (lógica), Inteligência (conhecimento) e Destreza (execução prática). Dominar uma habilidade dá +1 no atributo ligado a ela | Stats, Características |

## Ritmo de Estudo

| Termo | Definição | Aliases a evitar |
|---|---|---|
| **Dia de Estudo** | Um dia com aula, missão entregue, treino ou presença na escola. Só abrir o app não conta | Login, Check-in |
| **Meta de Estudo (StudyGoal)** | O ritmo escolhido pela gestão para todos os alunos: **diária** (uma atividade por dia, de segunda a sexta, +10 XP), **semanal** (de 2 a 5 Dias de Estudo, +50 XP e um marco) ou as duas. Não há sequência a manter | Streak, Sequência |
| **Progresso Diário (DailyProgress)** | O registro das atividades realizadas no dia atual, incluindo XP ganho e tarefas concluídas | Atividade do dia |
| **Reset Diário** | A rotina que zera o XP diário e as tarefas concluídas quando um novo dia começa | Daily reset |

## Marcos e Conquistas

| Termo | Definição | Aliases a evitar |
|---|---|---|
| **Marco (Milestone)** | Uma conquista específica que contribui para a progressão de nível do personagem | Conquista, Meta, Objetivo |
| **Marco Pessoal** | Conquista relacionada ao crescimento interno: completar aulas, passar exercícios, receber feedback | Marco menor, conquista simples |
| **Marco de Herói** | Conquista de alto impacto: projetos concluídos, notas altas (≥9), certificações | Marco maior, conquista épica |
| **Fonte do Marco (Source)** | A atividade que originou o marco: aula concluída, exercício aprovado, nota alta, projeto, meta da semana, badge | Tipo, Origem |

## Motor de Evolução

| Termo | Definição | Aliases a evitar |
|---|---|---|
| **Motor de Evolução (EvolutionEngine)** | O módulo central que calcula ganho de XP, verifica marcos, processa level up e conta os dias de estudo | Engine, Core, Sistema de progressão |
| **Concessão de XP (XpGrant)** | A operação de atribuir XP a um personagem após uma atividade, verificando também marcos e level up | Gain, Reward |
| **Level Up** | O processo de subir de nível: consome XP, concede atributos e libera os nós da **Árvore de Habilidades** que exigem o novo nível. Pode subir mais de um nível de uma vez | Evoluir, Subir |
| **Requisitos de Level (MilestoneRequirements)** | A quantidade de marcos pessoais e de herói necessária para atingir o próximo nível | Pré-requisitos |
| **Tarefa Diária (DailyTask)** | Uma atividade sugerida para o dia (assistir aula, completar aula, fazer exercício) que concede XP adicional | Missão diária |

## Relacionamentos

- Um **Personagem RPG** tem exatamente um **Progresso Diário** e zero ou mais **Marcos**
- Um **Marco** é sempre do tipo **Pessoal** ou **Herói**, definido pela **Fonte do Marco**
- Um **Level Up** acontece quando o personagem tem XP e **Marcos** suficientes para o nível atual
- A **Meta de Estudo** semanal conta **Dias de Estudo** de segunda a domingo e recomeça sem perda na semana seguinte
- Cada **Classe** tem um ganho de atributos diferente por **Level Up**
- As **Tarefas Diárias** são resetadas a cada novo dia calendário

## Exemplo de Diálogo

> **Dev:** "Quando um estudante completa uma aula, o que acontece com o Personagem RPG?"
> 
> **Expert:** "O Motor de Evolução concede 50 XP. Se a aula for a primeira daquele tipo, um Marco Pessoal é criado. Se os marcos e XP acumulados atingirem os requisitos do nível atual, um Level Up acontece e o personagem ganha atributos extras."
>
> **Dev:** "E se o estudante voltar no dia seguinte?"
>
> **Expert:** "O Progresso Diário é resetado e as Tarefas Diárias voltam a ficar disponíveis. Só entrar não dá XP. Se o estudante fizer uma atividade, conta mais um Dia de Estudo na Meta de Estudo da escola."
>
> **Dev:** "E os Marcos de Herói? Quando eles aparecem?"
>
> **Expert:** "Apenas em conquistas de alto impacto: nota >= 9 em uma avaliação, um projeto completo ou um curso finalizado. Um Marco de Herói vale mais que um Pessoal para subir de nível nos níveis mais altos."
>
> **Dev:** "E quando o professor quer propor algo específico, tipo uma pesquisa pra próxima aula?"
>
> **Expert:** "Ele cria uma Missão Requisitada no Quadro de Missões da turma, com prazo e XP definidos. Se o estudante cumprir, gera uma Submissão. Se o valor for alto, a Submissão precisa de Validação do Instrutor antes de virar Marco e conceder XP."
>
> **Dev:** "Isso é a mesma coisa que a Tarefa Diária de 'fazer um exercício'?"
>
> **Expert:** "Não. Tarefa Diária é genérica e reseta todo dia, sem professor por trás. Missão tem conteúdo, prazo e autoria do Instrutor — e não reseta sozinha."

## Ambiguidades sinalizadas

- "XP" era usado no código anterior tanto como experiência total quanto como progresso — agora `xp` é o total acumulado, e `xpGainedToday` no `DailyProgress` é o XP ganho no dia
- "Nível" era confundido com "dificuldade do curso" — agora `level` é exclusivamente o nível do Personagem RPG, enquanto cursos usam `difficulty`
- "Conquista" era usado intercambiavelmente com "badge" (medalha) e "marco" — agora **Marco** é a conquista que contribui para level up, enquanto **Badge** é uma medalha cosmética
- `ClassProgression` e `SkillEntry` existiam como campos de `RpgCharacter` mas nunca eram lidos por nenhuma lógica (progressão por classe e nível de skill não fazem parte do domínio documentado aqui) — foram removidos do código em 2026-07-18 para manter o modelo alinhado a esta linguagem ubíqua. Ver `SPEC.md` para detalhes.

## Missões (Sistema de Missões do Professor)

| Termo | Definição | Aliases a evitar |
|---|---|---|
| **Missão (Mission)** | Uma atividade pedagógica criada por um Instrutor, com conteúdo, prazo e valor de XP definidos, que o estudante cumpre para evoluir | Tarefa, Atividade, Dever de casa |
| **Missão Comum** | Missão recorrente, válida para toda uma turma/curso, disponível dentro de uma janela de tempo (ex: a semana corrente) | Missão semanal, Missão de turma |
| **Missão Requisitada** | Missão endereçada a um estudante ou subgrupo específico, geralmente para reforço ou aprofundamento individual | Missão individual |
| **Missão Blitz** | Missão de curta duração e alto valor de XP, com prazo curto (ex: uma aula, um dia), pensada para engajamento imediato | Missão relâmpago, Desafio rápido |
| **Submissão (MissionSubmission)** | O registro de que um estudante entregou/cumpriu uma Missão, podendo estar pendente, aprovada ou recusada pelo Instrutor | Entrega, Resposta |
| **Validação do Instrutor** | A aprovação manual de uma Submissão de Missão de alto valor (equivalente a um Marco de Herói), necessária antes da concessão do XP | Correção, Revisão |
| **Quadro de Missões (MissionBoard)** | A lista de Missões ativas visível ao estudante para uma turma/curso, com seus prazos e status de conclusão | Lista de tarefas, Painel de missões |
| **Outros tipos de Missão** | Desafio Prático (`CHALLENGE`), Projeto de Curso (`PROJECT`), Quiz (`QUIZ`) e Boss Fight (`BOSS_FIGHT`), além dos três tipos acima | — |
| **Missão de Herói** | Qualquer Missão marcada como **Marco de Herói**: exige Validação do Instrutor antes de conceder XP | Missão épica |
| **Bônus Semanal (Regra M3)** | Ao ter todas as Missões Comuns ativas aprovadas, o estudante ganha um bônus igual à soma do XP delas, uma única vez por conjunto de missões | Bônus de 50%, XP em dobro |
| **Missão de Resgate** | Missão Requisitada criada para uma habilidade ainda não dominada. É uma nova chance, com a entrega definida pelo professor, sem tirar XP nem nível | Recuperação, Castigo |
| **Forma de Entrega (MissionPath)** | Como o professor pede a missão: escrever, apresentar ou construir. O aluno não escolhe nem altera | Caminho, Modalidade |
| **Mestre do Reino (MasterAvatar)** | A figura do professor na história da escola, um reino em que a magia é o conhecimento. É só imagem: não tem nível nem XP | Bruxo, Personagem do professor |
| **Missão de Guilda** | Missão em comum: uma Submissão vale para toda a **Guilda**. Não dá nota de habilidade | Trabalho em grupo |
| **Entrega em Papel** | Submissão registrada pelo Instrutor para quem fez a missão impressa | — |
| **Reenvio** | Nova Submissão depois de uma recusa. Só é permitido quando a última tentativa foi recusada; vale sempre a mais recente | Retentativa |

## Relacionamentos (Missões)

- Uma **Missão** é criada por exatamente um **Instrutor** e pertence a exatamente um **Curso**
- Uma **Missão** gera zero ou mais **Submissões**, uma por estudante ou, na Missão de Guilda, uma por **Guilda**
- Uma **Submissão** aprovada gera exatamente um **Marco** (Pessoal ou de Herói, conforme o valor da Missão) e concede o XP definido pela Missão
- O **Quadro de Missões** de um estudante é a união das Missões Comuns do seu Curso com as Missões Requisitadas endereçadas a ele
- Uma **Missão Blitz** não conta para as **Tarefas Diárias** — é um bônus pontual, não um hábito

## Ambiguidades sinalizadas (Missões)

- **Missão não é Tarefa Diária.** A **Tarefa Diária (DailyTask)** já documentada acima é uma sugestão genérica gerada pelo próprio sistema (assistir aula, fazer exercício) e reseta todo dia — ela não tem professor, conteúdo específico nem prazo. A **Missão** é criada por um Instrutor, tem conteúdo e prazo próprios, e não reseta automaticamente. As duas convivem: a Tarefa Diária mantém o hábito diário; a Missão carrega o conteúdo pedagógico do professor.
- **Missão não é Aula/Exercício de Curso.** `Lesson` (tipo `exercise`) já existe e concede XP ao ser concluída. Uma Missão pode *referenciar* uma Lesson (ex: "complete o exercício X até sexta") mas também pode ser algo fora do curso (ex: "traga uma pesquisa impressa amanhã"). Missão é a casca com prazo, XP e validação; a Lesson é conteúdo opcional dentro dela.

## Turma, Chamada e Cadastro Estendido

| Termo | Definição | Aliases a evitar |
|---|---|---|
| **Turma (schoolClass)** | Um rótulo textual simples (ex: "9º Ano A") que agrupa estudantes; **não** é uma entidade própria no sistema — deliberadamente, ver `PLANO_IMPLEMENTACAO.md` | Classe, Sala |
| **Chamada** | O ato do Instrutor registrar a presença/falta de cada aluno de uma Turma numa data | Frequência (frequência é o conceito, Chamada é o ato) |
| **Registro de Presença (AttendanceRecord)** | O dado persistido: um aluno, uma data, presente ou não, quem registrou | Falta, Presença (isolados — o registro cobre os dois estados) |
| **Cadastro Estendido** | Os dados administrativos do `User` além do essencial: matrícula, nascimento, telefone, turma, responsável | Ficha do aluno |
| **Assistente de Aula** | Ferramenta no Editor de Curso que gera um rascunho de aula a partir de um tema — v1 é um gerador local por template, não uma chamada de IA externa (ver ADR 0002) | Gerador de IA, Chat de IA |

## Ambiguidades sinalizadas (Turma/Chamada)

- **Turma não é Curso.** `Course` já existe e é o conteúdo/currículo (aulas, exercícios). `schoolClass` é só o agrupamento administrativo de alunos (uma "sala"). Um mesmo Curso pode ter alunos de Turmas diferentes matriculados.
- **Chamada não é Marco de frequência.** A Chamada gera XP e, por baixo dos panos, um Marco Pessoal — mas o termo "Chamada" se refere ao ato administrativo, não à recompensa. Ao discutir o Motor de Evolução, use "Marco gerado pela Chamada", não "a Chamada sobe de nível".

## Portal da Família, Financeiro e Comunicação

| Termo | Definição | Aliases a evitar |
|---|---|---|
| **Responsável (Guardian)** | Ator com papel `GUARDIAN`, vinculado a um ou mais estudantes via `GuardianLink`; acesso somente-leitura à evolução, frequência, notas e financeiro do(s) dependente(s) | Pai/mãe (nem sempre é o caso), Tutor |
| **GuardianLink** | O vínculo entre um Responsável e um estudante — não confundir com matrícula (que vincula estudante e curso) | Vínculo familiar |
| **Portal da Família** | A área da plataforma visível ao Responsável — somente leitura, exceto para o envio de Mensagens Diretas | Portal do Responsável |
| **Fatura (Invoice)** | Um registro de cobrança (mensalidade) de um estudante, com status sempre recalculado (nunca gravado como fonte da verdade) | Cobrança, Boleto (não emitimos boleto de verdade) |
| **Aviso (Announcement)** | Comunicado de um Instrutor/Admin para uma Turma inteira ou para toda a escola | Notificação (Notificação sugere push/tempo real, que não implementamos) |
| **Mensagem Direta (DirectMessage)** | Troca assíncrona entre um Responsável e o Instrutor do curso do seu dependente — não é chat em tempo real | Chat |

## Ambiguidades sinalizadas (Portal da Família/Financeiro/Comunicação)

- **Responsável não tem papel múltiplo por design.** O Blueprint-fonte (`docs/blueprint/`) modela `Papel` como many-to-many por usuário; aqui, resolvemos apenas o caso do Responsável via `GuardianLink`, sem generalizar `User.role` para múltiplos papéis simultâneos (ver ADR relacionado nas decisões de implementação do plano de Fase 0/1).
- **Fatura não é gateway de pagamento.** Uma Fatura só registra valor/vencimento/status — nunca processa um pagamento de verdade (ver ADR 0003).

## Jornada do Herói e BNCC

| Termo | Definição | Aliases a evitar |
|---|---|---|
| **Jornada do Herói** | A progressão de 20 níveis do 1º ano do Fundamental à 3ª série do Médio. Quem domina as habilidades do ano sobe de nível todo ano (`HeroJourney.ts`) | Campanha, Temporada |
| **Patamar** | Faixa de níveis em que o herói mantém a mesma aparência: 1–4, 5–10, 11–16 e 17–20 | Tier, Fase |
| **Teto Anual** | Limite, por ano letivo, do XP que **não** vem de habilidades (presença, missões, aulas, meta de estudo): no máximo 30% do XP do ano | Limite diário |
| **Habilidade (SubjectSkill)** | Uma habilidade de uma matéria e de um ano, normalmente ligada a um **Código BNCC**, com nota mínima de domínio, pré-requisitos e XP | Competência, Conteúdo |
| **Código BNCC** | O código oficial da habilidade (ex.: `EF04MA10`, `EM13MAT101`), validado contra a matéria e o ano | Código do MEC |
| **Competência Geral** | Uma das 10 competências gerais da BNCC que a habilidade mobiliza. As sugeridas automaticamente ficam marcadas para conferência | Habilidade |
| **Avaliação de Habilidade (SkillAssessment)** | Nota de 0 a 10 dada pelo professor a uma habilidade de um aluno. O histórico nunca é apagado | Prova, Teste |
| **Avaliação Diagnóstica** | Sondagem do que o aluno já sabe. Fica no histórico, mas não dá XP nem conta para o domínio | Pré-teste |
| **Avaliação Formativa / Somativa** | Acompanhamento durante o processo (padrão) / fechamento de uma etapa | — |
| **Domínio** | Situação da habilidade quando a **melhor nota** do histórico atinge a nota mínima. Dá o XP da habilidade, um marco e +1 no atributo, uma única vez | Aprovação, Conclusão |
| **Superação** | Melhorar a própria nota numa habilidade em pelo menos 1 ponto, mesmo abaixo da mínima. Vale 30 XP | Recuperação |
| **Situação da Habilidade** | Bloqueada (pré-requisito não dominado), Disponível, Em progresso ou Dominada | Status |
| **Catálogo BNCC** | O conjunto de habilidades que a escola usa, montado a partir do texto oficial (1.304 do EF e 183 do EM) | Currículo, Grade |

## Recompensas

| Termo | Definição | Aliases a evitar |
|---|---|---|
| **Moedas (coins)** | Recompensa separada do XP, gasta na **Loja de Recompensas**. Não influencia o nível | Ouro, Dinheiro, XP |
| **Loja de Recompensas** | Onde o estudante usa Moedas em roupas, objetos, títulos e **Ferramentas de Estudo**, sem efeito em nota ou XP | Mercado |
| **Guarda-roupa (Outfit)** | Roupas e objetos que mudam só o visual do herói | Equipamento, Armadura |
| **Ferramenta de Estudo (StudyTool)** | Objeto da loja ligado a uma habilidade da BNCC. Vem apagada e **acende** quando o estudante acerta as perguntas dela | Poder, Arma |
| **Relíquia** | Aparece quando o Instrutor confirma o domínio de uma habilidade. Não se compra nem se troca | Prêmio |
| **Pedra do Saber** | Relíquia de quem dominou todas as habilidades de uma matéria no ano | Pedra filosofal |
| **Troca (ToolTrade)** | Uma Ferramenta por outra entre colegas da mesma turma, com aceite do colega e aprovação do Instrutor. Sem Moedas | Venda, Comércio |
| **Líder e Vice-líder de Turma** | Estudantes eleitos em voto secreto para representar a turma. Não recebem XP nem Moedas | Chefe, Monitor |
| **Árvore de Habilidades (SkillNode)** | Símbolos do herói que o estudante desbloqueia ao atingir o nível exigido, cada um com uma ideia de estudo. Não dão XP, moedas nem prazo. **Não** são as habilidades da BNCC | Habilidades (sem qualificar) |
| **Boss Fight da Turma** | Desafio coletivo da turma, cujo avanço depende do progresso de todos. "Dano", "batalha" e "Dragão" são termos aprovados aqui | Prova coletiva |
| **Guilda (Guild)** | Grupo de 3 a 5 colegas da mesma turma, com papéis (Guia, Escriba, Porta-voz, Guardião do Tempo, Explorador) que mudam toda segunda-feira. As guildas não competem | Time, Equipe, Clã |
| **Temporada (Season)** | História de 6 a 8 semanas ligada à matéria, em capítulos que abrem pelo calendário para a turma toda | Campanha, Passe |
| **Mapa da Temporada** | A tela do aluno com os capítulos da Temporada | Trilha |
| **Treino do Herói (Training)** | Até 5 perguntas de revisão por dia, escritas pelo Instrutor, que voltam em intervalos maiores a cada acerto. Não vale nota | Quiz, Prova |
| **Evento do Herói** | Animação de recompensa (domínio, superação, evolução, missão aprovada) mostrada ao aluno. A fila guarda um número limitado por aluno | Notificação |

## Gestão Escolar

| Termo | Definição | Aliases a evitar |
|---|---|---|
| **Observação do Mestre (MasterObservation)** | Um fato visto em aula e o próximo passo, ligado a uma **Competência Geral**. O aluno e a família leem. Não é nota nem perfil | Parecer, Avaliação de comportamento |
| **Recado da Semana (WeeklyNote)** | Resumo semanal para a família, no Portal ou impresso, montado com os registros da escola | Relatório, Boletim |
| **Busca Ativa** | Acompanhamento de alunos em risco de infrequência ou abandono | Cobrança de faltas |
| **Caso de Busca Ativa (AttendanceCase)** | O registro de um aluno em acompanhamento: aberto → família contatada → encaminhado → acompanhamento → encerrado | Ocorrência |
| **Política de Frequência (AttendancePolicy)** | As regras da rede para gerar alerta, como faltas seguidas e frequência mínima. Editável | — |
| **Resultado Final** | A situação do aluno no ano: aprovado, reprovado por nota, reprovado por frequência (abaixo de 75%), transferido ou abandono | Boletim final |
| **Bimestre (SchoolTerm)** | Período de 1 a 4 em que as notas são lançadas. A recuperação substitui a média quando é maior | Etapa, Trimestre |
| **Encerramento do Ano (YearClosing)** | O fechamento do ano letivo, com o resultado de cada aluno e a sugestão da turma seguinte | Virada de ano |
| **Rematrícula** | A confirmação de que o aluno continua na escola no ano seguinte | Renovação |
| **Jornada da Turma (ClassSchedule)** | Turno e carga horária de uma turma. **Tempo integral** exige 7 h por dia ou 35 h por semana | Horário |
| **Escuta das Famílias** | Pesquisa com as famílias, cujos resultados a gestão vê sem saber quem respondeu | Enquete |

## Plataforma e Acesso

| Termo | Definição | Aliases a evitar |
|---|---|---|
| **Função (UserRole)** | O perfil da conta: `STUDENT`, `INSTRUCTOR`, `GUARDIAN`, `COORDINATOR`, `DIRECTOR`, `ADMIN` ou `MAINTENANCE` | Cargo, Papel (no código) |
| **Conta Master** | Conta de administração do fornecedor. Entra pelo nome de usuário, é invisível para a escola e nenhuma outra conta a altera | Superusuário, Root |
| **Módulo do Cliente** | Um conjunto de telas que pode ser ligado ou desligado por escola contratante. Telas essenciais nunca são bloqueadas | Plano, Feature |
| **Regra de Acesso (AccessRules)** | O que cada Função pode ler e gravar em cada coleção. Vale no servidor | Permissão de tela |
| **Gravação Recusada** | Tentativa de alterar dados fora da Regra de Acesso. É bloqueada e registrada na Auditoria | Erro de permissão |
| **Auditoria (AuditLog)** | Registro das ações e recusas. Não pode ser apagado pelo app | Log |
| **Simular Acesso** | A administração entra como outra conta para dar suporte, com sessão própria e registro na Auditoria | Login como |
| **Modo Demonstração** | O app sem servidor, com os dados no navegador. Não deve receber dados reais | Modo offline |

## Ambiguidades sinalizadas (Jornada, BNCC e Plataforma)

- **Habilidade da BNCC não é nó da Árvore de Habilidades.** A primeira é pedagógica e avaliada pelo professor; a segunda é um símbolo do herói liberado por nível. Sem qualificar, "habilidade" quer dizer habilidade da BNCC.
- **XP não é Moeda.** XP sobe o nível e nunca é gasto. Moedas são gastas na Loja e não mudam o nível.
- **Herói é o nome de tela do Personagem RPG.** No código continua `RpgCharacter`. "Marco de Herói" e "Missão de Herói" são outra coisa: conquistas de alto impacto.
- **O jogo não dá nota.** Domínio e Resultado Final dependem só das notas do professor e da frequência; o XP é consequência, nunca causa.
