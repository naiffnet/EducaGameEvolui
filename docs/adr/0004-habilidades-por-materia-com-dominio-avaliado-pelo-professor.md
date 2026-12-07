# ADR 0004 — Habilidades por Matéria com domínio avaliado pelo professor

Status: Aceita · Data: 2026-12-06

## Contexto

A Árvore de Habilidades existente depende da classe RPG (Mago, Guerreiro…) e do nível. Ela não
diz nada sobre o que o aluno aprendeu. O objetivo do produto é recompensar o desenvolvimento de
habilidades ligadas às disciplinas de cada ano da Educação Básica (Fundamental I, Fundamental II e
Ensino Médio).

## Decisão

- Novo domínio **Habilidade por Matéria** (`SubjectSkill`): disciplina × ano escolar, com trilha de
  pré-requisitos, nota mínima de domínio (padrão 7) e XP próprio. `bnccCode` é opcional, para a
  coordenação preencher com o código oficial.
- O domínio é **avaliado pelo professor** (`SkillAssessment`, nota 0–10). O histórico nunca é
  apagado; vale sempre a melhor nota. A tarefa autodeclarada não conta como evidência.
- O ano escolar do aluno vem do nome da turma (`parseSchoolYear`: "9º Ano A" → EF9, "1ª Série" → EM1).
- Recompensas em três camadas, todas idempotentes e calculadas pelo `EvolutionEngine`:
  1. **Superação** (marco pessoal, 30 XP): nota ≥ 1 ponto acima da melhor anterior, mesmo abaixo da
     mínima. Recompensa o esforço de quem tem dificuldade.
  2. **Domínio** (marco pessoal, XP da habilidade, +1 no atributo da disciplina).
  3. **Mestre da disciplina** (marco de herói, 300 XP): todas as habilidades da disciplina no ano.
- Cada disciplina fortalece um atributo do personagem (ex.: Matemática → Inteligência,
  Educação Física → Força), ligando o RPG ao currículo.

## Consequências

- A Árvore de Habilidades por classe continua existindo como camada de fantasia; as Habilidades por
  Matéria são a camada pedagógica.
- O catálogo inicial (`src/db/subjectSkillsSeed.ts`) é exemplo editável, não a BNCC. Falta uma tela
  para a coordenação editar o catálogo (`db.saveSubjectSkills` já existe).
- Próximos passos naturais: vincular Missões a uma habilidade (aprovação gera avaliação) e
  adaptar a linguagem por faixa etária.
