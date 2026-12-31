<h1 align="center">⚔️ EducaGame Evolui 🎓</h1>

<h3 align="center">Plataforma escolar gamificada para o Ensino Fundamental e o Ensino Médio</h3>

<p align="center">
  Une a rotina real da escola (chamada, notas, habilidades da BNCC, busca ativa, rematrícula, financeiro e comunicação com a família) a uma jornada de herói com figuras em 3D, que acompanha o aluno do 1º ano do Fundamental até a 3ª série do Médio.
</p>

<p align="center">
  <a href="https://naiffnet.github.io/EducaGameEvolui/"><img src="https://img.shields.io/badge/Abrir_a_plataforma-naiffnet.github.io-2ea44f?style=for-the-badge&logo=github" alt="Abrir a plataforma" /></a>
  <a href="https://github.com/naiffnet/EducaGameEvolui/actions/workflows/deploy.yml"><img src="https://github.com/naiffnet/EducaGameEvolui/actions/workflows/deploy.yml/badge.svg" alt="Publicação no GitHub Pages" /></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white" alt="TypeScript 6" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Supabase-Postgres_%2B_Edge_Function-3ECF8E?logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/Node-22.13%2B-339933?logo=node.js&logoColor=white" alt="Node 22.13+" />
  <img src="https://img.shields.io/badge/Custo-R%24_0-00C853" alt="Custo zero" />
</p>

---

## 📌 Sumário

- [O que é](#-o-que-é)
- [Funcionalidades por perfil](#-funcionalidades-por-perfil)
- [A jornada do herói](#️-a-jornada-do-herói)
- [BNCC e regras escolares](#-bncc-e-regras-escolares)
- [Três formas de rodar](#️-três-formas-de-rodar)
- [Como executar](#-como-executar)
- [Segurança e privacidade](#-segurança-e-privacidade)
- [Arquitetura](#-arquitetura)
- [Estrutura de pastas](#-estrutura-de-pastas)
- [Qualidade e testes](#-qualidade-e-testes)
- [Próximos passos](#-próximos-passos)
- [Documentação](#-documentação)
- [Créditos e licenças de terceiros](#-créditos-e-licenças-de-terceiros)

---

## 🎯 O que é

- **Para quem:** escolas de **Ensino Fundamental (1º ao 9º ano)** e **Ensino Médio (1ª à 3ª série)**. Não atende Educação Infantil.
- **Qual o problema:** o engajamento cai quando o aluno não enxerga o próprio progresso. Já a escola precisa registrar frequência, notas e habilidades sem trabalho a mais.
- **Como resolve:** cada registro pedagógico (presença, habilidade dominada, aula, missão) vira progresso visível no herói do aluno. O mesmo dado alimenta os painéis da coordenação e o Portal da Família.
- **Princípio:** o jogo **recompensa**, mas **nunca decide nota**. Nota e domínio de habilidade são sempre avaliados pelo professor.
- **Funciona no celular:** o layout se adapta a celular, tablet e computador, com menu em gaveta nas telas pequenas. O aluno ainda tem quatro atalhos na parte de baixo: Aventura, Quests, Herói e Turma.

---

## 👥 Funcionalidades por perfil

Cada perfil vê um menu próprio. No modo servidor, as mesmas regras valem no back-end (ver [Segurança](#-segurança-e-privacidade)).

| Perfil | O que faz |
|:---|:---|
| 🎓 **Aluno** (`STUDENT`) | Aventura (com a quest do dia), Ilha do Reino (um lugar por matéria; por enquanto, do 5º ao 9º ano), Mapa da Temporada, Quadro de Missões com Diário do Herói, Treino do Herói, Ficha do Herói, Minha Turma (eleição e líderes, guilda, Mestres do Reino, Boss Fight e mural), Catálogo de Cursos, Habilidades por Matéria, Minha Evolução, Salão dos Heróis, Árvore de Habilidades, Loja de Recompensas, Manual Pedagógico, Mensagens, Ouvidoria e Meu Perfil |
| 👩‍🏫 **Professor** (`INSTRUCTOR`) | Diário de Classe & Notas, Avaliação de Habilidades, Observação do Mestre, Frequência, Busca Ativa, Rematrícula, Histórico Escolar, Editor de Cursos (com Assistente de Aula), Editor de Missões, fila de validação e Diário dos Alunos, Guildas, Líderes e Trocas, Temporadas, Perguntas de Treino, Boss Fight, Meu Avatar de Mestre |
| 🧭 **Coordenação e Direção** (`COORDINATOR`, `DIRECTOR`) | Painel do Gestor (pendências do dia, números da escola e comunicados), Painel Geral da Escola, Resultados e Indicadores, Busca Ativa, Rematrícula, Prontuário Pedagógico, Catálogo BNCC, Jornada das Turmas, Meta de Estudo, Líderes e Trocas, Escuta das Famílias, Financeiro (mensalidades, contas, fluxo de caixa e inadimplência), Grade Curricular, Gestão de Ouvidoria |
| 🏫 **Administração** (`ADMIN`) | Tudo o que a coordenação faz, mais Gestão de Usuários, Diário de Classe, Editor de Cursos e Missões e Logs & Status |
| 👨‍👩‍👧 **Família** (`GUARDIAN`) | Portal da Família: recado da semana, notas, observações dos professores, frequência, progresso do herói e mensalidades de cada filho vinculado, com troca rápida entre filhos e espaço para a família dar sua opinião |
| 🛠️ **Suporte** (`MAINTENANCE`) | Status do Sistema, Módulos do Cliente e Logs |
| 🛡️ **Master da plataforma** | Conta de administração com acesso extra a Módulos do Cliente e Status do Sistema, para ligar e desligar módulos por escola contratante |

**Marca da escola:** nome e logotipo da escola contratante aparecem na tela de entrada, no cabeçalho e no menu.

---

## ⚔️ A jornada do herói

- **8 famílias de heróis:** Arcanista, Guardião, Estrategista, Competidor, Naturalista, Bardo, Curandeiro e Artífice.
  - Cada família tem especializações e 4 evoluções visuais ao longo dos níveis.
  - Todas têm versões feminina e masculina, em **figuras 3D** com três tons de pele ([ADR 0014](docs/adr/0014-figuras-3d-prontas.md)).
  - **O desenho acompanha a turma:** heróis e Mestres têm quatro níveis de definição, do 1º ano ao Ensino Médio, escolhidos pelo ano do aluno ([ADR 0011](docs/adr/0011-desenho-do-heroi-por-idade.md)).
  - Nenhum herói nasce com arma; a Espada de Luz da loja é um enfeite de cristal ([ADR 0005](docs/adr/0005-herois-pixel-art-modulos-por-cliente.md)).
  - Um questionário de afinidade ajuda o aluno a escolher. Ele se inspira nos Cinco Grandes Fatores e nos interesses de Holland, mas **não é teste psicológico**.
- **20 níveis em 12 anos:** o aluno sobe de nível todo ano letivo e chega ao nível 20 na conclusão do Ensino Médio.
  - A curva foi calibrada pelo número de habilidades da BNCC de cada ano ([`HeroJourney.ts`](src/engine/HeroJourney.ts)).
  - **Ao menos 70% do XP vem de aprendizagem** (habilidades dominadas). Frequência, missões, aulas e a meta de estudo têm teto por ano, para que o nível reflita o que o aluno aprendeu.
- **Quest do dia:** a tela Aventura mostra ao aluno o próximo passo e até três outras atividades já publicadas ([`DailyQuest.ts`](src/engine/DailyQuest.ts)).
  - A ordem é: missão a refazer, Missão de Resgate, missão que vence antes, treino, próxima aula, habilidade para praticar e reflexão no diário.
  - Só aparecem atividades que a escola já publicou. A quest não dá XP extra.
- **Ficha do Herói:** nível, atributos com as matérias que os fortalecem, conquistas, mochila e diário em uma tela só.
- **Missões semanais** ([ADR 0001](docs/adr/0001-missoes-semanais-sobre-evolucao-diaria.md)):
  - tipos Comum (turma toda), Requisitada (alunos específicos), Blitz (prazo curto) e de Herói (com evidência validada pelo professor);
  - quem conclui todas as Comuns da semana ganha um bônus igual ao XP somado delas.
- **Boss Fight da Turma:** o chefão perde vida só com aprendizagem conferida pelo professor: 60 por habilidade dominada e 40 por missão aprovada ([`BossFightEngine.ts`](src/engine/BossFightEngine.ts)).
  - Na vitória, cada aluno da turma recebe o XP e as moedas uma única vez por chefão. O XP entra no teto anual.
- **Mural da Turma:** metas coletivas da semana e a evolução do aluno comparada com ele mesmo. Não há ranking.
- **Diário do Herói:** depois de uma missão ou de um chefão, o aluno responde "O que eu aprendi?" e "O que eu faria diferente?".
  - Não vale nota nem XP. Só o aluno e a equipe pedagógica leem.
- **Meta de estudo:** a gestão escolhe entre diária, semanal (de 2 a 5 dias) ou as duas. Não há dias seguidos para manter, e só abrir o app não dá XP ([`StudyRhythm.ts`](src/engine/StudyRhythm.ts)).
- **Missão de Resgate:** a habilidade ainda não dominada volta como missão nova, com a entrega que o professor definir. Ninguém perde XP nem nível ([`RescueMission.ts`](src/engine/RescueMission.ts)).
- **Forma de entrega:** o professor define se a missão é para escrever, apresentar ou construir. O aluno não altera nada do que o Mestre pediu.
- **Mestres do Reino:** na história, a escola é um reino em que a magia é o conhecimento. Cada professor escolhe uma figura ligada ao que ensina, sem nível nem XP, e aparece assim nas missões e em Minha Turma ([`MasterCatalog.ts`](src/engine/MasterCatalog.ts)).
- **Treino do Herói:** até 5 perguntas por dia, escritas pelo professor, que voltam em intervalos maiores a cada acerto. Não vale nota nem XP direto; conta como dia de estudo ([`HeroTraining.ts`](src/engine/HeroTraining.ts)).
- **Guildas:** grupos de 3 a 5 colegas com papéis que mudam toda semana. Uma entrega vale para o grupo, sem pontos nem classificação entre guildas ([`Guilds.ts`](src/engine/Guilds.ts)).
- **Mapa e temporadas:** uma história de 6 a 8 semanas ligada à matéria. Os capítulos abrem pelo calendário, para a turma toda ([`Seasons.ts`](src/engine/Seasons.ts)).
- **Manual por perfil:** aluno, professor, gestão e família leem como o sistema ensina, o seu papel, o passo a passo de cada tela, os heróis e os Mestres, as regras de XP e as dúvidas comuns. Pode ser impresso inteiro. Professor e gestão têm ainda o roteiro de implantação. O guia segue o menu e os módulos da escola ([`roleGuides.ts`](src/components/GamificationManual/roleGuides.ts)).
- **Loja de Recompensas** ([ADR 0010](docs/adr/0010-loja-trocas-e-eleicao-de-turma.md)): nada nela muda nota, XP ou prazo, e não há sorteio de itens.
  - **Guarda-roupa:** roupas e objetos para o herói, só visuais ([`Wardrobe.ts`](src/engine/Wardrobe.ts)).
  - **Ferramentas de estudo:** cada uma é de uma habilidade da BNCC e acende com as perguntas dela ([`StudyTools.ts`](src/engine/StudyTools.ts)).
  - **Relíquias e Pedra do Saber:** aparecem quando o professor confirma o domínio. Não se compram.
  - **Trocas:** uma ferramenta por outra, com aceite do colega e aprovação do professor. A gestão decide se liga ([`ToolTrades.ts`](src/engine/ToolTrades.ts)).
- **Líder e vice-líder:** a turma elege em voto secreto, com votação em papel para quem não tem celular. Só os eleitos aparecem, sem o número de votos ([`ClassElection.ts`](src/engine/ClassElection.ts)).

### Quanto vale cada ação

Valores definidos em [`EvolutionEngine.ts`](src/engine/EvolutionEngine.ts). Toda concessão é **idempotente**: a mesma ação nunca rende XP duas vezes.

| Ação | XP |
|:---|:---:|
| Presença confirmada na chamada (1 vez por dia) | 20 |
| Habilidade da BNCC dominada (avaliada pelo professor) | 60 (ou o valor da habilidade) |
| Superar a própria nota anterior numa habilidade | 30 |
| Aula concluída | 50 |
| Exercício aprovado | 75 |
| Nota 9 ou mais | 100 |
| Curso concluído | 300 |
| Meta de estudo do dia (se a escola usar; 1 vez por dia, de segunda a sexta) | 10 |
| Meta de estudo da semana (se a escola usar; 1 vez por semana) | 50 |
| Missão concluída | definido pelo professor |
| Vitória da turma sobre o chefão (1 vez por chefão) | definido pelo professor |

```mermaid
flowchart LR
    A[Registro do professor<br/>ou ação do aluno] --> B[EvolutionEngine.grantXp]
    B --> C{Já foi concedido?}
    C -->|Sim| D[Ignora]
    C -->|Não| E[Registra o marco e soma XP]
    E --> F{Atingiu o XP<br/>e os marcos do nível?}
    F -->|Sim| G[🎉 Sobe de nível]
    F -->|Não| H[Atualiza a barra de progresso]
```

---

## 📚 BNCC e regras escolares

- **Catálogo completo da BNCC:** texto oficial das **1.304 habilidades do Ensino Fundamental e 183 do Ensino Médio** (MEC, 2018), carregado sob demanda ([`bnccHabilidades.ts`](src/data/bnccHabilidades.ts)).
- **Habilidades por matéria:** o professor avalia o domínio de cada habilidade. O aluno acompanha o próprio avanço ([ADR 0004](docs/adr/0004-habilidades-por-materia-com-dominio-avaliado-pelo-professor.md)).
- **Observação do Mestre:** o professor registra um fato visto em aula e o próximo passo, ligado a uma competência geral da BNCC. Não vale nota e não forma perfil do aluno ([`MasterObservations.ts`](src/engine/MasterObservations.ts)).
- **Recado da semana:** frequência, entregas, conquistas e um assunto para conversar em casa, no Portal da Família ou impresso ([`FamilyWeekly.ts`](src/engine/FamilyWeekly.ts)).
- **Aventura para todos:** missões, treinos e recados saem em papel, e o professor registra a entrega de quem não tem celular, com a mesma recompensa. No app, o botão "Ouvir" lê os textos com a voz do próprio aparelho.
- **Frequência e busca ativa:** a plataforma aponta alunos em risco de infrequência e organiza o acompanhamento ([`AttendanceRisk.ts`](src/engine/AttendanceRisk.ts)).
- **Jornada das turmas:** carga horária por turno e por turma ([`SchoolSchedule.ts`](src/engine/SchoolSchedule.ts)).
- **Encerramento e rematrícula:** resultado final do ano e rematrícula ([`AcademicResult.ts`](src/engine/AcademicResult.ts), [`ReEnrollment.ts`](src/engine/ReEnrollment.ts)).
- **Assistente de Aula:** gera rascunhos de planos de aula no próprio navegador, sem enviar dados a serviços de IA ([ADR 0002](docs/adr/0002-assistente-de-aula-nao-chama-llm-do-cliente.md)).

---

## 🖥️ Três formas de rodar

| Modo | Onde ficam os dados | Para quê |
|:---|:---|:---|
| **Demonstração** | No navegador (`localStorage`) | Conhecer o app sem instalar nada além do Node |
| **Supabase (nuvem grátis)** | Postgres do Supabase, com a API numa Edge Function | **É o modo do site publicado.** Os mesmos dados em qualquer aparelho, sem custo |
| **Servidor da escola** | SQLite num computador da própria escola (`server/`) | Escola que prefere manter tudo na rede interna |

Os modos Supabase e Servidor da escola rodam **o mesmo código de API e as mesmas regras de acesso** ([ADR 0006](docs/adr/0006-servidor-proprio-com-permissoes-por-funcao.md) e [ADR 0007](docs/adr/0007-supabase-gratuito-com-a-mesma-api.md)).

---

## 🚀 Como executar

### Pré-requisitos

- **Node.js 22.13 ou mais novo** (o servidor da escola usa o SQLite embutido do Node).
- **Git**.

> **Windows:** se o PowerShell disser que "a execução de scripts foi desabilitada", use `npm.cmd` e `npx.cmd` no lugar de `npm` e `npx`.

### Instalar

```powershell
git clone https://github.com/naiffnet/EducaGameEvolui.git
```
```powershell
cd EducaGameEvolui
```
```powershell
npm install
```

### Modo demonstração

```powershell
npm run dev
```

Abra `http://localhost:5173`. As contas de demonstração estão em [`src/db/seedData.ts`](src/db/seedData.ts), e a senha delas na constante `SEED_DEMO_PASSWORD`.

### Modo Supabase (nuvem grátis)

O passo a passo completo, do projeto no Supabase até o site apontando para ele, está em **[docs/SUPABASE.md](docs/SUPABASE.md)**. Em resumo:

| Comando | O que faz |
|:---|:---|
| `npm run supabase:db` | Cria ou atualiza as tabelas (`supabase/migrations/`) |
| `npm run supabase:seed` | Carrega os dados iniciais. Com `ADMIN_EMAIL` e `ADMIN_PASSWORD` definidos, cria só a conta de administração da escola |
| `npm run supabase:deploy` | Publica a API como Edge Function |

O site lê o endereço da API da variável `VITE_API_URL`. No GitHub, ela fica em **Settings → Secrets and variables → Actions → Variables**.

### Modo servidor da escola

```powershell
npm run build:server-app
```

Para demonstração, com as contas de exemplo:

```powershell
$env:SEED_DEMO='1'; npm run server
```

Para uma escola de verdade (banco novo, só com a conta de administração):

```powershell
$env:ADMIN_EMAIL='direcao@suaescola.com'; $env:ADMIN_PASSWORD='uma-senha-forte'; npm run server
```

- Abra `http://localhost:8787/EducaGameEvolui/`.
- O banco fica em `server/data/educagame.sqlite`, fora do git. **Faça backup desse arquivo.**
- As outras variáveis (`PORT`, `DB_PATH`, `CORS_ORIGIN`…) estão descritas em [`server/index.ts`](server/index.ts).
- Para a rede da escola, com HTTPS, veja [docs/REDE_LOCAL_COLEGIO.md](docs/REDE_LOCAL_COLEGIO.md).

### Todos os scripts

| Script | Uso |
|:---|:---|
| `npm run dev` | App em desenvolvimento |
| `npm run build` | Build do site (o que vai para o GitHub Pages) |
| `npm run dev:site` / `npm run build:site` | Site de captação ([docs/SITE.md](docs/SITE.md)) |
| `npm run preview` | Abre o build localmente |
| `npm test` | Testes automáticos (vitest) |
| `npm run typecheck` | Checagem de tipos do TypeScript |
| `npm run lint` | Análise estática (oxlint) |
| `npm run build:server-app` / `npm run server` | Modo servidor da escola |
| `npm run supabase:db` / `supabase:seed` / `supabase:deploy` | Modo Supabase |

### Publicação do site

Cada push na `main` dispara o workflow [`deploy.yml`](.github/workflows/deploy.yml). Ele roda tipos, lint e testes, gera o build e publica no GitHub Pages.

---

O site que apresenta o sistema às escolas fica em [`site/`](site) e é gerado em `dist/site/`. O passo a passo para ligar o formulário está em [docs/SITE.md](docs/SITE.md).

## 🔐 Segurança e privacidade

A plataforma guarda dados de crianças e adolescentes, por isso segue a **LGPD** desde o desenho.

- **Regras por função no servidor:** cada pessoa recebe só o que a função dela permite. Um aluno não vê a chamada dos colegas, e a família só vê os próprios filhos. Gravações fora da regra são recusadas e registradas na auditoria ([`AccessRules.ts`](src/engine/AccessRules.ts)).
- **Senhas:** protegidas com **scrypt** e guardadas só no banco, fora dos documentos que vão ao navegador.
- **Bloqueio de tentativas:** após 5 senhas erradas, o login fica bloqueado por um tempo, por e-mail e endereço de rede.
- **Tabelas fechadas:** no Supabase, as tabelas não podem ser lidas pela API pública. Só a função da plataforma acessa o banco.
- **CORS:** só o site autorizado pode chamar a API.
- **Modo demonstração:** sem servidor, todo o controle fica no navegador. **Não use esse modo com dados reais.**

> [!IMPORTANT]
> Antes de usar com uma escola de verdade: troque a senha da conta master em **Meu Perfil**, use um banco novo com a carga "da escola" (sem as contas de demonstração) e mantenha um backup ([docs/SUPABASE.md](docs/SUPABASE.md#backup)).

---

## 🏗 Arquitetura

```mermaid
graph LR
    subgraph Navegador ["Navegador (React 19)"]
        UI[Telas e componentes]
        Engines[Motores de regra<br/>src/engine]
        DB[database.ts]
    end

    subgraph API ["API (mesmo código nos dois modos)"]
        Api[server/api.ts<br/>login, sync, regras por função, auditoria]
    end

    subgraph Dados ["Armazenamento"]
        LS[(localStorage<br/>demonstração)]
        PG[(Postgres<br/>Supabase)]
        SQ[(SQLite<br/>servidor da escola)]
    end

    UI --> Engines --> DB
    DB -->|sem VITE_API_URL| LS
    DB -->|com VITE_API_URL| Api
    Api -->|server/edge.ts| PG
    Api -->|server/index.ts| SQ
```

- **Motores de regra** (`src/engine/`): funções puras, testadas, sem dependência de tela. São usados tanto no navegador quanto na API.
- **`DataStore`** ([`server/dataStore.ts`](server/dataStore.ts)): interface que separa a API do banco. Há duas implementações: SQLite no servidor da escola e uma cópia em memória gravada no Postgres numa transação, com checagem de versão contra gravações simultâneas.

---

## 📁 Estrutura de pastas

```
EducaGameEvolui/
├── .github/workflows/deploy.yml  # Testes + publicação no GitHub Pages
├── docs/
│   ├── adr/                      # Decisões de arquitetura (ADR 0001–0009)
│   ├── blueprint/                # Documento de requisitos de referência (PDF)
│   ├── SUPABASE.md               # Guia do modo Supabase
│   └── REDE_LOCAL_COLEGIO.md     # Guia do servidor na rede da escola
├── server/                       # API, regras de acesso e armazenamento
│   ├── api.ts                    # Rotas e regras (comum aos dois modos)
│   ├── index.ts                  # Servidor Node + SQLite (escola)
│   ├── edge.ts                   # Edge Function do Supabase
│   ├── postgres.ts / snapshotStore.ts
│   └── seed.ts / seedSql.ts      # Carga inicial
├── supabase/
│   ├── migrations/               # Tabelas do Postgres
│   └── functions/api/            # Entrada da Edge Function
├── src/
│   ├── routes.tsx                # Tela de cada aba, baixada sob demanda
│   ├── config/                   # Abas, menus por perfil, módulos e nomes dos perfis
│   ├── components/               # Componentes (Boss Fight, Loja, Quadro de Missões…)
│   ├── data/                     # Texto oficial da BNCC
│   ├── db/                       # banco: um repositório por assunto e dados de demonstração
│   ├── engine/                   # Motores de regra (XP, missões, heróis, BNCC, acesso…)
│   ├── hooks/                    # Hooks React (ex.: useMediaQuery)
│   ├── layouts/                  # Layout com menu por perfil
│   ├── lib/                      # Datas, ids e download
│   ├── pages/                    # Telas por perfil: uma pasta por tela
│   │   ├── Student/  Instructor/  Management/
│   │   └── Admin/  Guardian/  Maintenance/
│   ├── styles/                   # Tema, base, layout, peças e classes utilitárias
│   └── types/                    # Tipos do domínio
├── tests/                        # Testes (vitest; PGlite para o Postgres)
├── PLANO_IMPLEMENTACAO.md        # Plano de implementação
├── UBIQUITOUS_LANGUAGE.md        # Glossário do domínio
└── SPEC.md / tasks.md            # Especificação do motor RPG e checklist
```

---

## ✅ Qualidade e testes

```powershell
npm test
```
```powershell
npm run typecheck
```
```powershell
npm run lint
```

- **237 testes** cobrem os motores de XP, missões, heróis, habilidades, BNCC, família, conformidade, o servidor da escola e a API sobre um Postgres real (PGlite, em memória).
- O workflow de publicação só publica se tipos, lint (sem nenhum aviso) e testes passarem.
- O lint também protege a estrutura: até 300 linhas por tela, sem `any`, e `engine` sem depender de telas ou banco ([ADR 0008](docs/adr/0008-estrutura-do-codigo-em-modulos.md)).

---

## 🧭 Próximos passos

- **Rede de ensino:** painel único para secretarias com várias escolas. Hoje cada escola tem o seu banco e exporta os indicadores.
- **Importação de alunos por planilha.**
- **Conformidade:**
  - carga horária anual da LDB (800 horas em 200 dias letivos; no Ensino Médio, 3.000 horas, das quais 2.400 de formação geral básica);
  - BNCC Computação (Resolução CNE/CEB nº 1/2022);
  - itinerários formativos do Ensino Médio.
- **Uso comercial:** o GitHub Pages não é indicado para SaaS comercial. Para vender a plataforma, mover o site para uma hospedagem que permita esse uso.

---

## 📖 Documentação

| Documento | Assunto |
|:---|:---|
| [docs/SUPABASE.md](docs/SUPABASE.md) | Modo Supabase: configuração, atualizações e backup |
| [docs/SITE.md](docs/SITE.md) | Site de captação: textos, formulário e o que falta decidir |
| [docs/REDE_LOCAL_COLEGIO.md](docs/REDE_LOCAL_COLEGIO.md) | Servidor na rede da escola |
| [PLANO_IMPLEMENTACAO.md](PLANO_IMPLEMENTACAO.md) | Plano de implementação e entregas |
| [UBIQUITOUS_LANGUAGE.md](UBIQUITOUS_LANGUAGE.md) | Glossário dos termos do domínio |
| [SPEC.md](SPEC.md) · [tasks.md](tasks.md) | Especificação do motor RPG e checklist |
| [ADR 0001](docs/adr/0001-missoes-semanais-sobre-evolucao-diaria.md) | Missões semanais, separadas do ciclo diário |
| [ADR 0002](docs/adr/0002-assistente-de-aula-nao-chama-llm-do-cliente.md) | Assistente de Aula sem IA chamada do navegador |
| [ADR 0003](docs/adr/0003-sem-multi-tenancy-e-sem-gateway-pagamento-real-na-fase-1.md) | Sem várias escolas no mesmo banco e sem pagamento real na fase 1 |
| [ADR 0004](docs/adr/0004-habilidades-por-materia-com-dominio-avaliado-pelo-professor.md) | Habilidades por matéria avaliadas pelo professor |
| [ADR 0005](docs/adr/0005-herois-pixel-art-modulos-por-cliente.md) | Heróis em pixel art e módulos por cliente |
| [ADR 0006](docs/adr/0006-servidor-proprio-com-permissoes-por-funcao.md) | Servidor próprio com permissões por função |
| [ADR 0007](docs/adr/0007-supabase-gratuito-com-a-mesma-api.md) | Supabase gratuito com a mesma API |
| [ADR 0009](docs/adr/0009-camada-do-jogo-no-servidor.md) | Camada do jogo no servidor |
| [ADR 0010](docs/adr/0010-loja-trocas-e-eleicao-de-turma.md) | Loja ligada à BNCC, trocas e eleição de turma |
| [ADR 0011](docs/adr/0011-desenho-do-heroi-por-idade.md) | O desenho do herói acompanha a idade da turma |
| [ADR 0012](docs/adr/0012-pedidos-do-site-em-projeto-separado.md) | Pedidos do site fora do banco da escola |
| [ADR 0013](docs/adr/0013-gestao-da-escola-no-servidor.md) | Painel do Gestor, financeiro, comunicados, ouvidoria e cursos no servidor |

---

## 🙏 Créditos e licenças de terceiros

- **BNCC:** texto das habilidades da Base Nacional Comum Curricular (Ministério da Educação, 2018).
- **Estrutura de níveis:** a jornada de 20 níveis em 4 patamares se inspira no *System Reference Document 5.2* da Wizards of the Coast LLC, disponível sob a licença [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/). Os valores, heróis e textos são próprios do EducaGame. O projeto não usa marcas registradas nem conteúdo que não esteja no SRD.
- **Ícones:** [Lucide](https://lucide.dev/) (licença ISC).

<p align="center">
  <sub>EducaGame Evolui: transformando o aprendizado em uma jornada de herói.</sub>
</p>
