# ADR 0009: Camada do jogo no servidor (2ª etapa)

Status: Aceita · Data: 2026-12-26

## Contexto

Na 1ª etapa (ADR 0006), missões, entregas, chefão, moedas e eventos do herói ficavam só no navegador. O aluno que trocava de aparelho não via o que o professor publicou. As novidades aprovadas em 2026-12-26 (guildas, treino, observações e temporadas) só fazem sentido com dados compartilhados.

## Decisão

**O que passa a ser compartilhado**
- Missões, entregas, chefões, moedas e mochila, e eventos do herói.
- Coleções novas: perguntas de treino, agenda de revisão, observações, guildas e temporadas.
- As regras ficam em `src/engine/GameAccessRules.ts` e valem nos dois servidores (escola e Supabase).

**Quem vê e quem altera**

| Coleção | Aluno | Família | Professor | Gestão |
|---|---|---|---|---|
| Missões | as da turma e as suas | as dos filhos | altera as suas | altera todas |
| Entregas | envia e vê as suas e as da guilda | vê as dos filhos | avalia | avalia |
| Perguntas de treino | lê | não recebe | altera as suas | altera todas |
| Agenda de revisão | só a sua | não recebe | lê | lê |
| Observação do Mestre | lê as suas | lê as dos filhos | altera as suas | altera todas |
| Guildas | lê | lê a dos filhos | altera | altera |
| Temporadas | lê | não recebe | altera as suas | altera todas |

**Envio só do que mudou**
- O app compara os dados com a última versão recebida e envia apenas as diferenças (`SyncMerge.ts`).
- Contadores, como XP e moedas, somam as mudanças dos dois lados em vez de um apagar o outro.
- Sem rede, as mudanças ficam guardadas e seguem quando a conexão volta.
- O app busca novidades ao voltar para a tela e a cada 2 minutos.

**Entrega da guilda**
- O servidor só aceita uma entrega em grupo se aquelas pessoas formam uma guilda cadastrada.
- Missão de guilda nunca dá nota de habilidade: a avaliação da BNCC é individual.

## Consequências

- **Ordem de publicação:** primeiro a API (`npm run supabase:deploy`), depois o site. A API nova aceita o app antigo; o app novo não funciona direito com a API antiga.
- **Banco que já existe:** missões, chefões, perguntas e temporadas começam vazios. Só um banco novo de demonstração já vem com exemplos.
- **Continuam só no aparelho:** cursos, comunicados, financeiro, ouvidoria e o catálogo da loja. (Menos o catálogo da loja, todos foram para o servidor no [ADR 0013](0013-gestao-da-escola-no-servidor.md).)
- **O XP ainda é calculado no app.** O servidor confere quem pode gravar, não o valor.
- **Exclusão de conta:** os dados pessoais da camada do jogo saem junto (`OWNED_BY_STUDENT`). A entrega feita em nome da guilda pertence a quem enviou e também sai; o XP dos colegas continua.
